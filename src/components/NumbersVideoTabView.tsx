import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  Film,
  Hash,
  Loader2,
  Volume2,
  Youtube,
} from 'lucide-react';
import { SpeakCheckButton } from '../context/PronunciationCheckContext';
import { CORE_NUMBERS } from '../data/basicsReference';
import { playGermanAudio } from '../utils/audioPlayer';
import { describeGermanNumber } from '../utils/germanNumbers';

export const NUMBERS_VIDEO_ID = 'BVrgVwwM3NU';
export const NUMBERS_VIDEO_TITLE =
  'German Numbers 1–20 | Learn German Numbers 1–20 Fast: Pronunciation & Visual Examples';
export const NUMBERS_VIDEO_CHANNEL = 'Deutsch Liebe Studio';
export const NUMBERS_VIDEO_WATCH_URL = `https://www.youtube.com/watch?v=${NUMBERS_VIDEO_ID}`;
export const NUMBERS_VIDEO_EMBED_URL = `https://www.youtube.com/embed/${NUMBERS_VIDEO_ID}?rel=0&modestbranding=1&playsinline=1`;

const WATCHED_KEY = 'lautbhasha_numbers_video_watched_v1';

interface NumbersVideoTabViewProps {
  onLookupWordInDictionary: (word: string) => void;
  onOpenInVideoCinema: (videoId: string) => void;
}

