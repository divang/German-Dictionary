import test from 'node:test';
import assert from 'node:assert/strict';
import {
  base64ToUint8Array,
  buildSilentWavBytes,
  buildSilentWavDataUrl,
  chooseGermanSpeechStrategy,
  estimateAudioTimeoutMs,
  estimateSpeechTimeoutMs,
  isAppleWebKitOrTouchDevice,
} from './audioPlaybackHelpers';

test('base64ToUint8Array decodes valid base64 payloads accurately', () => {
  const encoded = Buffer.from('RIFFtestWAVE').toString('base64');
  const bytes = base64ToUint8Array(encoded);
  assert.equal(Buffer.from(bytes).toString('utf8'), 'RIFFtestWAVE');
  assert.equal(base64ToUint8Array('   ').length, 0);
});

test('isAppleWebKitOrTouchDevice detects iPhone, iPad (including desktop-UA iPadOS), and macOS Safari', () => {
  assert.equal(
    isAppleWebKitOrTouchDevice(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
      5,
    ),
    true,
  );
  // Modern iPadOS reports Macintosh in UA with maxTouchPoints = 5
  assert.equal(
    isAppleWebKitOrTouchDevice(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
      5,
    ),
    true,
  );
  // MacBook Safari
  assert.equal(
    isAppleWebKitOrTouchDevice(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
      0,
    ),
    true,
  );
  // Android Chrome (non-Apple)
  assert.equal(
    isAppleWebKitOrTouchDevice(
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
      5,
    ),
    false,
  );
});

test('chooseGermanSpeechStrategy uses German voice when present, lang-only when voice list is empty, and refuses English-only lists', () => {
  const emptyChoice = chooseGermanSpeechStrategy([]);
  assert.equal(emptyChoice.mode, 'lang-only');
  assert.equal(emptyChoice.lang, 'de-DE');

  const germanChoice = chooseGermanSpeechStrategy([
    { name: 'Samantha', lang: 'en-US' },
    { name: 'Anna', lang: 'de-DE' },
  ]);
  assert.equal(germanChoice.mode, 'voice');
  assert.equal(germanChoice.voice?.name, 'Anna');
  assert.equal(germanChoice.lang, 'de-DE');

  const englishOnly = chooseGermanSpeechStrategy([
    { name: 'Samantha', lang: 'en-US' },
    { name: 'Google US English', lang: 'en-US' },
  ]);
  assert.equal(englishOnly.mode, 'none');
  assert.equal(englishOnly.voice, null);
});

test('buildSilentWavBytes and buildSilentWavDataUrl generate a valid RIFF/WAVE PCM header', () => {
  const bytes = buildSilentWavBytes();
  assert.equal(bytes.length, 844);
  assert.equal(Buffer.from(bytes.slice(0, 4)).toString('ascii'), 'RIFF');
  assert.equal(Buffer.from(bytes.slice(8, 12)).toString('ascii'), 'WAVE');
  assert.equal(Buffer.from(bytes.slice(36, 40)).toString('ascii'), 'data');

  const dataUrl = buildSilentWavDataUrl();
  assert.ok(dataUrl.startsWith('data:audio/wav;base64,'));
});

test('watchdog timeout estimators enforce bounded, sensible limits for short and long phrases', () => {
  const shortNormal = estimateSpeechTimeoutMs('Hallo', false);
  const shortSlow = estimateSpeechTimeoutMs('Hallo', true);
  assert.ok(shortNormal >= 5500 && shortNormal <= 10000);
  assert.ok(shortSlow >= shortNormal);

  const longSentence = estimateSpeechTimeoutMs('a'.repeat(500), true);
  assert.equal(longSentence, 28000);

  const knownDuration = estimateAudioTimeoutMs(2.5, 'Hallo', false);
  assert.equal(knownDuration, 5500);

  const knownSlowDuration = estimateAudioTimeoutMs(2.5, 'Hallo', true);
  assert.ok(knownSlowDuration > knownDuration);
});
