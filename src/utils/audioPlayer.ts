import {
  base64ToUint8Array,
  buildSilentWavDataUrl,
  chooseGermanSpeechStrategy,
  estimateAudioTimeoutMs,
  estimateSpeechTimeoutMs,
  isAppleWebKitOrTouchDevice,
} from './audioPlaybackHelpers';

const MAX_CLIENT_AUDIO_CACHE = 120;
const TTS_FETCH_TIMEOUT_MS = 9_500;
const TTS_RATE_LIMIT_COOLDOWN_MS = 30_000;

const audioBytesCache = new Map<string, Uint8Array>();

let sharedAudioEl: HTMLAudioElement | null = null;
let sharedAudioCtx: AudioContext | null = null;
let hasUnlockedHtmlAudio = false;
let hasUnlockedAudioCtx = false;
let activeObjectUrl: string | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeAbortController: AbortController | null = null;
let playbackSeq = 0;
let ttsBackoffUntil = 0;
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesWarmupAttached = false;

const activeStopResolvers = new Set<() => void>();

const SILENT_WAV_DATA_URL = buildSilentWavDataUrl();

export interface PlayResult {
  usedFallback: boolean;
  error?: string;
}

export interface PlayGermanAudioOptions {
  slow?: boolean;
  ipa?: string;
}

function isAppleDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return isAppleWebKitOrTouchDevice(navigator.userAgent || '', navigator.maxTouchPoints || 0);
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return w.AudioContext || w.webkitAudioContext || null;
}

function getOrCreateSharedAudioEl(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudioEl) {
    const el = new Audio();
    el.preload = 'auto';
    el.setAttribute('playsinline', 'true');
    el.setAttribute('webkit-playsinline', 'true');
    sharedAudioEl = el;
  }
  return sharedAudioEl;
}

function revokeActiveObjectUrl(): void {
  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // ignore
    }
    activeObjectUrl = null;
  }
}

/**
 * Pre-warms browser SpeechSynthesis voices on module load so they are available
 * synchronously during a tap gesture on iPhone, iPad, Android, and MacBook.
 */
function ensureVoicesWarmedUp(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const current = window.speechSynthesis.getVoices();
    if (current.length > 0) {
      cachedVoices = current;
    }
    if (!voicesWarmupAttached) {
      voicesWarmupAttached = true;
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        try {
          const updated = window.speechSynthesis.getVoices();
          if (updated.length > 0) {
            cachedVoices = updated;
          }
        } catch {
          // ignore
        }
      });
    }
  } catch {
    // ignore
  }
}

if (typeof window !== 'undefined') {
  ensureVoicesWarmedUp();
}

/**
 * Must be called SYNCHRONOUSLY inside a user click/tap handler before any `await`.
 * Unlocks both the shared HTMLAudioElement (which plays even when iPhone/iPad Mute switch is ON)
 * and the singleton AudioContext (backup decoder) so playback works after an async /api/tts fetch.
 */
function unlockAudioForUserGesture(willPlayCachedDirectly: boolean): void {
  ensureVoicesWarmedUp();

  // 1. Unlock reusable HTMLAudioElement synchronously on first tap
  if (!willPlayCachedDirectly && !hasUnlockedHtmlAudio) {
    const el = getOrCreateSharedAudioEl();
    if (el) {
      try {
        el.muted = false;
        el.volume = 1;
        el.src = SILENT_WAV_DATA_URL;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            hasUnlockedHtmlAudio = true;
          }).catch(() => {
            // Keep trying on subsequent taps if blocked
          });
        } else {
          hasUnlockedHtmlAudio = true;
        }
      } catch {
        // ignore
      }
    }
  }

  // 2. Unlock singleton AudioContext synchronously inside the tap gesture
  const AudioCtxCtor = getAudioContextConstructor();
  if (AudioCtxCtor) {
    try {
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtxCtor();
      }
      if (sharedAudioCtx.state === 'suspended') {
        void sharedAudioCtx.resume().catch(() => {});
      }
      if (!hasUnlockedAudioCtx) {
        const silentBuf = sharedAudioCtx.createBuffer(1, 1, 22050);
        const src = sharedAudioCtx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(sharedAudioCtx.destination);
        src.start(0);
        hasUnlockedAudioCtx = true;
      }
    } catch {
      // ignore
    }
  }
}