export function NumbersVideoTabView({
  onLookupWordInDictionary,
  onOpenInVideoCinema,
}: NumbersVideoTabViewProps) {
  const [rangeFilter, setRangeFilter] = useState<'1-20' | '1-10' | '11-20' | '0-20'>('1-20');
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [numberInput, setNumberInput] = useState<string>('17');
  const [isWatched, setIsWatched] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(WATCHED_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(WATCHED_KEY, isWatched ? '1' : '0');
    } catch {
      // Ignore storage quota errors
    }
  }, [isWatched]);

  const numbersList = useMemo(() => {
    return CORE_NUMBERS.filter((n) => {
      if (rangeFilter === '1-10') return n.value >= 1 && n.value <= 10;
      if (rangeFilter === '11-20') return n.value >= 11 && n.value <= 20;
      if (rangeFilter === '0-20') return n.value >= 0 && n.value <= 20;
      return n.value >= 1 && n.value <= 20;
    });
  }, [rangeFilter]);

  const parsedCustom = useMemo(() => {
    const trimmed = numberInput.trim();
    if (!trimmed) return null;
    const numeric = Number.parseInt(trimmed, 10);
    if (!Number.isFinite(numeric)) return null;
    return describeGermanNumber(numeric);
  }, [numberInput]);

  const handleSpeak = async (key: string, text: string, slow = false) => {
    setPlayingKey(key);
    try {
      await playGermanAudio(text, { slow });
    } finally {
      setPlayingKey((curr) => (curr === key ? null : curr));
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Video Theater Card */}
      <section
        aria-label="German Numbers 1 to 20 Video Lesson"
        className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-lg overflow-hidden"
      >
        <div className="p-4 sm:p-5 bg-slate-900 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Hash className="w-3.5 h-3.5" aria-hidden="true" />
              <span>German Numbers Video Lesson · {NUMBERS_VIDEO_CHANNEL}</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
              {NUMBERS_VIDEO_TITLE}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsWatched((v) => !v)}
              aria-pressed={isWatched}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                isWatched
                  ? 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-700'
                  : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
              }`}
            >
              {isWatched ? (
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Circle className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isWatched ? 'Watched' : 'Mark Watched'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenInVideoCinema(NUMBERS_VIDEO_ID)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg bg-orange-500 hover:bg-orange-600 text-white transition-colors cursor-pointer"
            >
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open in Video Cinema</span>
            </button>

            <a
              href={NUMBERS_VIDEO_WATCH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
            >
              <Youtube className="w-4 h-4 text-red-400" aria-hidden="true" />
              <span>YouTube</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 16:9 Embedded Video + Side Quick-Practice Highlights */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="relative w-full aspect-video bg-black">
            <iframe
              src={NUMBERS_VIDEO_EMBED_URL}
              title={NUMBERS_VIDEO_TITLE}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>

          <aside
            aria-label="Quick numbers 1 to 20 pronunciation list"
            className="bg-[#171622] border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col max-h-[380px] lg:max-h-[465px]"
          >
            <div className="px-4 py-3 bg-[#1e1c2b] border-b border-white/10 flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Quick Tap 1–20 Practice
              </h2>
              <span className="text-[11px] text-sky-300">Listen &amp; Verify</span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-white/5">
              {CORE_NUMBERS.filter((n) => n.value >= 1 && n.value <= 20).map((num) => {
                const railAudioKey = `rail-num-${num.value}`;
                return (
                  <div
                    key={num.value}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-white/[0.04]"
                  >
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span className="w-6 text-right font-mono text-xs font-bold text-orange-400 shrink-0">
                        {num.value}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{num.german}</p>
                        <p className="font-devanagari text-xs text-sky-300 truncate">
                          {num.devanagari}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleSpeak(railAudioKey, num.german, false)}
                        aria-label={`Listen to ${num.value} (${num.german})`}
                        className="p-1.5 rounded-md bg-white/10 text-slate-100 hover:bg-white/20 cursor-pointer"
                      >
                        {playingKey === railAudioKey ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                        )}
                      </button>
                      <SpeakCheckButton
                        targetText={num.german}
                        displayLabel={`${num.value} (${num.german})`}
                        devanagari={num.devanagari}
                        variant="icon"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </section>

      {/* Detailed Numbers 1–20 Study Cards with Hindi Sound, Sentences & Voice Check */}
      <section aria-label="German Numbers 1 to 20 Study Guide" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              German Numbers 1–20 Pronunciation &amp; Examples
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Practice each number from the video at normal or slow speed, see the Hindi Devanagari
              sound, and verify your speaking.
            </p>
          </div>

          <div role="group" aria-label="Filter number range" className="flex flex-wrap gap-1.5">
            {(
              [
                { id: '1-20', label: '1–20 (Video)' },
                { id: '1-10', label: '1–10' },
                { id: '11-20', label: '11–20' },
                { id: '0-20', label: 'Include 0' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={rangeFilter === opt.id}
                onClick={() => setRangeFilter(opt.id)}
                className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  rangeFilter === opt.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {numbersList.map((num) => {
            const normalKey = `card-num-${num.value}`;
            const slowKey = `card-num-slow-${num.value}`;
            const sentKey = `card-sent-${num.value}`;
            return (
              <article
                key={num.value}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span className="inline-flex items-center justify-center min-w-[34px] h-8 px-2 rounded-lg bg-blue-50 text-blue-800 font-mono text-sm font-bold shrink-0">
                        {num.value}
                      </span>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onLookupWordInDictionary(num.german)}
                          className="inline-flex items-center gap-1 font-display text-lg font-bold text-slate-900 hover:text-blue-700 cursor-pointer text-left"
                        >
                          <span>{num.german}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        </button>
                        <p className="font-devanagari text-sm font-semibold text-blue-700">
                          {num.devanagari}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleSpeak(normalKey, num.german, false)}
                        aria-label={`Listen to ${num.german}`}
                        className="p-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                        title="Listen (Normal)"
                      >
                        {playingKey === normalKey ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSpeak(slowKey, num.german, true)}
                        aria-label={`Listen slowly to ${num.german}`}
                        className="px-2 py-1 text-[11px] font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                      >
                        Slow
                      </button>
                      <SpeakCheckButton
                        targetText={num.german}
                        displayLabel={`${num.value} (${num.german})`}
                        devanagari={num.devanagari}
                        variant="icon"
                      />
                    </div>
                  </div>

                  {num.note && (
                    <p className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200/80 rounded-md px-2.5 py-1">
                      {num.note}
                    </p>
                  )}
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-900 leading-snug">
                      {num.sentenceGerman}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{num.sentenceEnglish}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSpeak(sentKey, num.sentenceGerman, false)}
                    aria-label={`Listen to example sentence for ${num.german}`}
                    className="p-1.5 rounded-md bg-white border border-slate-200 text-blue-700 hover:bg-blue-50 shrink-0 cursor-pointer"
                  >
                    {playingKey === sentKey ? (
                      <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-3 h-3" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Try Any Number Converter (0 to 999,999) */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Try Any Number Beyond 20 (0–999,999)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Type any number to hear it in German with Hindi pronunciation and verify your speaking.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={numberInput}
              onChange={(e) => setNumberInput(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
              aria-label="Enter any German number to convert"
              className="w-28 px-3 py-1.5 min-h-[38px] text-sm font-mono font-semibold bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:bg-white"
            />
            {['16', '17', '21', '47', '100'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setNumberInput(preset)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                  numberInput === preset
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {parsedCustom ? (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-mono text-base font-bold text-blue-700">
                  {parsedCustom.value.toLocaleString()}
                </span>
                <span className="text-slate-400">=</span>
                <span className="font-display text-xl font-semibold text-slate-900">
                  {parsedCustom.german}
                </span>
                <span className="font-devanagari text-base font-medium text-blue-700">
                  ({parsedCustom.devanagari})
                </span>
              </div>
              <p className="text-xs text-slate-600">{parsedCustom.breakdownNote}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleSpeak('custom-num', parsedCustom.german, false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
              >
                {playingKey === 'custom-num' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Listen</span>
              </button>
              <SpeakCheckButton
                targetText={parsedCustom.german}
                displayLabel={`${parsedCustom.value} (${parsedCustom.german})`}
                devanagari={parsedCustom.devanagari}
                variant="compact"
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Enter a whole number between 0 and 999,999 above to hear its German pronunciation.
          </p>
        )}
      </section>
    </div>
  );
}
