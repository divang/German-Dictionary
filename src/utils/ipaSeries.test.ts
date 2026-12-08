import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GERMAN_IPA_SOUND_BOARD,
  IPA_SERIES_VIDEOS,
  MINIMAL_PAIR_DRILLS,
} from '../data/ipaSeriesData';
import {
  buildIpaEmbedUrl,
  buildIpaWatchUrl,
  filterIpaSounds,
  filterIpaVideos,
  getIpaCategoryCounts,
  toggleWatchedIpaVideoId,
} from './ipaSeries';

test('IPA_SERIES_VIDEOS starts with the 3 requested YouTube videos and has unique valid 11-char IDs', () => {
  assert.equal(IPA_SERIES_VIDEOS.length, 9);
  assert.equal(IPA_SERIES_VIDEOS[0].videoId, 'Oq3uRvwgbr0');
  assert.equal(IPA_SERIES_VIDEOS[1].videoId, 'mzrLZi6fipA');
  assert.equal(IPA_SERIES_VIDEOS[2].videoId, 'tpR5GdKXpGc');

  const ids = new Set<string>();
  for (const video of IPA_SERIES_VIDEOS) {
    assert.match(video.videoId, /^[A-Za-z0-9_-]{11}$/);
    assert.ok(!ids.has(video.videoId), `Duplicate videoId: ${video.videoId}`);
    ids.add(video.videoId);
    assert.ok(video.practiceDrills.length >= 4, `Expected >=4 practice drills for ${video.videoId}`);
    assert.ok(video.keyTakeaways.length >= 3, `Expected >=3 takeaways for ${video.videoId}`);
  }
});

test('getIpaCategoryCounts sums accurately to total lesson count', () => {
  const counts = getIpaCategoryCounts(IPA_SERIES_VIDEOS);
  assert.equal(counts.all, 9);
  assert.equal(
    counts.vowels + counts.consonants + counts['ipa-theory'] + counts['spelling-rules'],
    counts.all,
  );
  assert.equal(counts.vowels, 2);
  assert.equal(counts.consonants, 4);
  assert.equal(counts['ipa-theory'], 2);
  assert.equal(counts['spelling-rules'], 1);
});

test('filterIpaVideos filters by category, channel, and IPA symbol query', () => {
  const consonantVids = filterIpaVideos(IPA_SERIES_VIDEOS, 'consonants', '');
  assert.equal(consonantVids.length, 4);
  assert.ok(consonantVids.some((v) => v.videoId === 'mzrLZi6fipA'));

  const bySymbol = filterIpaVideos(IPA_SERIES_VIDEOS, 'all', '/ç/');
  assert.ok(bySymbol.length >= 2);

  const byChannel = filterIpaVideos(IPA_SERIES_VIDEOS, 'all', 'polyMATHY');
  assert.equal(byChannel.length, 2);
  assert.ok(byChannel.some((v) => v.videoId === 'tpR5GdKXpGc'));
});

test('filterIpaSounds and minimal pair drills cover vowels, umlauts, and consonants', () => {
  assert.equal(GERMAN_IPA_SOUND_BOARD.length, 24);
  assert.equal(MINIMAL_PAIR_DRILLS.length, 8);

  const umlauts = filterIpaSounds(GERMAN_IPA_SOUND_BOARD, 'umlauts-diphthongs', '');
  assert.equal(umlauts.length, 7);

  const ich = filterIpaSounds(GERMAN_IPA_SOUND_BOARD, 'all', 'ich-laut');
  assert.equal(ich.length, 1);
  assert.equal(ich[0].symbol, '/ç/');
});

test('URL builders and toggleWatchedIpaVideoId work deterministically', () => {
  assert.ok(buildIpaEmbedUrl('Oq3uRvwgbr0').includes('/embed/Oq3uRvwgbr0'));
  assert.equal(buildIpaWatchUrl('mzrLZi6fipA'), 'https://www.youtube.com/watch?v=mzrLZi6fipA');

  const added = toggleWatchedIpaVideoId([], 'Oq3uRvwgbr0');
  assert.deepEqual(added, ['Oq3uRvwgbr0']);
  const removed = toggleWatchedIpaVideoId(added, 'Oq3uRvwgbr0');
  assert.deepEqual(removed, []);
});