/**
 * Stops all active audio and IMMEDIATELY settles any in-flight playback Promises
 * so buttons never get stuck in a spinning state when interrupted or double-tapped.
 */
export function stopCurrentAudio(): void {
  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // ignore
    }
    activeAbortController = null;
  }

  if (sharedAudioEl) {
    try {
      sharedAudioEl.onended = null;
      sharedAudioEl.onerror = null;
      sharedAudioEl.onloadedmetadata = null;
      sharedAudioEl.pause();
      if (Number.isFinite(sharedAudioEl.currentTime)) {
        sharedAudioEl.currentTime = 0;
      }
    } catch {
      // ignore
    }
  }
  revokeActiveObjectUrl();

  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop(0);
      activeBufferSource.disconnect();
    } catch {
      // ignore
    }
    activeBufferSource = null;
  }

  activeUtterance = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }

  // Settle any pending playback promises immediately so UI spinners always reset
  const resolvers = Array.from(activeStopResolvers);
  activeStopResolvers.clear();
  for (const resolveFn of resolvers) {
    try {
      resolveFn();
    } catch {
      // ignore
    }
  }
}

function getVoicesSynchronously(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const fresh = window.speechSynthesis.getVoices();
    if (fresh.length > 0) {
      cachedVoices = fresh;
      return fresh;
    }
  } catch {
    // ignore
  }
  return cachedVoices;
}

function loadSpeechVoicesBrief(timeoutMs = 350): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const immediate = getVoicesSynchronously();
    if (immediate.length > 0 || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve(immediate);
      return;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
      resolve(getVoicesSynchronously());
    };

    const onVoicesChanged = () => {
      if (getVoicesSynchronously().length > 0) {
        finish();
      }
    };

    window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged);
    window.setTimeout(finish, timeoutMs);
  });
}

function speakWithWebSpeechSync(
  text: string,
  slow: boolean,
  voices: SpeechSynthesisVoice[],
  seq: number,
): Promise<{ ok: boolean; noGermanVoice?: boolean; blocked?: boolean }> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve({ ok: false });
  }
  if (seq !== playbackSeq) {
    return Promise.resolve({ ok: true });
  }

  const strategy = chooseGermanSpeechStrategy(voices);
  if (strategy.mode === 'none') {
    return Promise.resolve({ ok: false, noGermanVoice: true });
  }

  return new Promise((resolve) => {
    let settled = false;
    let started = false;
    let startTimer: number | null = null;
    let maxTimer: number | null = null;
    let speakDelayTimer: number | null = null;

    const cleanup = () => {
      if (startTimer !== null) {
        window.clearTimeout(startTimer);
        startTimer = null;
      }
      if (maxTimer !== null) {
        window.clearTimeout(maxTimer);
        maxTimer = null;
      }
      if (speakDelayTimer !== null) {
        window.clearTimeout(speakDelayTimer);
        speakDelayTimer = null;
      }
      activeStopResolvers.delete(onForcedStop);
    };

    const finish = (result: { ok: boolean; noGermanVoice?: boolean; blocked?: boolean }) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (activeUtterance && activeUtterance.text === text) {
        activeUtterance = null;
      }
      resolve(result);
    };

    const onForcedStop = () => {
      finish({ ok: true });
    };
    activeStopResolvers.add(onForcedStop);

    const startSpeaking = () => {
      if (settled || seq !== playbackSeq) {
        finish({ ok: true });
        return;
      }

      try {
        // Fix Chrome/Android/iOS bug where speechSynthesis remains stuck in paused state
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        if (strategy.voice) {
          try {
            utterance.voice = strategy.voice;
          } catch {
            // Fall back to utterance.lang = 'de-DE' if browser voice handle went stale
          }
        }
        utterance.lang = strategy.lang;
        utterance.rate = slow ? 0.65 : 0.96;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        // Retain at module scope to prevent Safari/Chrome GC from dropping onend
        activeUtterance = utterance;

        utterance.onstart = () => {
          started = true;
          if (startTimer !== null) {
            window.clearTimeout(startTimer);
            startTimer = null;
          }
        };

        utterance.onend = () => {
          finish({ ok: true });
        };

        utterance.onerror = (event) => {
          const errCode = (event as SpeechSynthesisErrorEvent)?.error;
          // 'interrupted' / 'canceled' happen when the user starts another word
          if (errCode === 'interrupted' || errCode === 'canceled') {
            finish({ ok: true });
            return;
          }
          if (errCode === 'not-allowed') {
            finish({ ok: false, blocked: true });
            return;
          }
          finish({ ok: false });
        };

        // Start-detection watchdog: if iPadOS/iOS WebKit silently ignored speak()
        // (e.g. gesture expired after network wait), do NOT hang infinitely!
        startTimer = window.setTimeout(() => {
          if (settled || started) return;
          const isActive =
            window.speechSynthesis.speaking || window.speechSynthesis.pending;
          if (!isActive) {
            finish({ ok: false, blocked: true });
          }
        }, 2_200);

        // Hard upper-bound watchdog: if Safari/Chrome drops onend, always unstick UI
        maxTimer = window.setTimeout(() => {
          if (settled) return;
          try {
            window.speechSynthesis.cancel();
          } catch {
            // ignore
          }
          finish({ ok: started });
        }, estimateSpeechTimeoutMs(text, slow));

        window.speechSynthesis.speak(utterance);
      } catch {
        finish({ ok: false });
      }
    };

    try {
      const needsCancel = window.speechSynthesis.speaking || window.speechSynthesis.pending;
      if (needsCancel) {
        window.speechSynthesis.cancel();
        // On Apple WebKit (iPad/iPhone/Mac Safari), speaking immediately in the same tick
        // after cancel() frequently drops the new utterance silently.
        if (isAppleDevice()) {
          speakDelayTimer = window.setTimeout(startSpeaking, 65);
          return;
        }
      }
      startSpeaking();
    } catch {
      finish({ ok: false });
    }
  });
}

