import { selectBestGermanVoice, type VoiceLike } from './voiceSelection';

export interface SpeechVoiceSelection<T extends VoiceLike = VoiceLike> {
  mode: 'voice' | 'lang-only' | 'none';
  voice: T | null;
  lang: string;
}

/**
 * Decodes a base64 string into a Uint8Array without depending on Node Buffer,
 * so browser clients can build Blob URLs (audio/wav) and ArrayBuffers for AudioContext.
 */
export function base64ToUint8Array(base64: string): Uint8Array {
  const cleaned = base64.replace(/\s+/g, '');
  if (!cleaned) return new Uint8Array(0);

  if (typeof atob === 'function') {
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  // Fallback for Node test environments without global atob
  return Uint8Array.from(Buffer.from(cleaned, 'base64'));
}

/**
 * Detects Apple mobile/tablet devices (iPhone, iPad including iPadOS 13+ reporting Macintosh
 * with touch points) and Safari browsers where audio gesture unlock rules are strictest.
 */
export function isAppleWebKitOrTouchDevice(userAgent: string, maxTouchPoints = 0): boolean {
  const ua = userAgent || '';
  if (/iPad|iPhone|iPod/i.test(ua)) return true;
  // Modern iPadOS reports "Macintosh" in UA with maxTouchPoints > 1
  if (/Macintosh/i.test(ua) && maxTouchPoints > 1) return true;
  // Desktop Safari (excludes Chrome/CriOS/FxiOS/Edg/Android)
  if (/Safari/i.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|Android/i.test(ua)) return true;
  return false;
}

/**
 * Picks the best German speechSynthesis strategy:
 * - If a German voice is present in the voice list, use it strictly.
 * - If the browser returned an empty voice list (common on iOS/iPadOS/Android before voices hydrate),
 *   allow lang-only ('de-DE') so the OS native German TTS engine can still speak.
 * - If voices ARE populated and NONE are German (e.g., English-only Linux/Windows desktop),
 *   refuse to speak with an English accent.
 */
export function chooseGermanSpeechStrategy<T extends VoiceLike>(
  voices: readonly T[],
): SpeechVoiceSelection<T> {
  if (voices.length === 0) {
    return { mode: 'lang-only', voice: null, lang: 'de-DE' };
  }

  const germanVoice = selectBestGermanVoice(voices);
  if (germanVoice) {
    return {
      mode: 'voice',
      voice: germanVoice,
      lang: germanVoice.lang || 'de-DE',
    };
  }

  return { mode: 'none', voice: null, lang: 'de-DE' };
}

/**
 * Upper-bound watchdog duration for Web Speech utterances so dropped browser onend events
 * (notorious on iPadOS, iOS Safari, and Android Chrome) can never freeze the Listen button.
 */
export function estimateSpeechTimeoutMs(text: string, slow: boolean): number {
  const len = Math.max(1, text.trim().length);
  const msPerChar = slow ? 240 : 150;
  return Math.min(28_000, Math.max(5_500, len * msPerChar + 3_500));
}

/**
 * Upper-bound watchdog duration for HTMLAudioElement / AudioBufferSourceNode playback.
 */
export function estimateAudioTimeoutMs(
  durationSec: number | undefined,
  text: string,
  slow: boolean,
): number {
  const rate = slow ? 0.88 : 1.0;
  if (typeof durationSec === 'number' && Number.isFinite(durationSec) && durationSec > 0) {
    return Math.min(45_000, Math.max(3_000, Math.ceil((durationSec / rate) * 1000) + 3_000));
  }
  return Math.min(35_000, estimateSpeechTimeoutMs(text, slow) + 4_000);
}

/**
 * Valid 8kHz mono 16-bit PCM silent WAV (~50ms, 400 samples = 800 bytes data + 44-byte RIFF header)
 * used synchronously inside a user tap to unlock HTMLAudioElement on iPhone/iPad/Safari/Android.
 */
export function buildSilentWavBytes(): Uint8Array {
  const sampleRate = 8000;
  const numSamples = 400; // 50ms of silence
  const dataSize = numSamples * 2; // 16-bit mono
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);
  // PCM samples are already zero-filled (silence)

  return new Uint8Array(buffer);
}

export function buildSilentWavDataUrl(): string {
  const bytes = buildSilentWavBytes();
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === 'function' ? btoa(binary) : Buffer.from(bytes).toString('base64');
  return `data:audio/wav;base64,${base64}`;
}
