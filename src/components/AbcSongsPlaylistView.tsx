import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ExternalLink,
  Film,
  Loader2,
  Music2,
  Play,
  Search,
  Volume2,
  X,
  Youtube,
} from 'lucide-react';
import { SpeakCheckButton } from '../context/PronunciationCheckContext';
import {
  ABC_QUICK_LETTERS,
  ABC_SONGS_CHANNEL_NAME,
  ABC_SONGS_PLAYLIST_TITLE,
  ABC_SONGS_PLAYLIST_URL,
  ABC_SONGS_VIDEOS,
  ABC_SONG_CATEGORIES,
  ABC_TOPIC_VOCAB,
  type AbcSongCategory,
  type AbcSongVideo,
} from '../data/abcSongsPlaylist';
import { GERMAN_ALPHABET } from '../data/basicsAlphabet';
import { playGermanAudio } from '../utils/audioPlayer';
import {
  buildAbcSongEmbedUrl,
  buildAbcSongThumbnailUrl,
  buildAbcSongWatchUrl,
  filterAbcSongs,
  findFirstVideoForLetter,
  getAbcSongsCategoryCounts,
  toggleWatchedVideoId,
} from '../utils/abcSongsPlaylist';

const WATCHED_STORAGE_KEY = 'lautbhasha_abc_songs_watched_v1';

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

interface AbcSongsPlaylistViewProps {
  onLookupWordInDictionary: (word: string) => void;
  onOpenInVideoCinema: (videoId: string) => void;
}