function playWithHtmlAudioBlob(
  bytes: Uint8Array,
  slow: boolean,
  text: string,
  seq: number,
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (seq !== playbackSeq) {
      resolve();
      return;
    }

    const audio = getOrCreateSharedAudioEl();
    if (!audio || typeof Blob === 'undefined' || typeof URL === 'undefined') {
      reject(new Error('HTMLAudioElement unavailable'));
      return;
    }

    let settled = false;
    let watchdogTimer: number | null = null;

    const cleanup = () => {
      if (watchdogTimer !== null) {
        window.clearTimeout(watchdogTimer);
        watchdogTimer = null;
      }
      audio.onended = null;
      audio.onerror = null;
      audio.onloadedmetadata = null;
      activeStopResolvers.delete(onForcedStop);
    };

    const finishOk = () => {
      if (settled) return;
      settled = true;
      cleanup();
      revokeActiveObjectUrl();
      resolve();
    };

    const finishErr = (err: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      revokeActiveObjectUrl();
      reject(err);
    };

    const onForcedStop = () => {
      finishOk();
    };
    activeStopResolvers.add(onForcedStop);

    const armWatchdog = (durationSec?: number) => {
      if (watchdogTimer !== null) {
        window.clearTimeout(watchdogTimer);
      }
      watchdogTimer = window.setTimeout(() => {
        try {
          audio.pause();
        } catch {
          // ignore
        }
        finishOk();
      }, estimateAudioTimeoutMs(durationSec, text, slow));
    };

    try {
      revokeActiveObjectUrl();
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const blob = new Blob([copy], { type: 'audio/wav' });
      const blobUrl = URL.createObjectURL(blob);
      activeObjectUrl = blobUrl;

      audio.muted = false;
      audio.volume = 1;
      audio.src = blobUrl;
      if ('preservesPitch' in audio) {
        audio.preservesPitch = true;
      }
      const rate = slow ? 0.88 : 1.0;
      audio.playbackRate = rate;

      audio.onloadedmetadata = () => {
        if (!settled) {
          audio.playbackRate = rate;
          armWatchdog(audio.duration);
        }
      };

      audio.onended = () => {
        finishOk();
      };

      audio.onerror = () => {
        finishErr(new Error('HTML audio element error'));
      };

      armWatchdog(undefined);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            hasUnlockedHtmlAudio = true;
            // Re-apply playbackRate after play() starts (iOS Safari occasionally resets rate on src change)
            if (!settled) {
              audio.playbackRate = rate;
            }
          })
          .catch((err) => {
            finishErr(err instanceof Error ? err : new Error('Audio play rejected'));
          });
      }
    } catch (err) {
      finishErr(err instanceof Error ? err : new Error('HTML audio setup failed'));
    }
  });
}

