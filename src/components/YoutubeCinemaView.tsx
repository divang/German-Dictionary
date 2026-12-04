import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  FileText,
  Lightbulb,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  ScanSearch,
  Sparkles,
  Trash2,
  Volume2,
  X,
  Youtube,
} from 'lucide-react';
import { SpeakCheckButton } from '../context/PronunciationCheckContext';
import { CURATED_CINEMA_VIDEOS } from '../data/youtubeCinemaCatalog';
import type {
  CinemaLineExplanation,
  CinemaSubtitleCue,
  CinemaVideoSession,
  CinemaWordInspection,
  SavedCinemaVocabItem,
  SubtitleWordTone,
} from '../types/youtubeCinema';
import { playGermanAudio } from '../utils/audioPlayer';
import {
  extractYoutubeVideoId,
  findActiveCueIndex,
  formatTimestamp,
  tokenizeGermanSubtitle,
} from '../utils/youtubeCinema';
import { YoutubeCinemaWordPopover } from './YoutubeCinemaWordPopover';

interface YoutubePlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  setPlaybackRate: (suggestedRate: number) => void;
  loadVideoById: (videoId: string) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string;
          width?: string | number;
          height?: string | number;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YoutubePlayerInstance }) => void;
            onStateChange?: (event: { data: number }) => void;
          };
        },
      ) => YoutubePlayerInstance;
      PlayerState?: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YoutubeCinemaViewProps {
  onLookupWordInDictionary: (word: string) => void;
  initialVideoId?: string | null;
  onInitialVideoHandled?: () => void;
}

type CinemaSidebarTab = 'read-along' | 'vocab' | 'explain';

const VOCAB_STORAGE_KEY = 'lautbhasha_cinema_vocab_v1';

function loadSavedVocab(): SavedCinemaVocabItem[] {
  try {
    const raw = window.localStorage.getItem(VOCAB_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveVocabList(items: SavedCinemaVocabItem[]): void {
  try {
    window.localStorage.setItem(VOCAB_STORAGE_KEY, JSON.stringify(items.slice(0, 120)));
  } catch {
    // Ignore storage quota issues
  }
}

const WORD_TONE_CLASSES: Record<SubtitleWordTone, string> = {
  verb: 'text-fuchsia-700 hover:text-orange-600',
  modifier: 'text-teal-700 hover:text-orange-600',
  pronoun: 'text-indigo-700 hover:text-orange-600',
  noun: 'text-slate-900 font-semibold hover:text-orange-600',
  default: 'text-slate-900 hover:text-orange-600',
};

let ytApiPromise: Promise<void> | null = null;

function ensureYoutubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve();
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousReady === 'function') previousReady();
      resolve();
    };
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]',
    );
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
    // Safety fallback if API already loaded
    window.setTimeout(() => {
      if (window.YT && typeof window.YT.Player === 'function') {
        resolve();
      }
    }, 3500);
  });

  return ytApiPromise;
}