export function AbcSongsPlaylistView({
  onLookupWordInDictionary,
  onOpenInVideoCinema,
}: AbcSongsPlaylistViewProps) {
  const [activeVideoId, setActiveVideoId] = useState<string>(ABC_SONGS_VIDEOS[0].videoId);
  const [category, setCategory] = useState<AbcSongCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [watchedIds, setWatchedIds] = useState<string[]>(() => loadWatchedIds());
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const playerStageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(WATCHED_STORAGE_KEY, JSON.stringify(watchedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchedIds]);

  const categoryCounts = useMemo(
    () => getAbcSongsCategoryCounts(ABC_SONGS_VIDEOS),
    [],
  );

  const filteredVideos = useMemo(
    () => filterAbcSongs(ABC_SONGS_VIDEOS, category, searchQuery),
    [category, searchQuery],
  );

  const activeVideo = useMemo(
    () =>
      ABC_SONGS_VIDEOS.find((v) => v.videoId === activeVideoId) ?? ABC_SONGS_VIDEOS[0],
    [activeVideoId],
  );

  const activeIndexInFullList = useMemo(
    () => ABC_SONGS_VIDEOS.findIndex((v) => v.videoId === activeVideo.videoId),
    [activeVideo.videoId],
  );

  const isWatched = watchedIds.includes(activeVideo.videoId);
  const watchedPercent = Math.round((watchedIds.length / ABC_SONGS_VIDEOS.length) * 100);

  const matchingLetterEntry = useMemo(() => {
    if (!activeVideo.focusLetter) return null;
    return (
      GERMAN_ALPHABET.find(
        (entry) => entry.letter.toUpperCase() === activeVideo.focusLetter?.toUpperCase(),
      ) ?? null
    );
  }, [activeVideo.focusLetter]);

  const matchingTopicCompanion = useMemo(() => {
    if (matchingLetterEntry) return null;
    const key = activeVideo.topicKey ?? 'alphabetOverview';
    return ABC_TOPIC_VOCAB[key] ?? ABC_TOPIC_VOCAB.alphabetOverview;
  }, [activeVideo.topicKey, matchingLetterEntry]);

  const handleSelectVideo = (video: AbcSongVideo, scrollToPlayer = false) => {
    setActiveVideoId(video.videoId);
    if (scrollToPlayer && window.innerWidth < 1024) {
      playerStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpLetter = (letter: string) => {
    const match = findFirstVideoForLetter(ABC_SONGS_VIDEOS, letter);
    if (!match) return;
    setCategory('all');
    setSearchQuery('');
    handleSelectVideo(match, true);
  };

  const handleStep = (delta: -1 | 1) => {
    const nextIdx = activeIndexInFullList + delta;
    if (nextIdx >= 0 && nextIdx < ABC_SONGS_VIDEOS.length) {
      setActiveVideoId(ABC_SONGS_VIDEOS[nextIdx].videoId);
    }
  };

  const handleToggleWatched = (videoId: string) => {
    setWatchedIds((prev) => toggleWatchedVideoId(prev, videoId));
  };

  const handleSpeak = async (key: string, text: string, slow = false) => {
    setPlayingAudioKey(key);
    try {
      await playGermanAudio(text, { slow });
    } finally {
      setPlayingAudioKey((current) => (current === key ? null : current));
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Progress Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Music2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>German ABC Songs · {ABC_SONGS_VIDEOS.length} Beginner Videos</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              {ABC_SONGS_PLAYLIST_TITLE}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              Watch every German alphabet song, umlaut song (Ä, Ö, Ü), letter quiz, numbers, and
              days-of-the-week video by {ABC_SONGS_CHANNEL_NAME} with instant Hindi pronunciation
              guides and voice verification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              data-testid="abc-watched-progress"
              className="px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-slate-800">
                  Watched {watchedIds.length} / {ABC_SONGS_VIDEOS.length}
                </span>
                <span className="font-mono text-blue-700 font-semibold">{watchedPercent}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-36 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 rounded-full transition-all duration-300"
                  style={{ width: `${watchedPercent}%` }}
                />
              </div>
            </div>

            <a
              href={ABC_SONGS_PLAYLIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[40px] text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Youtube className="w-4 h-4 text-red-600" aria-hidden="true" />
              <span>Full Playlist</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Quick Letter Jump Bar */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Jump directly to a German letter song:
            </span>
            {activeVideo.focusLetter && (
              <span className="text-xs font-medium text-blue-700">
                Currently learning: Letter {activeVideo.focusLetter}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Jump to German letter song">
            {ABC_QUICK_LETTERS.map((letter) => {
              const isSelectedLetter =
                activeVideo.focusLetter?.toUpperCase() === letter.toUpperCase();
              const isUmlaut = letter === 'Ä' || letter === 'Ö' || letter === 'Ü';
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => handleJumpLetter(letter)}
                  className={`min-w-[30px] h-8 px-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    isSelectedLetter
                      ? 'bg-blue-700 text-white border-blue-700'
                      : isUmlaut
                        ? 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Tabs + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div
            role="group"
            aria-label="Filter playlist by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {ABC_SONG_CATEGORIES.map((cat) => {
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat.label} ({categoryCounts[cat.id]})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search letter, quiz, numbers…"
              aria-label="Search ABC Songs playlist"
              className="w-full pl-9 pr-8 py-1.5 min-h-[36px] text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear playlist search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Two-Column Playlist Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-5 items-start">
        {/* LEFT RAIL: Scrollable 89-Video Playlist */}
        <aside
          aria-label="German ABC Songs video list"
          className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col max-h-[520px] lg:max-h-[760px] order-2 lg:order-1"
        >
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Playlist Videos ({filteredVideos.length})
            </h2>
            <span className="text-[11px] text-slate-500">
              #{activeVideo.index} of {ABC_SONGS_VIDEOS.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredVideos.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-sm font-medium text-slate-700">No videos match “{searchQuery}”.</p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('all');
                    setSearchQuery('');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                >
                  Show All {ABC_SONGS_VIDEOS.length} Videos
                </button>
              </div>
            ) : (
              filteredVideos.map((video) => {
                const isActive = video.videoId === activeVideo.videoId;
                const done = watchedIds.includes(video.videoId);
                return (
                  <button
                    key={video.videoId}
                    type="button"
                    onClick={() => handleSelectVideo(video, true)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`w-full text-left px-3 py-2.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-blue-50/90 border-l-3 border-blue-700'
                        : 'hover:bg-slate-50 border-l-3 border-transparent'
                    }`}
                  >
                    {/* Thumbnail with Duration Pill */}
                    <div className="relative w-24 aspect-video rounded-md overflow-hidden bg-slate-200 shrink-0">
                      <img
                        src={buildAbcSongThumbnailUrl(video.videoId)}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      {video.duration && (
                        <span className="absolute bottom-1 right-1 px-1 py-0.5 text-[10px] font-mono font-semibold bg-black/80 text-white rounded">
                          {video.duration}
                        </span>
                      )}
                      {isActive && (
                        <span className="absolute inset-0 bg-blue-900/35 flex items-center justify-center">
                          <Play className="w-4 h-4 text-white fill-white" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    {/* Title & Meta */}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[11px] font-mono font-semibold text-slate-500">
                          #{video.index}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-600">
                            {video.topicTag}
                          </span>
                          {done && (
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                              aria-label="Watched"
                            />
                          )}
                        </div>
                      </div>
                      <p
                        className={`text-xs font-semibold leading-snug line-clamp-2 ${
                          isActive ? 'text-blue-800' : 'text-slate-900'
                        }`}
                      >
                        {video.shortTitle}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT MAIN STAGE: Embedded Player + Hindi Pronunciation Companion */}
        <div ref={playerStageRef} className="space-y-5 min-w-0 order-1 lg:order-2">
          {/* Embedded Video Player Card */}
          <section className="bg-slate-950 text-white rounded-xl border border-slate-800 shadow-sm overflow-hidden">
            <div className="relative w-full aspect-video bg-black">
              <iframe
                key={activeVideo.videoId}
                src={buildAbcSongEmbedUrl(activeVideo.videoId)}
                title={activeVideo.shortTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            <div className="p-4 sm:p-5 space-y-3 bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded bg-blue-600 text-white">
                      Video #{activeVideo.index}
                    </span>
                    <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-white/10 text-slate-200">
                      {activeVideo.topicTag}
                    </span>
                    {activeVideo.duration && (
                      <span className="text-xs font-mono text-slate-400">
                        {activeVideo.duration}
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
                    {activeVideo.shortTitle}
                  </h2>
                  <p className="text-xs text-slate-400 line-clamp-2">{activeVideo.originalTitle}</p>
                </div>

                {/* Mark Watched + Video Navigation */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    disabled={activeIndexInFullList <= 0}
                    aria-label="Previous playlist video"
                    className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[36px] text-xs font-medium rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    disabled={activeIndexInFullList >= ABC_SONGS_VIDEOS.length - 1}
                    aria-label="Next playlist video"
                    className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[36px] text-xs font-medium rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-40 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleWatched(activeVideo.videoId)}
                    aria-pressed={isWatched}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      isWatched
                        ? 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-700'
                        : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                    }`}
                  >
                    {isWatched ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isWatched ? 'Watched' : 'Mark Watched'}</span>
                  </button>
                </div>
              </div>

              {/* Action Bar: Dual Subtitles Cinema Handoff + YouTube Link */}
              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenInVideoCinema(activeVideo.videoId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg bg-orange-500 hover:bg-orange-600 text-white transition-colors cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open in Video Cinema (Dual Subtitles)</span>
                </button>

                <a
                  href={buildAbcSongWatchUrl(activeVideo.videoId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white"
                >
                  <span>Watch on YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          {/* Hindi Pronunciation & Practice Companion Card */}
          {matchingLetterEntry ? (
            <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                    Hindi Pronunciation Guide · Letter {matchingLetterEntry.letter}
                  </span>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h3 className="font-display text-2xl font-bold text-slate-900">
                      {matchingLetterEntry.displayPair}
                    </h3>
                    <span className="text-sm font-medium text-slate-600">
                      Letter Name: <strong className="text-slate-900">{matchingLetterEntry.nameGerman}</strong>{' '}
                      <span className="font-devanagari text-blue-700 font-semibold">
                        ({matchingLetterEntry.devanagariName})
                      </span>
                    </span>
                    <span className="text-xs font-mono text-slate-500">{matchingLetterEntry.ipa}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void handleSpeak(
                        `letter-name-${matchingLetterEntry.letter}`,
                        matchingLetterEntry.spokenLetterPrompt,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 cursor-pointer"
                  >
                    {playingAudioKey === `letter-name-${matchingLetterEntry.letter}` ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>Hear Letter</span>
                  </button>
                  <SpeakCheckButton
                    targetText={matchingLetterEntry.spokenLetterPrompt}
                    devanagari={matchingLetterEntry.devanagariName}
                    ipa={matchingLetterEntry.ipa}
                    variant="compact"
                  />
                </div>
              </div>

              {/* Speaking Sound Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Speaking Sound in Words (हिंदी)
                  </p>
                  <p className="font-devanagari text-lg font-bold text-blue-800 mt-0.5">
                    {matchingLetterEntry.speakingSoundHindi}{' '}
                    <span className="font-sans text-xs font-medium text-slate-600">
                      · {matchingLetterEntry.speakingSoundRoman}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Hindi Speaker Tip
                  </p>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                    {matchingLetterEntry.hindiTip}
                  </p>
                </div>
              </div>

              {/* Practice Words for this Letter */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Practice German Words Starting with {matchingLetterEntry.letter}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {matchingLetterEntry.examples.slice(0, 4).map((ex) => {
                    const spokenTarget = ex.article ? `${ex.article} ${ex.word}` : ex.word;
                    const audioKey = `ex-${matchingLetterEntry.letter}-${ex.word}`;
                    return (
                      <div
                        key={ex.word}
                        className="p-3 rounded-lg border border-slate-200 bg-white flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <button
                            type="button"
                            onClick={() => onLookupWordInDictionary(ex.word)}
                            className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 hover:text-blue-700 cursor-pointer text-left"
                          >
                            <span>{spokenTarget}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          </button>
                          <p className="font-devanagari text-xs font-semibold text-blue-700">
                            {ex.devanagari}
                          </p>
                          <p className="text-xs text-slate-600">
                            {ex.english} · <span className="font-devanagari">{ex.hindi}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleSpeak(audioKey, spokenTarget)}
                            aria-label={`Listen to ${spokenTarget}`}
                            className="p-1.5 rounded-md bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                          >
                            {playingAudioKey === audioKey ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <SpeakCheckButton
                            targetText={spokenTarget}
                            devanagari={ex.devanagari}
                            variant="icon"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : matchingTopicCompanion ? (
            <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-3.5">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                  Sing-Along Hindi Pronunciation Companion
                </span>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {matchingTopicCompanion.title}
                </h3>
                <p className="text-xs text-slate-600">{matchingTopicCompanion.tip}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchingTopicCompanion.words.map((item) => {
                  const audioKey = `topic-${item.german}`;
                  const lookupTarget = item.german.split(',')[0].replace(/^(der|die|das)\s+/i, '').trim();
                  return (
                    <div
                      key={item.german}
                      className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => onLookupWordInDictionary(lookupTarget)}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 hover:text-blue-700 cursor-pointer text-left"
                        >
                          <span>{item.german}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        </button>
                        <p className="font-devanagari text-xs font-semibold text-blue-700">
                          {item.devanagari}
                        </p>
                        <p className="text-xs text-slate-600">
                          {item.english} · <span className="font-devanagari">{item.hindi}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleSpeak(audioKey, item.german)}
                          aria-label={`Listen to ${item.german}`}
                          className="p-1.5 rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                        >
                          {playingAudioKey === audioKey ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <SpeakCheckButton
                          targetText={item.german}
                          devanagari={item.devanagari}
                          variant="icon"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