function decodeAudioBufferCompat(ctx: AudioContext, arrayBuffer: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise((resolve, reject) => {
    try {
      const maybePromise = ctx.decodeAudioData(
        arrayBuffer,
        (decoded) => resolve(decoded),
        (err) => reject(err ?? new Error('Audio decode failed')),
      );
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then(resolve, reject);
      }
    } catch (err) {
      reject(err);
    }
  });
}

async function playWithWebAudioApi(
  bytes: Uint8Array,
  slow: boolean,
  text: string,
  seq: number,
): Promise<void> {
  if (seq !== playbackSeq) return;
  const AudioCtxCtor = getAudioContextConstructor();
  if (!AudioCtxCtor) {
    throw new Error('AudioContext unavailable');
  }
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtxCtor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    await sharedAudioCtx.resume();
  }
  if (seq !== playbackSeq) return;

  const strictCopy = new Uint8Array(bytes.byteLength);
  strictCopy.set(bytes);
  const audioBuffer = await decodeAudioBufferCompat(sharedAudioCtx, strictCopy.buffer);
  if (seq !== playbackSeq) return;

  await new Promise<void>((resolve) => {
    let settled = false;
    let watchdogTimer: number | null = null;
    const source = sharedAudioCtx!.createBufferSource();
    source.buffer = audioBuffer;
    source.playbackRate.value = slow ? 0.88 : 1.0;
    source.connect(sharedAudioCtx!.destination);
    activeBufferSource = source;

    const finish = () => {
      if (settled) return;
      settled = true;
      if (watchdogTimer !== null) {
        window.clearTimeout(watchdogTimer);
        watchdogTimer = null;
      }
      source.onended = null;
      if (activeBufferSource === source) {
        activeBufferSource = null;
      }
      activeStopResolvers.delete(onForcedStop);
      resolve();
    };

    const onForcedStop = () => {
      try {
        source.stop(0);
      } catch {
        // ignore
      }
      finish();
    };
    activeStopResolvers.add(onForcedStop);

    source.onended = finish;
    watchdogTimer = window.setTimeout(
      onForcedStop,
      estimateAudioTimeoutMs(audioBuffer.duration, text, slow),
    );
    source.start(0);
  });
}

async function playWavBytes(
  bytes: Uint8Array,
  slow: boolean,
  text: string,
  seq: number,
): Promise<boolean> {
  if (seq !== playbackSeq) return true;

  // Primary: pre-unlocked reusable HTMLAudioElement + Blob URL (works on iPhone/iPad even with Mute switch ON)
  try {
    await playWithHtmlAudioBlob(bytes, slow, text, seq);
    return true;
  } catch {
    if (seq !== playbackSeq) return true;
  }

  // Secondary: pre-unlocked Web Audio API AudioContext decoder
  try {
    await playWithWebAudioApi(bytes, slow, text, seq);
    return true;
  } catch {
    return false;
  }
}

function storeAudioBytesInCache(key: string, bytes: Uint8Array): void {
  if (audioBytesCache.size >= MAX_CLIENT_AUDIO_CACHE) {
    const oldestKey = audioBytesCache.keys().next().value;
    if (oldestKey) audioBytesCache.delete(oldestKey);
  }
  audioBytesCache.set(key, bytes);
}

