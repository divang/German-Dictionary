import type {
  GermanIpaSoundItem,
  IpaSeriesVideo,
  IpaSoundGroup,
  IpaVideoCategory,
} from '../data/ipaSeriesData';

export function buildIpaEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?rel=0&modestbranding=1&playsinline=1`;
}

export function buildIpaWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
}

export function buildIpaThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/mqdefault.jpg`;
}

export function getIpaCategoryCounts(
  videos: readonly IpaSeriesVideo[],
): Record<IpaVideoCategory | 'all', number> {
  const counts: Record<IpaVideoCategory | 'all', number> = {
    all: videos.length,
    vowels: 0,
    consonants: 0,
    'ipa-theory': 0,
    'spelling-rules': 0,
  };
  for (const video of videos) {
    counts[video.category] += 1;
  }
  return counts;
}

function stripDiacritics(input: string): string {
  return input.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function filterIpaVideos(
  videos: readonly IpaSeriesVideo[],
  category: IpaVideoCategory | 'all',
  query: string,
): IpaSeriesVideo[] {
  const q = query.trim().toLowerCase();
  const qFolded = stripDiacritics(query.trim());
  return videos.filter((video) => {
    if (category !== 'all' && video.category !== category) return false;
    if (!q) return true;
    const rawHaystack = [
      video.title,
      video.channel,
      video.focusSummary,
      ...video.targetSymbols,
      ...video.practiceDrills.map((d) => `${d.german} ${d.english} ${d.ipa}`),
    ].join(' ');
    return rawHaystack.toLowerCase().includes(q) || stripDiacritics(rawHaystack).includes(qFolded);
  });
}

export function filterIpaSounds(
  sounds: readonly GermanIpaSoundItem[],
  group: IpaSoundGroup | 'all',
  query: string,
): GermanIpaSoundItem[] {
  const q = query.trim().toLowerCase();
  const qFolded = stripDiacritics(query.trim());
  return sounds.filter((item) => {
    if (group !== 'all' && item.group !== group) return false;
    if (!q) return true;
    const rawHaystack = [
      item.symbol,
      item.name,
      item.spellings,
      item.hindiAnchor,
      item.exampleGerman,
      item.exampleEnglish,
    ].join(' ');
    return rawHaystack.toLowerCase().includes(q) || stripDiacritics(rawHaystack).includes(qFolded);
  });
}

export function toggleWatchedIpaVideoId(watchedIds: readonly string[], videoId: string): string[] {
  if (watchedIds.includes(videoId)) {
    return watchedIds.filter((id) => id !== videoId);
  }
  return [...watchedIds, videoId];
}
