import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractYoutubeVideoId,
  findActiveCueIndex,
  formatTimestamp,
  normalizeCinemaCues,
  parseRawTranscript,
  tokenizeGermanSubtitle,
} from './youtubeCinema';

test('extractYoutubeVideoId accepts valid YouTube URLs/IDs and rejects untrusted hosts', () => {
  assert.equal(extractYoutubeVideoId('https://www.youtube.com/watch?v=RuGmc662HDg'), 'RuGmc662HDg');
  assert.equal(extractYoutubeVideoId('https://youtu.be/RuGmc662HDg?t=42'), 'RuGmc662HDg');
  assert.equal(extractYoutubeVideoId('https://www.youtube.com/shorts/4-eDoThe6qo'), '4-eDoThe6qo');
  assert.equal(extractYoutubeVideoId('https://m.youtube.com/watch?v=4-eDoThe6qo&list=PL123'), '4-eDoThe6qo');
  assert.equal(extractYoutubeVideoId('RuGmc662HDg'), 'RuGmc662HDg');

  // Security: reject SSRF / non-YouTube URLs / javascript schemes
  assert.equal(extractYoutubeVideoId('http://127.0.0.1:3000/watch?v=RuGmc662HDg'), null);
  assert.equal(extractYoutubeVideoId('https://evil.example.com/watch?v=RuGmc662HDg'), null);
  assert.equal(extractYoutubeVideoId('javascript:alert(1)'), null);
  assert.equal(extractYoutubeVideoId('http://169.254.169.254/latest/meta-data'), null);
  assert.equal(extractYoutubeVideoId('not-a-valid-id'), null);
});

test('tokenizeGermanSubtitle splits German words with umlauts and ß cleanly while preserving punctuation', () => {
  const tokens = tokenizeGermanSubtitle('Das ist so süß.');
  const words = tokens.filter((t) => t.isWord);
  assert.deepEqual(
    words.map((w) => w.cleanWord),
    ['Das', 'ist', 'so', 'süß'],
  );
  assert.equal(words[1].tone, 'verb');
  assert.equal(words[2].tone, 'modifier');
  assert.equal(words[3].tone, 'modifier');
  assert.equal(tokens.map((t) => t.text).join(''), 'Das ist so süß.');

  const idiomTokens = tokenizeGermanSubtitle('Reiß dich zusammen, du kannst es.');
  assert.equal(idiomTokens.map((t) => t.text).join(''), 'Reiß dich zusammen, du kannst es.');
  const idiomWords = idiomTokens.filter((t) => t.isWord).map((t) => t.cleanWord);
  assert.deepEqual(idiomWords, ['Reiß', 'dich', 'zusammen', 'du', 'kannst', 'es']);
});

test('findActiveCueIndex tracks active cue across timestamps and short silence gaps', () => {
  const cues = normalizeCinemaCues([
    { startSec: 0, endSec: 5, german: 'Hallo!', english: 'Hello!', devanagari: 'हा-लो!' },
    { startSec: 6, endSec: 12, german: 'Wie geht es dir?', english: 'How are you?', devanagari: 'वी गेट एस डीअ?' },
    { startSec: 12, endSec: 18, german: 'Mir geht es gut.', english: 'I am good.', devanagari: 'मीअ गेट एस गूट।' },
  ]);

  assert.equal(findActiveCueIndex(cues, 2.5), 0);
  assert.equal(findActiveCueIndex(cues, 5.5), 0); // within 2.5s hold gap
  assert.equal(findActiveCueIndex(cues, 8), 1);
  assert.equal(findActiveCueIndex(cues, 14), 2);
  assert.equal(formatTimestamp(125), '2:05');
  assert.equal(formatTimestamp(3665), '1:01:05');
});

test('parseRawTranscript parses YouTube Show Transcript, SRT, and plain text', () => {
  const ytCopy = `0:00\nGuten Tag!\n0:04\nWie heißen Sie?\n0:09\nIch heiße Anna.`;
  const parsedYt = parseRawTranscript(ytCopy);
  assert.equal(parsedYt.length, 3);
  assert.equal(parsedYt[0].startSec, 0);
  assert.equal(parsedYt[0].endSec, 4);
  assert.equal(parsedYt[1].german, 'Wie heißen Sie?');
  assert.equal(parsedYt[2].startSec, 9);

  const srt = `1\n00:00:01,500 --> 00:00:04,000\nDas ist so süß.\n\n2\n00:00:05,000 --> 00:00:08,500\nMein erstes Mal.`;
  const parsedSrt = parseRawTranscript(srt);
  assert.equal(parsedSrt.length, 2);
  assert.equal(parsedSrt[0].startSec, 1.5);
  assert.equal(parsedSrt[0].endSec, 4);
  assert.equal(parsedSrt[1].german, 'Mein erstes Mal.');
});
