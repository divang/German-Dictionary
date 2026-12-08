import test from 'node:test';
import assert from 'node:assert/strict';
import {
  conjugateGermanVerbPresent,
  filterNonDuplicateVerbRelatedForms,
  inflectEnglishThirdPerson,
  isVerbDictionaryEntry,
  lookupPresetInfinitive,
  normalizePresentConjugation,
  resolveVerbPresentConjugation,
} from './verbConjugation';

test('conjugateGermanVerbPresent handles regular verbs like naschen and highlights searched conjugated form', () => {
  const table = conjugateGermanVerbPresent('naschen', {
    searchedWord: 'Naschst',
    englishInfinitive: 'eat sweet things; have a nibble',
  });

  assert.equal(table.isVerb, true);
  assert.equal(table.infinitive, 'naschen');
  assert.equal(table.rows.length, 6);
  assert.deepEqual(
    table.rows.map((r) => r.conjugatedForm),
    ['nasche', 'naschst', 'nascht', 'naschen', 'nascht', 'naschen'],
  );
  assert.equal(table.rows[0].isCurrent, false);
  assert.equal(table.rows[1].isCurrent, true);
  assert.equal(table.rows[1].spokenGerman, 'du naschst');
  assert.equal(table.rows[2].spokenGerman, 'er nascht');
  assert.equal(table.rows[2].englishMeaning, 'he / she eats sweet things');
  assert.equal(table.rows[5].spokenGerman, 'Sie naschen');
  assert.equal(inflectEnglishThirdPerson('watch TV'), 'watches TV');
  assert.equal(inflectEnglishThirdPerson('study German'), 'studies German');
});

test('conjugateGermanVerbPresent applies German spelling rules (-t/-d buffer, sibilant du, -eln/-ern)', () => {
  const arbeiten = conjugateGermanVerbPresent('arbeiten');
  assert.deepEqual(
    arbeiten.rows.map((r) => r.conjugatedForm),
    ['arbeite', 'arbeitest', 'arbeitet', 'arbeiten', 'arbeitet', 'arbeiten'],
  );

  const heissen = conjugateGermanVerbPresent('heißen');
  assert.deepEqual(
    heissen.rows.map((r) => r.conjugatedForm),
    ['heiße', 'heißt', 'heißt', 'heißen', 'heißt', 'heißen'],
  );

  const sammeln = conjugateGermanVerbPresent('sammeln');
  assert.deepEqual(
    sammeln.rows.map((r) => r.conjugatedForm),
    ['sammle', 'sammelst', 'sammelt', 'sammeln', 'sammelt', 'sammeln'],
  );

  const wandern = conjugateGermanVerbPresent('wandern');
  assert.deepEqual(
    wandern.rows.map((r) => r.conjugatedForm),
    ['wandere', 'wanderst', 'wandert', 'wandern', 'wandert', 'wandern'],
  );
});

test('conjugateGermanVerbPresent handles irregular, modal, stem-changing, and separable verbs accurately', () => {
  const sein = conjugateGermanVerbPresent('sein', { searchedWord: 'bist' });
  assert.deepEqual(
    sein.rows.map((r) => r.conjugatedForm),
    ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'],
  );
  assert.equal(sein.rows[1].isCurrent, true);

  const sprechen = conjugateGermanVerbPresent('sprechen', { searchedWord: 'sprichst' });
  assert.deepEqual(
    sprechen.rows.map((r) => r.conjugatedForm),
    ['spreche', 'sprichst', 'spricht', 'sprechen', 'sprecht', 'sprechen'],
  );
  assert.equal(sprechen.rows[1].isIrregular, true);
  assert.equal(sprechen.rows[1].isCurrent, true);

  const koennen = conjugateGermanVerbPresent('können');
  assert.deepEqual(
    koennen.rows.map((r) => r.conjugatedForm),
    ['kann', 'kannst', 'kann', 'können', 'könnt', 'können'],
  );

  const aufstehen = conjugateGermanVerbPresent('aufstehen');
  assert.deepEqual(
    aufstehen.rows.map((r) => r.conjugatedForm),
    ['stehe … auf', 'stehst … auf', 'steht … auf', 'stehen … auf', 'steht … auf', 'stehen … auf'],
  );
  assert.equal(aufstehen.rows[0].spokenGerman, 'ich stehe auf');

  assert.equal(lookupPresetInfinitive('bin'), 'sein');
  assert.equal(lookupPresetInfinitive('fährst'), 'fahren');
  assert.equal(lookupPresetInfinitive('nimmst'), 'nehmen');
});