export async function playGermanAudio(
  text: string,
  slowOrOptions: boolean | PlayGermanAudioOptions = false,
): Promise<PlayResult> {
  const cleanText = text.trim();
  if (!cleanText) return { usedFallback: false };

  const slow = typeof slowOrOptions === 'boolean' ? slowOrOptions : Boolean(slowOrOptions.slow);
  const ipa = typeof slowOrOptions === 'boolean' ? undefined : slowOrOptions.ipa;

  const seq = ++playbackSeq;
  stopCurrentAudio();

  const key = `de-v2::${slow ? 'slow' : 'normal'}::${cleanText.toLowerCase()}::${ipa ?? ''}`;
  const cachedBytes = audioBytesCache.get(key);
  const inServerBackoff = Date.now() < ttsBackoffUntil;

  // SYNCHRONOUSLY unlock iPhone/iPad/Safari/Android audio inside the user's tap call stack!
  // Skip silent HTMLAudio unlock when playing cached bytes directly or taking synchronous Web Speech fast path
  // so iOS/iPadOS AVAudioSession never collides with speechSynthesis.
  unlockAudioForUserGesture(Boolean(cachedBytes) || inServerBackoff);

  // Fast path 1: Cached Gemini native German WAV bytes — plays immediately inside tap gesture
  if (cachedBytes) {
    const played = await playWavBytes(cachedBytes, slow, cleanText, seq);
    if (played) {
      return { usedFallback: false };
    }
  }

  // Fast path 2: If server TTS recently reported rate-limit/unavailable, speak SYNCHRONOUSLY
  // using the device's built-in German voice (zero await -> 100% reliable on iPad/iPhone Safari!)
  if (inServerBackoff) {
    const syncVoices = getVoicesSynchronously();
    const speechRes = await speakWithWebSpeechSync(cleanText, slow, syncVoices, seq);
    if (speechRes.ok) {
      return { usedFallback: true };
    }
    if (speechRes.noGermanVoice) {
      return {
        usedFallback: true,
        error:
          'Native German cloud audio is temporarily busy, and no German (de-DE) voice is installed on this browser.',
      };
    }
    return {
      usedFallback: true,
      error: 'Could not play German audio right now. Please tap Listen again.',
    };
  }

  // Primary path: Fetch high-fidelity native German WAV from /api/tts with strict timeout
  const controller = new AbortController();
  activeAbortController = controller;
  const fetchTimeout = window.setTimeout(() => controller.abort(), TTS_FETCH_TIMEOUT_MS);

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText, slow, ipa }),
      signal: controller.signal,
    });
    window.clearTimeout(fetchTimeout);
    if (activeAbortController === controller) {
      activeAbortController = null;
    }

    if (seq !== playbackSeq) {
      return { usedFallback: false };
    }

    if (response.ok) {
      const payload = (await response.json()) as { audioBase64?: string; mimeType?: string };
      if (payload.audioBase64) {
        const bytes = base64ToUint8Array(payload.audioBase64);
        if (bytes.byteLength > 44) {
          storeAudioBytesInCache(key, bytes);
          const played = await playWavBytes(bytes, slow, cleanText, seq);
          if (played) {
            return { usedFallback: false };
          }
        }
      }
    } else {
      let errorCode = '';
      try {
        const errPayload = (await response.json()) as { errorCode?: string };
        errorCode = errPayload.errorCode || '';
      } catch {
        // ignore
      }
      if (
        response.status === 429 ||
        response.status === 503 ||
        errorCode === 'RATE_LIMITED' ||
        errorCode === 'API_KEY_OR_PERMISSION'
      ) {
        ttsBackoffUntil = Date.now() + TTS_RATE_LIMIT_COOLDOWN_MS;
      }
    }
  } catch {
    window.clearTimeout(fetchTimeout);
    if (activeAbortController === controller) {
      activeAbortController = null;
    }
    if (seq !== playbackSeq) {
      return { usedFallback: false };
    }
  }

  // Graceful fallback to authentic German built-in device voice (iPhone/iPad Anna, Android Google Deutsch, Mac Anna)
  const voices = getVoicesSynchronously();
  const resolvedVoices = voices.length > 0 ? voices : await loadSpeechVoicesBrief(350);
  if (seq !== playbackSeq) {
    return { usedFallback: true };
  }

  const webSpeechResult = await speakWithWebSpeechSync(cleanText, slow, resolvedVoices, seq);
  if (webSpeechResult.ok) {
    return { usedFallback: true };
  }
  if (webSpeechResult.blocked) {
    // Engage short cooldown so the immediate retry tap invokes speechSynthesis synchronously inside the gesture
    ttsBackoffUntil = Math.max(ttsBackoffUntil, Date.now() + TTS_RATE_LIMIT_COOLDOWN_MS);
    return {
      usedFallback: true,
      error: 'Tap Listen once more to hear your device’s built-in German voice.',
    };
  }
  if (webSpeechResult.noGermanVoice) {
    return {
      usedFallback: true,
      error:
        'Native German audio is temporarily unavailable, and no German (de-DE) voice is installed in this browser. We skipped the English voice so you do not hear an inaccurate accent.',
    };
  }
  return {
    usedFallback: true,
    error: 'German audio playback is currently unavailable in this browser.',
  };
}
