import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NOUN_CASE_ARTICLE_TABLE,
  NOUN_GENDER_RULES,
  NOUN_PRACTICE_WORDS,
  PRONOUN_CASE_MATRIX,
  VERB_CASE_COMPARISON_ROWS,
  VERB_INFINITIVE_PATTERN_ROWS,
  cleanGrammarSpokenText,
  filterVerbCaseRows,
  findPronounMatrixRow,
  getCaseCounts,
} from './grammarData';

test('PRONOUN_CASE_MATRIX covers all 9 German personal pronouns across Nominative, Accusative, and Dative', () => {
  assert.equal(PRONOUN_CASE_MATRIX.length, 9);
  const nomForms = PRONOUN_CASE_MATRIX.map((r) => r.nominative.form);
  assert.deepEqual(nomForms, ['ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'sie (pl.)', 'Sie']);

  for (const row of PRONOUN_CASE_MATRIX) {
    assert.ok(row.nominative.devanagari.length > 0, `Missing nominative Hindi sound for ${row.id}`);
    assert.ok(row.accusative.devanagari.length > 0, `Missing accusative Hindi sound for ${row.id}`);
    assert.ok(row.dative.devanagari.length > 0, `Missing dative Hindi sound for ${row.id}`);
    assert.ok(row.nominative.exampleGerman.length > 0);
    assert.ok(row.accusative.exampleGerman.length > 0);
    assert.ok(row.dative.exampleGerman.length > 0);
  }

  // Verify classic pronoun shifts
  const ichRow = findPronounMatrixRow(PRONOUN_CASE_MATRIX, 'ich');
  assert.equal(ichRow.accusative.form, 'mich');
  assert.equal(ichRow.dative.form, 'mir');

  const erRow = findPronounMatrixRow(PRONOUN_CASE_MATRIX, 'er');
  assert.equal(erRow.accusative.form, 'ihn');
  assert.equal(erRow.dative.form, 'ihm');

  const sieSheRow = findPronounMatrixRow(PRONOUN_CASE_MATRIX, 'sie-she');
  assert.equal(sieSheRow.accusative.form, 'sie');
  assert.equal(sieSheRow.dative.form, 'ihr');
});

test('NOUN_CASE_ARTICLE_TABLE covers Masculine, Feminine, Neuter, and Plural across all 3 cases', () => {
  assert.equal(NOUN_CASE_ARTICLE_TABLE.length, 4);
  assert.equal(NOUN_GENDER_RULES.length, 4);
  assert.ok(NOUN_PRACTICE_WORDS.length >= 6);

  const masc = NOUN_CASE_ARTICLE_TABLE.find((r) => r.id === 'masculine');
  assert.ok(masc);
  assert.equal(masc.nominativeDef, 'der');
  assert.equal(masc.accusativeDef, 'den');
  assert.equal(masc.dativeDef, 'dem');
  assert.equal(masc.accusativeChanged, true);

  const fem = NOUN_CASE_ARTICLE_TABLE.find((r) => r.id === 'feminine');
  assert.ok(fem);
  assert.equal(fem.accusativeDef, 'die');
  assert.equal(fem.accusativeChanged, false);
  assert.equal(fem.dativeDef, 'der');
  assert.equal(fem.dativeChanged, true);
});

test('VERB_CASE_COMPARISON_ROWS covers Nominative, Accusative, Dative, and Dative+Accusative verbs', () => {
  assert.equal(VERB_INFINITIVE_PATTERN_ROWS.length, 6);
  const counts = getCaseCounts(VERB_CASE_COMPARISON_ROWS);
  assert.ok(counts.nominative >= 3);
  assert.ok(counts.accusative >= 5);
  assert.ok(counts.dative >= 5);
  assert.ok(counts['dative-accusative'] >= 2);
  assert.equal(
    counts.all,
    counts.nominative + counts.accusative + counts.dative + counts['dative-accusative'],
  );

  for (const row of VERB_CASE_COMPARISON_ROWS) {
    assert.ok(row.infinitive.length > 0);
    assert.ok(row.infinitiveDevanagari.length > 0);
    assert.ok(row.exampleGerman.length > 0);
    assert.ok(row.exampleDevanagari.length > 0);
    assert.ok(
      row.exampleGerman.toLowerCase().includes(row.highlightedToken.toLowerCase()),
      `Expected "${row.exampleGerman}" to include highlighted token "${row.highlightedToken}"`,
    );
  }
});

test('filterVerbCaseRows filters by case type and search query', () => {
  const dativeOnly = filterVerbCaseRows(VERB_CASE_COMPARISON_ROWS, 'dative', '');
  assert.ok(dativeOnly.length >= 5);
  assert.ok(dativeOnly.every((r) => r.caseType === 'dative'));

  const searchHelfen = filterVerbCaseRows(VERB_CASE_COMPARISON_ROWS, 'all', 'helfen');
  assert.equal(searchHelfen.length, 1);
  assert.equal(searchHelfen[0].infinitive, 'helfen');

  const searchPronoun = filterVerbCaseRows(VERB_CASE_COMPARISON_ROWS, 'accusative', 'dich');
  assert.ok(searchPronoun.length >= 1);
  assert.ok(searchPronoun.some((r) => r.infinitive === 'sehen'));

  const noMatch = filterVerbCaseRows(VERB_CASE_COMPARISON_ROWS, 'nominative', 'helfen');
  assert.equal(noMatch.length, 0);
});

test('cleanGrammarSpokenText strips parenthetical tags and normalizes slashes', () => {
  assert.equal(cleanGrammarSpokenText('sie (pl.)'), 'sie');
  assert.equal(cleanGrammarSpokenText('den (+n)'), 'den');
  assert.equal(cleanGrammarSpokenText('mein / meine'), 'mein, meine');
});
