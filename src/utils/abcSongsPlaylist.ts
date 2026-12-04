import {
  ABC_SONGS_PLAYLIST_ID,
  type AbcSongCategory,
  type AbcSongVideo,
} from '../data/abcSongsPlaylist';

export function buildAbcSongEmbedUrl(videoId: string): string {
  const safeId = encodeURIComponent(videoId.trim());
  return `https://www.youtube.com/embed/${safeId}?list=${ABC_SONGS_PLAYLIST_ID}&rel=0&modestbranding=1&playsinline=1`;
}

export function buildAbcSongWatchUrl(videoId: string): string {
  const safeId = encodeURIComponent(videoId.trim());
  return `https://www.youtube.com/watch?v=${safeId}&list=${ABC_SONGS_PLAYLIST_ID}`;
}

export function buildAbcSongThumbnailUrl(videoId: string): string {
  const safeId = encodeURIComponent(videoId.trim());
  return `https://i.ytimg.com/vi/${safeId}/mqdefault.jpg`;
}

export function filterAbcSongs(
  videos: AbcSongVideo[],
  category: AbcSongCategory | 'all',
  query: string,
): AbcSongVideo[] {
  const trimmed = query.trim().toLowerCase();
  return videos.filter((video) => {
    if (category !== 'all' && video.category !== category) {
      return false;
    }
    if (!trimmed) return true;
    const haystack = [
      String(video.index),
      video.shortTitle,
      video.originalTitle,
      video.topicTag,
      video.focusLetter ?? '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(trimmed);
  });
}

export function getAbcSongsCategoryCounts(
  videos: AbcSongVideo[],
): Record<AbcSongCategory | 'all', number> {
  const counts: Record<AbcSongCategory | 'all', number> = {
    all: videos.length,
    alphabet: 0,
    umlauts: 0,
    quiz: 0,
    songs: 0,
  };
  for (const video of videos) {
    counts[video.category] += 1;
  }
  return counts;
}

export function findFirstVideoForLetter(
  videos: AbcSongVideo[],
  letter: string,
): AbcSongVideo | null {
  const upper = letter.trim().toUpperCase();
  if (!upper) return null;
  // Prefer the main alphabet/umlaut song first over quiz editions
  const primary = videos.find(
    (v) => v.focusLetter?.toUpperCase() === upper && v.category !== 'quiz',
  );
  if (primary) return primary;
  return videos.find((v) => v.focusLetter?.toUpperCase() === upper) ?? null;
}

export function toggleWatchedVideoId(watchedIds: string[], videoId: string): string[] {
  if (watchedIds.includes(videoId)) {
    return watchedIds.filter((id) => id !== videoId);
  }
  return [...watchedIds, videoId];
}
