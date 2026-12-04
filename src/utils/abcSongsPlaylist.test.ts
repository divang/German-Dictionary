import test from 'node:test';
import assert from 'node:assert/strict';
import { ABC_SONGS_PLAYLIST_ID, ABC_SONGS_VIDEOS } from '../data/abcSongsPlaylist';
import {
  buildAbcSongEmbedUrl,
  buildAbcSongWatchUrl,
  filterAbcSongs,
  findFirstVideoForLetter,
  getAbcSongsCategoryCounts,
  toggleWatchedVideoId,
} from './abcSongsPlaylist';

test('ABC_SONGS_VIDEOS contains all 89 playlist videos with unique valid 11-char IDs', () => {
  assert.equal(ABC_SONGS_VIDEOS.length, 89);
  const ids = new Set<string>();
  for (const video of ABC_SONGS_VIDEOS) {
    assert.match(video.videoId, /^[a-zA-Z0-9_-]{11}$/);
    ids.add(video.videoId);
  }
  assert.equal(ids.size, 89);
});

test('getAbcSongsCategoryCounts sums accurately to 89', () => {
  const counts = getAbcSongsCategoryCounts(ABC_SONGS_VIDEOS);
  assert.equal(counts.all, 89);
  assert.equal(counts.alphabet + counts.umlauts + counts.quiz + counts.songs, 89);
  assert.equal(counts.umlauts, 4);
  assert.equal(counts.quiz, 12);
});

test('filterAbcSongs filters by category and search query accurately', () => {
  const umlauts = filterAbcSongs(ABC_SONGS_VIDEOS, 'umlauts', '');
  assert.equal(umlauts.length, 4);
  assert.ok(umlauts.some((v) => v.focusLetter === 'Ä'));
  assert.ok(umlauts.some((v) => v.focusLetter === 'Ö'));
  assert.ok(umlauts.some((v) => v.focusLetter === 'Ü'));

  const weekdays = filterAbcSongs(ABC_SONGS_VIDEOS, 'all', 'Wochentage');
  assert.equal(weekdays.length, 1);
  assert.equal(weekdays[0].videoId, 'tG1O4gv7bAA');
});

test('findFirstVideoForLetter prefers the primary letter song over quiz videos', () => {
  const letterA = findFirstVideoForLetter(ABC_SONGS_VIDEOS, 'A');
  assert.ok(letterA);
  assert.equal(letterA.videoId, '3n17fups1Aw');
  assert.equal(letterA.category, 'alphabet');

  const umlautU = findFirstVideoForLetter(ABC_SONGS_VIDEOS, 'Ü');
  assert.ok(umlautU);
  assert.equal(umlautU.videoId, 'ng1vWjTyAlc');
});

test('embed and watch URL builders preserve playlist ID and toggleWatchedVideoId toggles cleanly', () => {
  assert.ok(buildAbcSongEmbedUrl('Ou9sWmjsAyk').includes(`list=${ABC_SONGS_PLAYLIST_ID}`));
  assert.ok(buildAbcSongWatchUrl('Ou9sWmjsAyk').includes(`list=${ABC_SONGS_PLAYLIST_ID}`));

  const added = toggleWatchedVideoId([], 'Ou9sWmjsAyk');
  assert.deepEqual(added, ['Ou9sWmjsAyk']);
  const removed = toggleWatchedVideoId(added, 'Ou9sWmjsAyk');
  assert.deepEqual(removed, []);
});