export function YoutubeCinemaView({
  onLookupWordInDictionary,
  initialVideoId,
  onInitialVideoHandled,
}: YoutubeCinemaViewProps) {
  const [session, setSession] = useState<CinemaVideoSession>(CURATED_CINEMA_VIDEOS[0]);
  const [urlInput, setUrlInput] = useState('');
  const [scanError, setScanError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStartSec, setScanStartSec] = useState(0);
  const handledInitialRef = useRef<string | null>(null);

  // Transcript paste / SRT import drawer
  const [showImportDrawer, setShowImportDrawer] = useState(false);
  const [importVideoInput, setImportVideoInput] = useState('');
  const [importTranscriptText, setImportTranscriptText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  // Player sync state
  const playerMountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YoutubePlayerInstance | null>(null);
  const activeVideoIdRef = useRef<string>(CURATED_CINEMA_VIDEOS[0].videoId);
  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<0.75 | 1>(1);

  // Display preferences
  const [showGermanSub, setShowGermanSub] = useState(true);
  const [showEnglishSub, setShowEnglishSub] = useState(true);
  const [showHindiSound, setShowHindiSound] = useState(true);
  const [autoPauseOnClick, setAutoPauseOnClick] = useState(true);
  const [autoScrollTranscript, setAutoScrollTranscript] = useState(true);

  // Right sidebar state
  const [sidebarTab, setSidebarTab] = useState<CinemaSidebarTab>('read-along');
  const transcriptScrollRef = useRef<HTMLDivElement | null>(null);
  const cueRowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Word Inspector popover state
  const [inspectedWord, setInspectedWord] = useState<string | null>(null);
  const [inspectedCueId, setInspectedCueId] = useState<string | null>(null);
  const [wordInspection, setWordInspection] = useState<CinemaWordInspection | null>(null);
  const [isInspectingWord, setIsInspectingWord] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);

  // Line Explain state
  const [explainedCue, setExplainedCue] = useState<CinemaSubtitleCue | null>(null);
  const [lineExplanation, setLineExplanation] = useState<CinemaLineExplanation | null>(null);
  const [isExplainingLine, setIsExplainingLine] = useState(false);
  const [explainError, setExplainError] = useState<string | null>(null);

  // Saved vocab state
  const [savedVocab, setSavedVocab] = useState<SavedCinemaVocabItem[]>(() => loadSavedVocab());
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const activeCueIndex = useMemo(
    () => findActiveCueIndex(session.cues, currentTimeSec),
    [session.cues, currentTimeSec],
  );
  const activeCue: CinemaSubtitleCue | null =
    activeCueIndex >= 0 ? session.cues[activeCueIndex] : null;

  const activeSubtitleTokens = useMemo(
    () => (activeCue ? tokenizeGermanSubtitle(activeCue.german) : []),
    [activeCue],
  );

  // Mount & sync YouTube IFrame API player
  useEffect(() => {
    let cancelled = false;
    activeVideoIdRef.current = session.videoId;

    void ensureYoutubeIframeApi().then(() => {
      if (cancelled || !playerMountRef.current || !window.YT?.Player) return;

      if (playerRef.current) {
        try {
          playerRef.current.loadVideoById(session.videoId);
          playerRef.current.pauseVideo();
          setCurrentTimeSec(0);
          setIsPlaying(false);
          return;
        } catch {
          try {
            playerRef.current.destroy();
          } catch {
            // ignore
          }
          playerRef.current = null;
        }
      }

      playerRef.current = new window.YT.Player(playerMountRef.current, {
        videoId: session.videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          rel: 0,
          modestbranding: 1,
          cc_load_policy: 0,
          playsinline: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (evt) => {
            if (cancelled) return;
            setPlayerReady(true);
            try {
              evt.target.setPlaybackRate(playbackRate);
            } catch {
              // ignore
            }
          },
          onStateChange: (evt) => {
            if (cancelled) return;
            const playingCode = window.YT?.PlayerState?.PLAYING ?? 1;
            setIsPlaying(evt.data === playingCode);
          },
        },
      });
    });

    return () => {
      cancelled = true;
    };
  }, [session.videoId]);

  // Cleanup player on unmount
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, []);

  // Poll YouTube current time smoothly every 220ms
  useEffect(() => {
    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player || typeof player.getCurrentTime !== 'function') return;
      try {
        const state = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
        const playingCode = window.YT?.PlayerState?.PLAYING ?? 1;
        if (state === playingCode) {
          const t = player.getCurrentTime();
          if (Number.isFinite(t)) {
            setCurrentTimeSec(t);
          }
        }
      } catch {
        // ignore transient player read issues
      }
    }, 220);
    return () => window.clearInterval(interval);
  }, []);

  // Auto-scroll right-side Read Along container (never scrolls main window)
  useEffect(() => {
    if (!autoScrollTranscript || sidebarTab !== 'read-along' || !activeCue) return;
    const container = transcriptScrollRef.current;
    const rowEl = cueRowRefs.current[activeCue.id];
    if (!container || !rowEl) return;

    const targetTop = rowEl.offsetTop - container.clientHeight / 2 + rowEl.clientHeight / 2;
    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  }, [activeCue?.id, autoScrollTranscript, sidebarTab]);

  const pausePlayer = useCallback(() => {
    try {
      playerRef.current?.pauseVideo();
      setIsPlaying(false);
    } catch {
      // ignore
    }
  }, []);

  const resumePlayer = useCallback(() => {
    try {
      playerRef.current?.playVideo();
      setIsPlaying(true);
    } catch {
      // ignore
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      pausePlayer();
    } else {
      resumePlayer();
    }
  }, [isPlaying, pausePlayer, resumePlayer]);

  const jumpToCue = useCallback((cue: CinemaSubtitleCue, shouldPlay = true) => {
    setCurrentTimeSec(cue.startSec + 0.05);
    setInspectedWord(null);
    setWordInspection(null);
    try {
      playerRef.current?.seekTo(cue.startSec, true);
      if (shouldPlay) {
        playerRef.current?.playVideo();
        setIsPlaying(true);
      }
    } catch {
      // ignore if player not ready yet
    }
  }, []);

  const handleSpeedToggle = (rate: 0.75 | 1) => {
    setPlaybackRate(rate);
    try {
      playerRef.current?.setPlaybackRate(rate);
    } catch {
      // ignore
    }
  };

  const handleStepCue = (delta: -1 | 0 | 1) => {
    if (session.cues.length === 0) return;
    const baseIdx = activeCueIndex >= 0 ? activeCueIndex : 0;
    const nextIdx = Math.max(0, Math.min(session.cues.length - 1, baseIdx + delta));
    jumpToCue(session.cues[nextIdx], true);
  };

  const handleSpeakAudio = async (id: string, text: string, slow = false) => {
    if (!text.trim()) return;
    setPlayingAudioId(id);
    try {
      await playGermanAudio(text, { slow });
    } finally {
      setPlayingAudioId((curr) => (curr === id ? null : curr));
    }
  };

  const handleClickGermanWord = async (cleanWord: string, cue: CinemaSubtitleCue) => {
    if (!cleanWord) return;
    if (autoPauseOnClick) {
      pausePlayer();
    }
    setInspectedWord(cleanWord);
    setInspectedCueId(cue.id);
    setWordInspection(null);
    setInspectError(null);
    setIsInspectingWord(true);

    try {
      const res = await fetch('/api/youtube-cinema/inspect-word', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          word: cleanWord,
          sentenceGerman: cue.german,
          sentenceEnglish: cue.english,
        }),
      });
      const data = (await res.json()) as CinemaWordInspection & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not inspect this word right now.');
      }
      setWordInspection(data);
    } catch (err) {
      setInspectError(
        err instanceof Error ? err.message : 'Could not inspect this word right now.',
      );
    } finally {
      setIsInspectingWord(false);
    }
  };

  const handleExplainCue = async (cue: CinemaSubtitleCue) => {
    pausePlayer();
    setSidebarTab('explain');
    setExplainedCue(cue);
    setLineExplanation(null);
    setExplainError(null);
    setIsExplainingLine(true);

    try {
      const res = await fetch('/api/youtube-cinema/explain-line', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sentenceGerman: cue.german,
          sentenceEnglish: cue.english,
        }),
      });
      const data = (await res.json()) as CinemaLineExplanation & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not explain this sentence right now.');
      }
      setLineExplanation(data);
    } catch (err) {
      setExplainError(
        err instanceof Error ? err.message : 'Could not explain this sentence right now.',
      );
    } finally {
      setIsExplainingLine(false);
    }
  };

  const isVocabSaved = useCallback(
    (germanText: string) =>
      savedVocab.some((item) => item.german.toLowerCase() === germanText.trim().toLowerCase()),
    [savedVocab],
  );

  const toggleSaveVocab = (item: Omit<SavedCinemaVocabItem, 'id' | 'savedAt'>) => {
    setSavedVocab((prev) => {
      const exists = prev.some(
        (v) => v.german.toLowerCase() === item.german.trim().toLowerCase(),
      );
      const next = exists
        ? prev.filter((v) => v.german.toLowerCase() !== item.german.trim().toLowerCase())
        : [
            {
              ...item,
              id: `voc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              savedAt: Date.now(),
            },
            ...prev,
          ];
      saveVocabList(next);
      return next;
    });
  };

  const handleScanVideo = async (rawInput: string, startOffsetSec = 0) => {
    const trimmed = rawInput.trim();
    const extracted = extractYoutubeVideoId(trimmed);
    if (!extracted) {
      setScanError(
        'Enter a valid YouTube link (e.g. https://www.youtube.com/watch?v=...) or 11-character video ID.',
      );
      return;
    }

    setScanError(null);
    setIsScanning(true);
    setInspectedWord(null);
    setWordInspection(null);

    try {
      const res = await fetch('/api/youtube-cinema/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoInput: extracted,
          startSec: startOffsetSec,
          windowSec: 240,
        }),
      });
      const data = (await res.json()) as {
        videoId?: string;
        title?: string;
        channelName?: string;
        scannedWindowLabel?: string;
        cues?: CinemaSubtitleCue[];
        error?: string;
      };

      if (!res.ok || !Array.isArray(data.cues) || data.cues.length === 0) {
        if (data.videoId) {
          setImportVideoInput(`https://www.youtube.com/watch?v=${data.videoId}`);
        }
        throw new Error(
          data.error ||
            'Could not auto-scan subtitles from this video. Try "Paste Transcript / SRT" instead.',
        );
      }

      const nextSession: CinemaVideoSession = {
        videoId: data.videoId || extracted,
        title: data.title || `German YouTube Video (${extracted})`,
        channelName: data.channelName || 'YouTube',
        level: 'Scanned Video',
        topic: 'Auto-Scanned Dual Subtitles',
        source: 'ai-scan',
        scannedWindowLabel: data.scannedWindowLabel,
        cues:
          startOffsetSec > 0 && session.videoId === (data.videoId || extracted)
            ? [...session.cues, ...data.cues].sort((a, b) => a.startSec - b.startSec)
            : data.cues,
      };
      setSession(nextSession);
      setScanStartSec(startOffsetSec);
      setCurrentTimeSec(startOffsetSec);
      setSidebarTab('read-along');
      setShowImportDrawer(false);
    } catch (err) {
      setScanError(
        err instanceof Error ? err.message : 'Unable to scan this YouTube video right now.',
      );
    } finally {
      setIsScanning(false);
    }
  };

  useEffect(() => {
    if (!initialVideoId) return;
    if (handledInitialRef.current === initialVideoId) return;
    handledInitialRef.current = initialVideoId;
    const watchUrl = `https://www.youtube.com/watch?v=${initialVideoId}`;
    setUrlInput(watchUrl);
    setImportVideoInput(watchUrl);
    void handleScanVideo(initialVideoId, 0);
    onInitialVideoHandled?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialVideoId]);

  const handleImportTranscript = async () => {
    const targetInput = importVideoInput.trim() || session.videoId;
    const extracted = extractYoutubeVideoId(targetInput);
    if (!extracted) {
      setImportError('Please provide a valid YouTube URL or 11-character video ID.');
      return;
    }
    if (!importTranscriptText.trim()) {
      setImportError('Please paste German transcript text or SRT subtitles first.');
      return;
    }

    setImportError(null);
    setIsImporting(true);
    try {
      const res = await fetch('/api/youtube-cinema/import-transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoInput: extracted,
          rawTranscript: importTranscriptText,
        }),
      });
      const data = (await res.json()) as {
        videoId?: string;
        title?: string;
        channelName?: string;
        cues?: CinemaSubtitleCue[];
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.cues) || data.cues.length === 0) {
        throw new Error(data.error || 'Could not parse transcript lines.');
      }

      setSession({
        videoId: data.videoId || extracted,
        title: data.title || `German Video (${extracted})`,
        channelName: data.channelName || 'YouTube',
        level: 'Imported Subtitles',
        topic: 'Synced DE + EN Subtitles',
        source: 'transcript-import',
        cues: data.cues,
      });
      setCurrentTimeSec(data.cues[0]?.startSec ?? 0);
      setShowImportDrawer(false);
      setSidebarTab('read-along');
      setInspectedWord(null);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to import transcript.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleSelectCuratedVideo = (video: CinemaVideoSession) => {
    setScanError(null);
    setSession(video);
    setScanStartSec(0);
    setCurrentTimeSec(0);
    setInspectedWord(null);
    setWordInspection(null);
    setExplainedCue(null);
    setLineExplanation(null);
    setSidebarTab('read-along');
  };

  return (
    <div className="space-y-5">
      {/* Top Scanner & Starter Videos Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Youtube className="w-4 h-4 text-rose-600" aria-hidden="true" />
              <span>German Video Cinema · Dual Interactive Subtitles</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
              Watch Any Free German YouTube Video with Dual Subtitles
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-3xl">
              Scan any free German YouTube video to overlay clickable German &amp; English
              subtitles, read the full synced conversation on the right, click any German word to
              pause for Hindi pronunciation &amp; meaning, and verify your speaking.
            </p>
          </div>
        </div>

        {/* URL Scanner Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleScanVideo(urlInput, 0);
          }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
        >
          <label htmlFor="cinema-youtube-url" className="sr-only">
            German YouTube video URL
          </label>
          <input
            id="cinema-youtube-url"
            type="text"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (scanError) setScanError(null);
            }}
            placeholder="Paste any free German YouTube URL (e.g. https://www.youtube.com/watch?v=...)"
            className="flex-1 px-3.5 py-2.5 min-h-[42px] text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
          />
          <button
            type="submit"
            disabled={isScanning}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Scanning Video…</span>
              </>
            ) : (
              <>
                <ScanSearch className="w-4 h-4" aria-hidden="true" />
                <span>Scan &amp; Add Subtitles</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowImportDrawer((prev) => !prev);
              if (!importVideoInput) {
                setImportVideoInput(`https://www.youtube.com/watch?v=${session.videoId}`);
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Paste Transcript / SRT</span>
          </button>
        </form>

        {scanError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" aria-hidden="true" />
            <div className="flex-1">{scanError}</div>
          </div>
        )}

        {/* Optional Paste Transcript / SRT Drawer */}
        {showImportDrawer && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Import YouTube Transcript or SRT Subtitles
                </h2>
                <p className="text-xs text-slate-600">
                  Copy &ldquo;Show transcript&rdquo; directly from YouTube (e.g. <code>0:05</code>{' '}
                  followed by German lines) or paste <code>.srt</code> text — we auto-translate into
                  English + Devanagari Hindi sound.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowImportDrawer(false)}
                aria-label="Close transcript import"
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <input
                type="text"
                value={importVideoInput}
                onChange={(e) => setImportVideoInput(e.target.value)}
                placeholder="YouTube URL or Video ID"
                aria-label="YouTube URL for transcript import"
                className="px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
              />
              <textarea
                rows={4}
                value={importTranscriptText}
                onChange={(e) => setImportTranscriptText(e.target.value)}
                placeholder={`0:00\nHallo zusammen!\n0:04\nDas ist so süß.\n0:08\nReiß dich zusammen, du kannst es.`}
                aria-label="Paste German transcript or SRT subtitles"
                className="px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono"
              />
            </div>

            {importError && <p className="text-xs font-medium text-rose-700">{importError}</p>}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowImportDrawer(false)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isImporting}
                onClick={() => void handleImportTranscript()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>Translating &amp; Syncing…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Load Dual Subtitles</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Starter Free German YouTube Videos */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500">Ready-to-Watch Free Videos:</span>
          {CURATED_CINEMA_VIDEOS.map((vid) => {
            const isCurrent = session.videoId === vid.videoId;
            return (
              <button
                key={vid.videoId}
                type="button"
                onClick={() => handleSelectCuratedVideo(vid)}
                className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {vid.title}
              </button>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* IMMERSIVE SPLIT DARK CINEMA WORKSPACE (MATCHING REFERENCE IMAGES) */}
      {/* ================================================================= */}
      <section
        aria-label="Interactive Dual-Subtitle German YouTube Theater"
        className="bg-[#16151d] text-white rounded-2xl border border-slate-800 shadow-xl overflow-hidden"
      >
        {/* Top Cinema Bar */}
        <div className="px-4 py-3 bg-[#1f1d2a] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base sm:text-lg font-semibold text-white truncate">
                {session.title}
              </h2>
              <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-orange-500/20 text-orange-300 border border-orange-400/30">
                {session.source === 'ai-scan'
                  ? `AI Scanned ${session.scannedWindowLabel || ''}`.trim()
                  : session.source === 'transcript-import'
                    ? 'Imported Transcript'
                    : session.level}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {session.channelName} · {session.cues.length} synced lines · Tap any German subtitle
              word to pause, hear pronunciation &amp; verify your voice
            </p>
          </div>

          {/* Subtitle & Speed Toggles */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={showGermanSub}
              onClick={() => setShowGermanSub((v) => !v)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                showGermanSub
                  ? 'bg-white text-slate-900 border-white'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              DE
            </button>
            <button
              type="button"
              aria-pressed={showEnglishSub}
              onClick={() => setShowEnglishSub((v) => !v)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                showEnglishSub
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={showHindiSound}
              onClick={() => setShowHindiSound((v) => !v)}
              className={`px-2.5 py-1 text-xs font-medium font-devanagari rounded-md border cursor-pointer ${
                showHindiSound
                  ? 'bg-sky-500/25 text-sky-200 border-sky-400/50'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              हिंदी Sound
            </button>
            <button
              type="button"
              onClick={() => handleSpeedToggle(playbackRate === 1 ? 0.75 : 1)}
              className="px-2.5 py-1 text-xs font-semibold rounded-md bg-white/10 text-slate-200 hover:bg-white/20 cursor-pointer"
              title="Toggle slow 0.75× video playback speed"
            >
              {playbackRate}×
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={() => void handleScanVideo(session.videoId, scanStartSec + 240)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-orange-500/20 text-orange-200 border border-orange-400/30 hover:bg-orange-500/30 disabled:opacity-50 cursor-pointer"
              title="Scan the next 4 minutes of this YouTube video with AI"
            >
              <ScanSearch className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Scan Next 4m</span>
            </button>
          </div>
        </div>

        {/* Main Split Body: Left Video Stage + Right Synced Conversation */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_410px]">
          {/* LEFT STAGE: Video + Floating Dual Subtitles + Floating Word Popover + Controls */}
          <div className="flex flex-col bg-[#1b1925]">
            {/* 16:9 Stage Container */}
            <div className="relative w-full aspect-video bg-black overflow-hidden">
              {/* YouTube IFrame API Mount Point */}
              <div ref={playerMountRef} className="w-full h-full" />

              {/* Floating Click-a-Word Popover (anchored cleanly above subtitles, matching Image 4) */}
              {inspectedWord && (
                <div className="absolute inset-x-3 top-2 bottom-28 sm:bottom-32 z-30 flex items-center justify-center pointer-events-none">
                  <div className="pointer-events-auto w-full max-h-full flex justify-center">
                    <YoutubeCinemaWordPopover
                      clickedWord={inspectedWord}
                      inspection={wordInspection}
                      isLoading={isInspectingWord}
                      error={inspectError}
                      isSaved={
                        wordInspection
                          ? isVocabSaved(wordInspection.phrase || wordInspection.word)
                          : false
                      }
                      onToggleSave={(insp) => {
                        const targetWord = insp.phrase?.trim() || insp.word;
                        toggleSaveVocab({
                          german: insp.article ? `${insp.article} ${targetWord}` : targetWord,
                          devanagari: insp.devanagari,
                          english: insp.englishMeaning,
                          hindi: insp.hindiMeaning,
                          partOfSpeech: insp.partOfSpeech,
                          videoId: session.videoId,
                          videoTitle: session.title,
                          timestampSec: activeCue?.startSec ?? currentTimeSec,
                          contextSentence: activeCue?.german,
                        });
                      }}
                      onClose={() => {
                        setInspectedWord(null);
                        setWordInspection(null);
                      }}
                      onResumeVideo={() => {
                        setInspectedWord(null);
                        setWordInspection(null);
                        resumePlayer();
                      }}
                      onOpenDictionary={(word) => {
                        setInspectedWord(null);
                        onLookupWordInDictionary(word);
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Dual Interactive Subtitle Overlay on top of Video (matching Images 1 & 2) */}
              {activeCue && (showGermanSub || showEnglishSub) && (
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute inset-x-3 sm:inset-x-6 bottom-3 sm:bottom-5 z-20 flex flex-col items-center gap-1.5"
                >
                  {showGermanSub && (
                    <div
                      data-testid="cinema-german-subtitle"
                      className="pointer-events-auto max-w-[95%] bg-white/97 text-slate-900 rounded-md shadow-xl px-3.5 sm:px-5 py-1.5 sm:py-2 text-center leading-snug border border-black/10"
                    >
                      <span className="text-base sm:text-xl md:text-2xl font-medium tracking-tight">
                        {activeSubtitleTokens.map((tok, idx) => {
                          if (!tok.isWord) {
                            return <span key={idx}>{tok.text}</span>;
                          }
                          const isSelected =
                            inspectedCueId === activeCue.id &&
                            inspectedWord?.toLowerCase() === tok.cleanWord.toLowerCase();
                          return (
                            <button
                              key={`${tok.cleanWord}-${idx}`}
                              type="button"
                              onClick={() => void handleClickGermanWord(tok.cleanWord, activeCue)}
                              className={`inline rounded px-0.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-orange-500 ${
                                isSelected
                                  ? 'text-orange-600 font-bold underline decoration-2 underline-offset-4 bg-orange-50'
                                  : WORD_TONE_CLASSES[tok.tone]
                              }`}
                              title={`Click "${tok.cleanWord}" for pronunciation, meaning & voice check`}
                            >
                              {tok.text}
                            </button>
                          );
                        })}
                      </span>
                    </div>
                  )}

                  {showEnglishSub && activeCue.english && (
                    <div
                      data-testid="cinema-english-subtitle"
                      className="pointer-events-auto max-w-[92%] bg-[#1a1922]/92 text-amber-300 rounded-md shadow-lg px-3.5 sm:px-4 py-1 sm:py-1.5 text-center"
                    >
                      <p className="text-xs sm:text-base font-medium leading-snug">
                        {activeCue.english}
                      </p>
                      {showHindiSound && activeCue.devanagari && (
                        <p className="font-devanagari text-[11px] sm:text-xs text-sky-200 mt-0.5">
                          {activeCue.devanagari}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Below-Video Shadowing & Pronunciation Control Bar */}
            <div className="bg-[#1b1925] border-t border-white/10 px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
              {/* Line Navigation & Play/Pause */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepCue(-1)}
                  aria-label="Previous subtitle line"
                  className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-lg bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleStepCue(0)}
                  aria-label="Replay current subtitle line"
                  title="Replay current line"
                  className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepCue(1)}
                  aria-label="Next subtitle line"
                  className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="ml-1 text-xs font-mono text-slate-400">
                  {formatTimestamp(currentTimeSec)}
                </span>
              </div>

              {/* Speak / Verify / Explain actions for current active line */}
              {activeCue && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleSpeakAudio(`bar-${activeCue.id}`, activeCue.german, false)}
                    aria-label="Listen to current German line clearly"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  >
                    {playingAudioId === `bar-${activeCue.id}` ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                    )}
                    <span>Speak Line</span>
                  </button>

                  <SpeakCheckButton
                    targetText={activeCue.german}
                    devanagari={activeCue.devanagari}
                    variant="compact"
                  />

                  <button
                    type="button"
                    onClick={() => void handleExplainCue(activeCue)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg bg-white/10 text-amber-200 hover:bg-white/20 cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Explain</span>
                  </button>

                  <label className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-slate-400 ml-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoPauseOnClick}
                      onChange={(e) => setAutoPauseOnClick(e.target.checked)}
                      className="rounded border-slate-600 accent-orange-500"
                    />
                    <span>Auto-pause on word click</span>
                  </label>
                </div>
              )}
            </div>

            {!playerReady && (
              <div className="bg-[#14131b] px-4 py-1.5 text-[11px] text-slate-400 border-t border-white/5">
                Tip: Click any line on the right to jump straight to that moment, or click any German
                word above to inspect pronunciation and verify your speaking.
              </div>
            )}
          </div>

          {/* RIGHT SIDE PANEL: Read Along | My Vocab | Explain (matching Images 1 & 3) */}
          <aside
            aria-label="Full conversation transcript and vocabulary"
            className="bg-[#1b1924] border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col max-h-[460px] lg:max-h-[530px]"
          >
            {/* Sidebar Tab Header */}
            <div
              role="tablist"
              aria-label="Cinema sidebar tabs"
              className="px-4 pt-2 border-b border-white/10 flex items-center justify-between gap-2 bg-[#1f1d2a]"
            >
              <div className="flex items-center gap-4">
                {(
                  [
                    { id: 'read-along', label: 'Read Along' },
                    { id: 'vocab', label: `My Vocab (${savedVocab.length})` },
                    { id: 'explain', label: 'Explain' },
                  ] as const
                ).map((tab) => {
                  const isActive = sidebarTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSidebarTab(tab.id)}
                      className={`pb-2.5 pt-1 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'border-orange-500 text-white'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {sidebarTab === 'read-along' && (
                <button
                  type="button"
                  onClick={() => setAutoScrollTranscript((v) => !v)}
                  className={`mb-2 px-2 py-0.5 text-[10px] font-medium rounded border cursor-pointer ${
                    autoScrollTranscript
                      ? 'bg-orange-500/15 text-orange-300 border-orange-400/30'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  {autoScrollTranscript ? 'Sync ON' : 'Sync OFF'}
                </button>
              )}
            </div>

            {/* TAB 1: READ ALONG FULL CONVERSATION */}
            {sidebarTab === 'read-along' && (
              <div
                ref={transcriptScrollRef}
                className="flex-1 overflow-y-auto divide-y divide-white/5"
              >
                {session.cues.map((cue, index) => {
                  const isActive = index === activeCueIndex;
                  const cueSaved = isVocabSaved(cue.german);
                  const rowTokens = tokenizeGermanSubtitle(cue.german);

                  return (
                    <div
                      key={cue.id}
                      ref={(el) => {
                        cueRowRefs.current[cue.id] = el;
                      }}
                      className={`px-4 py-3.5 transition-colors ${
                        isActive
                          ? 'bg-[#2c273a] border-l-2 border-orange-500'
                          : 'hover:bg-white/[0.04] border-l-2 border-transparent'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {/* Play / Jump Button */}
                        <button
                          type="button"
                          onClick={() => jumpToCue(cue, true)}
                          aria-label={`Jump to ${formatTimestamp(cue.startSec)}: ${cue.german}`}
                          className={`mt-0.5 p-1 rounded shrink-0 cursor-pointer ${
                            isActive
                              ? 'text-white bg-orange-500/20'
                              : 'text-slate-500 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        </button>

                        {/* Clickable German Sentence + English + Hindi */}
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                            <span>{formatTimestamp(cue.startSec)}</span>
                            {cue.speaker && (
                              <span className="font-sans text-slate-400">· {cue.speaker}</span>
                            )}
                          </div>

                          <p
                            className={`text-sm leading-snug ${
                              isActive ? 'text-white font-semibold' : 'text-slate-200'
                            }`}
                          >
                            {rowTokens.map((tok, tIdx) =>
                              tok.isWord ? (
                                <button
                                  key={`${cue.id}-${tIdx}`}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void handleClickGermanWord(tok.cleanWord, cue);
                                  }}
                                  className="inline hover:text-orange-300 hover:underline underline-offset-2 cursor-pointer text-left"
                                >
                                  {tok.text}
                                </button>
                              ) : (
                                <span key={`${cue.id}-${tIdx}`}>{tok.text}</span>
                              ),
                            )}
                          </p>

                          {cue.english && (
                            <p
                              className={`text-xs leading-snug ${
                                isActive ? 'text-slate-200' : 'text-slate-400'
                              }`}
                            >
                              {cue.english}
                            </p>
                          )}

                          {showHindiSound && cue.devanagari && (
                            <p className="font-devanagari text-[11px] text-sky-300/90 leading-snug">
                              {cue.devanagari}
                            </p>
                          )}
                        </div>

                        {/* Explain + Save Micro-Actions (matching Images 1 & 3!) */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleExplainCue(cue)}
                            aria-label={`Explain line: ${cue.german}`}
                            title="Explain grammar & pronunciation"
                            className="flex flex-col items-center gap-0.5 px-1.5 py-1 rounded text-slate-400 hover:text-amber-300 hover:bg-white/10 cursor-pointer"
                          >
                            <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="text-[10px]">Explain</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              toggleSaveVocab({
                                german: cue.german,
                                devanagari: cue.devanagari,
                                english: cue.english,
                                hindi: '',
                                partOfSpeech: 'sentence',
                                videoId: session.videoId,
                                videoTitle: session.title,
                                timestampSec: cue.startSec,
                              })
                            }
                            aria-label={cueSaved ? `Remove line from My Vocab` : `Save line to My Vocab`}
                            title={cueSaved ? 'Saved in My Vocab' : 'Save to My Vocab'}
                            className={`flex flex-col items-center gap-0.5 px-1.5 py-1 rounded cursor-pointer ${
                              cueSaved
                                ? 'text-orange-400 bg-orange-500/15'
                                : 'text-slate-400 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            {cueSaved ? (
                              <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span className="text-[10px]">{cueSaved ? 'Saved' : 'Save'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: MY VOCAB */}
            {sidebarTab === 'vocab' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {savedVocab.length === 0 ? (
                  <div className="py-10 text-center space-y-2">
                    <Bookmark className="w-7 h-7 text-slate-500 mx-auto" aria-hidden="true" />
                    <p className="text-sm font-medium text-slate-200">No saved words yet</p>
                    <p className="text-xs text-slate-400 max-w-[260px] mx-auto">
                      Click any German word on the video subtitles or tap Save on a Read Along line
                      to build your personal review list.
                    </p>
                  </div>
                ) : (
                  savedVocab.map((item) => {
                    const audioId = `voc-${item.id}`;
                    return (
                      <div
                        key={item.id}
                        className="bg-[#252233] border border-white/10 rounded-xl p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white break-words">
                              {item.german}
                            </p>
                            {item.devanagari && (
                              <p className="font-devanagari text-xs text-sky-300">
                                {item.devanagari}
                              </p>
                            )}
                            <p className="text-xs text-amber-300 mt-0.5">{item.english}</p>
                            {item.hindi && (
                              <p className="font-devanagari text-xs text-slate-300">{item.hindi}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              toggleSaveVocab({
                                german: item.german,
                                devanagari: item.devanagari,
                                english: item.english,
                                hindi: item.hindi,
                                videoId: item.videoId,
                                videoTitle: item.videoTitle,
                                timestampSec: item.timestampSec,
                              })
                            }
                            aria-label={`Delete ${item.german} from My Vocab`}
                            className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => void handleSpeakAudio(audioId, item.german, false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                          >
                            {playingAudioId === audioId ? (
                              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-3 h-3 text-sky-300" aria-hidden="true" />
                            )}
                            <span>Listen</span>
                          </button>
                          <SpeakCheckButton
                            targetText={item.german}
                            devanagari={item.devanagari}
                            variant="compact"
                          />
                          {item.videoId === session.videoId && (
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentTimeSec(item.timestampSec);
                                try {
                                  playerRef.current?.seekTo(item.timestampSec, true);
                                  playerRef.current?.playVideo();
                                } catch {
                                  // ignore
                                }
                              }}
                              className="px-2 py-1 text-[11px] font-mono rounded-md bg-orange-500/20 text-orange-200 hover:bg-orange-500/30 cursor-pointer"
                            >
                              ▶ {formatTimestamp(item.timestampSec)}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 3: EXPLAIN LINE */}
            {sidebarTab === 'explain' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {!explainedCue ? (
                  <div className="py-10 text-center space-y-2">
                    <Lightbulb className="w-7 h-7 text-amber-300 mx-auto" aria-hidden="true" />
                    <p className="text-sm font-medium text-slate-200">
                      Tap &ldquo;Explain&rdquo; on any line
                    </p>
                    <p className="text-xs text-slate-400 max-w-[260px] mx-auto">
                      Get an instant grammar, case, Hindi phonetic reading, and literal breakdown of
                      any spoken German sentence.
                    </p>
                    {activeCue && (
                      <button
                        type="button"
                        onClick={() => void handleExplainCue(activeCue)}
                        className="mt-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
                      >
                        Explain Current Line
                      </button>
                    )}
                  </div>
                ) : isExplainingLine ? (
                  <div className="py-10 flex flex-col items-center gap-2 text-slate-300 text-xs">
                    <Loader2 className="w-6 h-6 animate-spin text-orange-400" aria-hidden="true" />
                    <span>Breaking down &ldquo;{explainedCue.german}&rdquo;…</span>
                  </div>
                ) : explainError ? (
                  <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200">
                    {explainError}
                  </div>
                ) : lineExplanation ? (
                  <div className="space-y-3">
                    <div className="bg-[#252233] border border-white/10 rounded-xl p-3.5 space-y-1.5">
                      <p className="text-sm font-semibold text-white">
                        {lineExplanation.sentenceGerman}
                      </p>
                      <p className="font-devanagari text-xs text-sky-300">
                        {lineExplanation.devanagariFull}
                      </p>
                      <p className="text-xs text-amber-300">{lineExplanation.sentenceEnglish}</p>
                      <p className="font-devanagari text-xs text-slate-300">
                        {lineExplanation.hindiTranslation}
                      </p>
                      <div className="flex items-center gap-1.5 pt-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void handleSpeakAudio(
                              'explain-line',
                              lineExplanation.sentenceGerman,
                              false,
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                        >
                          {playingAudioId === 'explain-line' ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                          )}
                          <span>Listen</span>
                        </button>
                        <SpeakCheckButton
                          targetText={lineExplanation.sentenceGerman}
                          devanagari={lineExplanation.devanagariFull}
                          variant="compact"
                        />
                      </div>
                    </div>

                    <div className="bg-[#252233] border border-white/10 rounded-xl p-3.5 space-y-2 text-xs">
                      <div>
                        <p className="font-semibold text-orange-300 uppercase tracking-wider text-[10px]">
                          Grammar Rule
                        </p>
                        <p className="text-slate-200 mt-0.5 leading-relaxed">
                          {lineExplanation.grammarPoint}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-sky-300 uppercase tracking-wider text-[10px]">
                          Literal Word Order
                        </p>
                        <p className="text-slate-300 mt-0.5 leading-relaxed">
                          {lineExplanation.literalBreakdown}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-emerald-300 uppercase tracking-wider text-[10px]">
                          Pronunciation Tip (Hindi Speakers)
                        </p>
                        <p className="text-slate-200 mt-0.5 leading-relaxed">
                          {lineExplanation.pronunciationFocus}
                        </p>
                      </div>
                    </div>

                    {lineExplanation.keyWords.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Key Words in This Line
                        </p>
                        {lineExplanation.keyWords.map((kw, idx) => (
                          <div
                            key={`${kw.german}-${idx}`}
                            className="bg-[#252233] border border-white/10 rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <span className="font-semibold text-white">{kw.german}</span>{' '}
                              <span className="font-devanagari text-sky-300">
                                ({kw.devanagari})
                              </span>
                              <p className="text-[11px] text-slate-400">
                                {kw.meaning} · {kw.role}
                              </p>
                            </div>
                            <SpeakCheckButton
                              targetText={kw.german}
                              devanagari={kw.devanagari}
                              variant="icon"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