test('isVerbDictionaryEntry and resolveVerbPresentConjugation include verbs and exclude nouns/adjectives/adverbs', () => {
  assert.equal(
    isVerbDictionaryEntry({ word: 'Friseur', article: 'der', partOfSpeech: 'Masculine noun' }),
    false,
  );
  assert.equal(
    isVerbDictionaryEntry({ word: 'biologisch', article: '', partOfSpeech: 'Adjective / Adverb' }),
    false,
  );
  assert.equal(
    isVerbDictionaryEntry({ word: 'Mädchen', article: 'das', partOfSpeech: 'Neuter noun' }),
    false,
  );

  const verbEntry = {
    word: 'Naschst',
    article: '' as const,
    partOfSpeech: 'Verb',
    englishMeaning: 'to snack',
    matchedQuery: 'Inflected form of naschen',
  };
  assert.equal(isVerbDictionaryEntry(verbEntry), true);

  const resolved = resolveVerbPresentConjugation(verbEntry);
  assert.ok(resolved);
  assert.equal(resolved.infinitive, 'naschen');
  assert.equal(resolved.rows[1].conjugatedForm, 'naschst');
  assert.equal(resolved.rows[1].isCurrent, true);
});

test('normalizePresentConjugation validates AI payload and filterNonDuplicateVerbRelatedForms avoids duplication', () => {
  const normalized = normalizePresentConjugation(
    {
      isVerb: true,
      infinitive: 'naschen',
      verbTypeLabel: 'Regular Verb',
      stemNote: 'Drop -en and add standard endings.',
      rows: [
        { pronoun: 'ich', conjugatedForm: 'nasche', spokenGerman: 'ich nasche', endingCue: '-e', devanagari: 'इश्य ना-शे', englishMeaning: 'I snack', hindiMeaning: 'मैं चखता हूँ' },
        { pronoun: 'du', conjugatedForm: 'naschst', spokenGerman: 'du naschst', endingCue: '-st', devanagari: 'डू नाश्स्ट', englishMeaning: 'you snack', hindiMeaning: 'तुम चखते हो' },
        { pronoun: 'er / sie / es', conjugatedForm: 'nascht', spokenGerman: 'er nascht', endingCue: '-t', devanagari: 'एअ नाश्ट', englishMeaning: 'he/she snacks', hindiMeaning: 'वह चखता है' },
        { pronoun: 'wir', conjugatedForm: 'naschen', spokenGerman: 'wir naschen', endingCue: '-en', devanagari: 'वीअ ना-शन', englishMeaning: 'we snack', hindiMeaning: 'हम चखते हैं' },
        { pronoun: 'ihr', conjugatedForm: 'nascht', spokenGerman: 'ihr nascht', endingCue: '-t', devanagari: 'ईअ नाश्ट', englishMeaning: 'you all snack', hindiMeaning: 'तुम सब चखते हो' },
        { pronoun: 'sie / Sie', conjugatedForm: 'naschen', spokenGerman: 'Sie naschen', endingCue: '-en', devanagari: 'ज़ी ना-शन', englishMeaning: 'they / You snack', hindiMeaning: 'वे / आप चखते हैं' },
      ],
    },
    'Naschst',
  );

  assert.ok(normalized);
  assert.equal(normalized.source, 'ai');
  assert.equal(normalized.rows.length, 6);
  assert.equal(normalized.rows[1].isCurrent, true);
  assert.equal(normalized.rows[0].hindiMeaning, 'मैं चखता हूँ');

  const nonVerb = normalizePresentConjugation({ isVerb: false, infinitive: '', rows: [] }, 'Haus');
  assert.equal(nonVerb, undefined);

  const filtered = filterNonDuplicateVerbRelatedForms(
    [
      { label: 'ich' },
      { label: 'du (this form)' },
      { label: 'er/sie/es' },
      { label: 'wir' },
      { label: 'ihr' },
      { label: 'sie / Sie' },
      { label: 'Perfekt' },
      { label: 'Related noun' },
    ],
    true,
  );
  assert.deepEqual(
    filtered.map((f) => f.label),
    ['Perfekt', 'Related noun'],
  );
});
