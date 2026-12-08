import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  AudioLines,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ExternalLink,
  Film,
  Loader2,
  Play,
  Search,
  Sparkles,
  Turtle,
  Volume2,
  X,
  Youtube,
} from 'lucide-react';
import { SpeakCheckButton } from '../context/PronunciationCheckContext';
import {
  GERMAN_IPA_SOUND_BOARD,
  IPA_SERIES_VIDEOS,
  IPA_VIDEO_CATEGORIES,
  MINIMAL_PAIR_DRILLS,
  type IpaSeriesVideo,
  type IpaSoundGroup,
  type IpaVideoCategory,
} from '../data/ipaSeriesData';
import { playGermanAudio } from '../utils/audioPlayer';
import {
  buildIpaEmbedUrl,
  buildIpaThumbnailUrl,
  buildIpaWatchUrl,
  filterIpaSounds,
  filterIpaVideos,
  getIpaCategoryCounts,
  toggleWatchedIpaVideoId,
} from '../utils/ipaSeries';

const WATCHED_STORAGE_KEY = 'lautbhasha_ipa_series_watched_v1';

function loadWatchedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(WATCHED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

interface IpaSeriesViewProps {
  onLookupWordInDictionary: (word: string) => void;
  onOpenInVideoCinema: (videoId: string) => void;
}

export function IpaSeriesView({
  onLookupWordInDictionary,
  onOpenInVideoCinema,
}: IpaSeriesViewProps) {
  const [activeVideoId, setActiveVideoId] = useState<string>(IPA_SERIES_VIDEOS[0].videoId);
  const [category, setCategory] = useState<IpaVideoCategory | 'all'>('all');
  const [videoSearch, setVideoSearch] = useState('');
  const [watchedIds, setWatchedIds] = useState<string[]>(() => loadWatchedIds());
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [labTab, setLabTab] = useState<'sound-board' | 'minimal-pairs'>('sound-board');
  const [soundGroup, setSoundGroup] = useState<IpaSoundGroup | 'all'>('all');
  const [soundQuery, setSoundQuery] = useState('');
  const playerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(WATCHED_STORAGE_KEY, JSON.stringify(watchedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchedIds]);

  const categoryCounts = useMemo(() => getIpaCategoryCounts(IPA_SERIES_VIDEOS), []);

  const filteredVideos = useMemo(
    () => filterIpaVideos(IPA_SERIES_VIDEOS, category, videoSearch),
    [category, videoSearch],
  );

  const activeVideo = useMemo(
    () => IPA_SERIES_VIDEOS.find((v) => v.videoId === activeVideoId) ?? IPA_SERIES_VIDEOS[0],
    [activeVideoId],
  );

  const activeIndex = useMemo(
    () => IPA_SERIES_VIDEOS.findIndex((v) => v.videoId === activeVideo.videoId),
    [activeVideo.videoId],
  );

  const filteredSounds = useMemo(
    () => filterIpaSounds(GERMAN_IPA_SOUND_BOARD, soundGroup, soundQuery),
    [soundGroup, soundQuery],
  );

  const isWatched = watchedIds.includes(activeVideo.videoId);
  const watchedPercent = Math.round((watchedIds.length / IPA_SERIES_VIDEOS.length) * 100);

  const handleSelectVideo = (video: IpaSeriesVideo, scrollMobile = false) => {
    setActiveVideoId(video.videoId);
    if (scrollMobile && window.innerWidth < 1024) {
      playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStep = (delta: -1 | 1) => {
    const nextIdx = activeIndex + delta;
    if (nextIdx >= 0 && nextIdx < IPA_SERIES_VIDEOS.length) {
      setActiveVideoId(IPA_SERIES_VIDEOS[nextIdx].videoId);
    }
  };

  const handleSpeak = async (key: string, text: string, slow = false) => {
    setPlayingKey(key);
    try {
      await playGermanAudio(text, { slow });
    } finally {
      setPlayingKey((curr) => (curr === key ? null : curr));
    }
  };

  const handlePlayMinimalPair = async (pairId: string, wordA: string, wordB: string) => {
    const key = `pair-ab-${pairId}`;
    setPlayingKey(key);
    try {
      await playGermanAudio(wordA, { slow: false });
      await new Promise((resolve) => setTimeout(resolve, 420));
      await playGermanAudio(wordB, { slow: false });
    } finally {
      setPlayingKey((curr) => (curr === key ? null : curr));
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Series Header, Progress & Category Filter */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <AudioLines className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Advanced Articulatory Phonetics · International Phonetic Alphabet</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              German IPA Pronunciation Masterclass
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              Learn authentic German pronunciation from the International Phonetic Alphabet (IPA)
              with curated linguistics lectures by <span className="font-medium text-slate-800">German with a Linguist</span>,{' '}
              <span className="font-medium text-slate-800">Fluent Forever</span>, and{' '}
              <span className="font-medium text-slate-800">polýMATHY</span> — paired with Hindi
              mouth cues, interactive sound drills, and voice verification.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 min-w-[220px] shrink-0">
            <div className="flex items-center justify-between text-xs font-medium text-slate-700">
              <span>Series Progress</span>
              <span className="font-mono font-semibold text-blue-700">
                {watchedIds.length} / {IPA_SERIES_VIDEOS.length}
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={watchedPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="IPA series lectures watched"
              className="mt-2 h-2 w-full bg-slate-200 rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-blue-700 transition-all duration-300"
                style={{ width: `${watchedPercent}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              {watchedPercent}% complete · saved on this device
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1 border-t border-slate-100">
          <div role="group" aria-label="Filter IPA lectures by topic" className="flex flex-wrap gap-1.5">
            {IPA_VIDEO_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat.label}{' '}
                  <span className={active ? 'text-slate-300' : 'text-slate-400'}>
                    ({categoryCounts[cat.id]})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={videoSearch}
              onChange={(e) => setVideoSearch(e.target.value)}
              placeholder="Search topic, channel, or /ç/…"
              aria-label="Search IPA video lectures"
              className="w-full pl-8 pr-8 py-1.5 min-h-[36px] text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:bg-white"
            />
            {videoSearch && (
              <button
                type="button"
                onClick={() => setVideoSearch('')}
                aria-label="Clear IPA lecture search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Dark 16:9 Video Theater + Right-Side 9-Lecture Series Queue */}
      <section
        ref={playerRef}
        aria-label="IPA pronunciation video player and lecture queue"
        className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-lg overflow-hidden"
      >
        <div className="p-4 sm:p-5 bg-slate-900 border-b border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <span>
                Lecture {activeVideo.lessonNumber} of {IPA_SERIES_VIDEOS.length}
              </span>
              <span className="text-slate-500">·</span>
              <span>{activeVideo.channel}</span>
              {activeVideo.featuredRequested && (
                <span className="px-2 py-0.5 text-[10px] rounded bg-orange-500/20 text-orange-300 border border-orange-400/30">
                  Core Lecture
                </span>
              )}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-semibold text-white leading-snug">
              {activeVideo.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 overflow-hidden">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                disabled={activeIndex <= 0}
                aria-label="Previous IPA lecture"
                className="px-2.5 py-2 min-h-[36px] text-xs font-medium text-slate-200 hover:bg-white/15 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                disabled={activeIndex >= IPA_SERIES_VIDEOS.length - 1}
                aria-label="Next IPA lecture"
                className="px-2.5 py-2 min-h-[36px] text-xs font-medium text-slate-200 hover:bg-white/15 disabled:opacity-35 border-l border-white/15 cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setWatchedIds((prev) => toggleWatchedIpaVideoId(prev, activeVideo.videoId))
              }
              aria-pressed={isWatched}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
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
              onClick={() => onOpenInVideoCinema(activeVideo.videoId)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-semibold rounded-lg bg-orange-500 hover:bg-orange-600 text-white transition-colors cursor-pointer"
            >
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Video Cinema</span>
            </button>

            <a
              href={buildIpaWatchUrl(activeVideo.videoId)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-medium rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
            >
              <Youtube className="w-4 h-4 text-red-400" aria-hidden="true" />
              <span>YouTube</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* 16:9 YouTube Player */}
          <div className="relative w-full aspect-video bg-black">
            <iframe
              key={activeVideo.videoId}
              src={buildIpaEmbedUrl(activeVideo.videoId)}
              title={activeVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>

          {/* Series Queue Rail */}
          <aside
            aria-label="IPA pronunciation lecture list"
            className="bg-[#171622] border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col max-h-[380px] lg:max-h-[470px]"
          >
            <div className="px-4 py-3 bg-[#1e1c2b] border-b border-white/10 flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                IPA Lecture Series ({filteredVideos.length})
              </h3>
              <span className="text-[11px] text-sky-300">Click to Play</span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-white/5">
              {filteredVideos.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 space-y-2">
                  <p>No IPA lectures match “{videoSearch}”.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('all');
                      setVideoSearch('');
                    }}
                    className="px-3 py-1.5 rounded-md bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                filteredVideos.map((video) => {
                  const selected = video.videoId === activeVideo.videoId;
                  const done = watchedIds.includes(video.videoId);
                  return (
                    <button
                      key={video.videoId}
                      type="button"
                      onClick={() => handleSelectVideo(video, true)}
                      aria-current={selected ? 'true' : undefined}
                      className={`w-full text-left p-3 flex items-start gap-3 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-blue-600/25 border-l-2 border-sky-400'
                          : 'hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="relative w-24 aspect-video rounded-md overflow-hidden bg-slate-900 shrink-0 border border-white/10">
                        <img
                          src={buildIpaThumbnailUrl(video.videoId)}
                          alt=""
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono font-bold text-white">
                          #{video.lessonNumber}
                        </span>
                        {selected && (
                          <span className="absolute inset-0 bg-blue-900/35 flex items-center justify-center">
                            <Play className="w-4 h-4 text-white fill-white" aria-hidden="true" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-1.5">
                          <p
                            className={`text-xs font-semibold leading-snug line-clamp-2 ${
                              selected ? 'text-white' : 'text-slate-200'
                            }`}
                          >
                            {video.title}
                          </p>
                          {done && (
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"
                              aria-label="Watched"
                            />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">{video.channel}</p>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {video.targetSymbols.slice(0, 4).map((sym) => (
                            <span
                              key={sym}
                              className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[10px] text-sky-200"
                            >
                              {sym}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* Active Lecture Study Companion: Key Articulation Notes + Playable IPA Drills */}
      <section
        aria-label="Active lecture articulation notes and practice drills"
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lecture #{activeVideo.lessonNumber} Practice Companion</span>
            </div>
            <h3 className="font-display text-xl font-semibold text-slate-900">
              Target IPA Sounds &amp; Mouth Mechanics
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">{activeVideo.focusSummary}</p>
          </div>

          <div className="flex flex-wrap gap-1.5 lg:max-w-xs lg:justify-end">
            {activeVideo.targetSymbols.map((sym) => (
              <span
                key={sym}
                className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200/80 font-mono text-xs font-semibold text-blue-900"
              >
                {sym}
              </span>
            ))}
          </div>
        </div>

        {/* Key Takeaways for Hindi Speakers */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2.5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Key Articulation Takeaways for Hindi Speakers
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {activeVideo.keyTakeaways.map((note, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed bg-white border border-slate-200/70 rounded-lg p-3"
              >
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-700 text-white text-[11px] font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Playable Practice Words for This Lecture */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-display text-base sm:text-lg font-semibold text-slate-900">
              Practice Words From This Lecture
            </h4>
            <span className="text-xs text-slate-500">
              Listen at normal or slow speed, verify your voice, or inspect syllable mechanics
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {activeVideo.practiceDrills.map((drill, idx) => {
              const normalKey = `drill-n-${activeVideo.videoId}-${idx}`;
              const slowKey = `drill-s-${activeVideo.videoId}-${idx}`;
              return (
                <article
                  key={`${activeVideo.videoId}-${drill.german}`}
                  className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onLookupWordInDictionary(drill.german)}
                        className="inline-flex items-center gap-1 font-display text-lg font-bold text-slate-900 hover:text-blue-700 cursor-pointer text-left"
                      >
                        <span>{drill.german}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      </button>
                      <span className="font-mono text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded">
                        {drill.ipa}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-2 text-xs">
                      <span className="font-devanagari text-sm font-semibold text-blue-700">
                        {drill.devanagari}
                      </span>
                      <span className="text-slate-500">· {drill.english}</span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed bg-white border border-slate-200/70 rounded-lg px-2.5 py-2">
                      {drill.mouthTip}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70">
                    <button
                      type="button"
                      disabled={playingKey !== null}
                      onClick={() => void handleSpeak(normalKey, drill.german, false)}
                      aria-label={`Listen to ${drill.german}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-md cursor-pointer"
                    >
                      {playingKey === normalKey ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>Listen</span>
                    </button>
                    <button
                      type="button"
                      disabled={playingKey !== null}
                      onClick={() => void handleSpeak(slowKey, drill.german, true)}
                      aria-label={`Listen slowly to ${drill.german}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-50 rounded-md cursor-pointer"
                    >
                      {playingKey === slowKey ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Turtle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>Slow</span>
                    </button>
                    <SpeakCheckButton
                      targetText={drill.german}
                      displayLabel={`${drill.german} ${drill.ipa}`}
                      devanagari={drill.devanagari}
                      variant="compact"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive German IPA Sound Board & Minimal-Pair Contrast Lab */}
      <section
        aria-label="Interactive German IPA Sound Board and Minimal Pairs"
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Interactive German IPA Sound Lab
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Tap any German IPA symbol to hear native audio with Hindi mouth anchors, or train your
              ear on minimal pairs.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="IPA Sound Lab mode"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={labTab === 'sound-board'}
              onClick={() => setLabTab('sound-board')}
              className={`px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                labTab === 'sound-board'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IPA Sound Chart ({GERMAN_IPA_SOUND_BOARD.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={labTab === 'minimal-pairs'}
              onClick={() => setLabTab('minimal-pairs')}
              className={`px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                labTab === 'minimal-pairs'
                  ? 'bg-white text-blue-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Minimal Pairs ({MINIMAL_PAIR_DRILLS.length})</span>
            </button>
          </div>
        </div>

        {labTab === 'sound-board' ? (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div role="group" aria-label="Filter IPA sound group" className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All 24 Sounds' },
                    { id: 'vowels', label: 'Long & Short Vowels (12)' },
                    { id: 'umlauts-diphthongs', label: 'Umlauts & Diphthongs (7)' },
                    { id: 'consonants', label: 'Key Consonants (5)' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={soundGroup === g.id}
                    onClick={() => setSoundGroup(g.id)}
                    className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      soundGroup === g.id
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-56">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={soundQuery}
                  onChange={(e) => setSoundQuery(e.target.value)}
                  placeholder="Filter symbol, e.g. /øː/, ch…"
                  aria-label="Filter German IPA sounds"
                  className="w-full pl-8 pr-7 py-1.5 min-h-[34px] text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:bg-white"
                />
                {soundQuery && (
                  <button
                    type="button"
                    onClick={() => setSoundQuery('')}
                    aria-label="Clear IPA sound search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredSounds.map((item) => {
                const audioKey = `ipa-tile-${item.symbol}-${item.exampleGerman}`;
                const slowKey = `ipa-tile-slow-${item.symbol}-${item.exampleGerman}`;
                return (
                  <article
                    key={`${item.symbol}-${item.exampleGerman}`}
                    className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="inline-flex items-center justify-center min-w-[48px] h-11 px-2 rounded-xl bg-slate-900 text-sky-300 font-mono text-base font-bold shrink-0">
                            {item.symbol}
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-slate-900 truncate">
                              {item.name}
                            </h3>
                            <p className="text-[11px] text-slate-500">
                              Spelling: <span className="font-mono text-slate-700">{item.spellings}</span>
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white border border-slate-200/80 rounded-lg p-2.5 space-y-1">
                        <p className="font-devanagari text-xs font-semibold text-blue-800">
                          हिंदी anchor: {item.hindiAnchor}
                        </p>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{item.mouthCue}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/70 space-y-2">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => onLookupWordInDictionary(item.exampleGerman)}
                          className="inline-flex items-center gap-1 font-display font-bold text-sm text-slate-900 hover:text-blue-700 cursor-pointer"
                        >
                          <span>{item.exampleGerman}</span>
                          <ArrowUpRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
                        </button>
                        <span className="font-mono text-[11px] text-slate-500">
                          {item.exampleIpa}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-600 truncate">
                          <span className="font-devanagari font-semibold text-blue-700">
                            {item.exampleDevanagari}
                          </span>{' '}
                          ({item.exampleEnglish})
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={playingKey !== null}
                            onClick={() => void handleSpeak(audioKey, item.exampleGerman, false)}
                            aria-label={`Listen to ${item.exampleGerman} for ${item.symbol}`}
                            className="p-1.5 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
                            title="Listen"
                          >
                            {playingKey === audioKey ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={playingKey !== null}
                            onClick={() => void handleSpeak(slowKey, item.exampleGerman, true)}
                            aria-label={`Listen slowly to ${item.exampleGerman}`}
                            className="px-1.5 py-1 text-[10px] font-semibold rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50 cursor-pointer"
                          >
                            Slow
                          </button>
                          <SpeakCheckButton
                            targetText={item.exampleGerman}
                            displayLabel={`${item.exampleGerman} ${item.symbol}`}
                            devanagari={item.exampleDevanagari}
                            variant="icon"
                          />
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MINIMAL_PAIR_DRILLS.map((pair) => {
              const pairKey = `pair-ab-${pair.id}`;
              const aKey = `pair-a-${pair.id}`;
              const bKey = `pair-b-${pair.id}`;
              return (
                <article
                  key={pair.id}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                        {pair.ipaPair}
                      </span>
                      <h3 className="font-display text-base font-semibold text-slate-900 mt-1">
                        {pair.contrastTitle}
                      </h3>
                    </div>

                    <button
                      type="button"
                      disabled={playingKey !== null}
                      onClick={() =>
                        void handlePlayMinimalPair(pair.id, pair.wordA.german, pair.wordB.german)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-50 cursor-pointer"
                    >
                      {playingKey === pairKey ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>Play A → B</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{pair.whyItMatters}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      { tag: 'Word A', data: pair.wordA, audioKey: aKey },
                      { tag: 'Word B', data: pair.wordB, audioKey: bKey },
                    ].map(({ tag, data, audioKey }) => (
                      <div
                        key={tag}
                        className="bg-white border border-slate-200 rounded-lg p-3 space-y-2"
                      >
                        <div className="flex items-baseline justify-between gap-1.5">
                          <button
                            type="button"
                            onClick={() => onLookupWordInDictionary(data.german)}
                            className="font-display text-base font-bold text-slate-900 hover:text-blue-700 cursor-pointer text-left"
                          >
                            {data.german}
                          </button>
                          <span className="font-mono text-[11px] font-semibold text-blue-700">
                            {data.ipa}
                          </span>
                        </div>
                        <div className="text-xs">
                          <span className="font-devanagari font-semibold text-blue-800">
                            {data.devanagari}
                          </span>
                          <span className="text-slate-500"> · {data.english}</span>
                        </div>
                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            disabled={playingKey !== null}
                            onClick={() => void handleSpeak(audioKey, data.german, false)}
                            aria-label={`Listen to ${data.german}`}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-blue-50 text-blue-800 hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
                          >
                            {playingKey === audioKey ? (
                              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-3 h-3" aria-hidden="true" />
                            )}
                            <span>Listen</span>
                          </button>
                          <SpeakCheckButton
                            targetText={data.german}
                            displayLabel={`${data.german} ${data.ipa}`}
                            devanagari={data.devanagari}
                            variant="compact"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
