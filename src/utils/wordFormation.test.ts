import test from 'node:test';
import assert from 'node:assert/strict';
import {
  articleToGenderLabel,
  buildFormationFormula,
  formationTypeToLabel,
  generateGermanLemmaCandidates,
  normalizeWordFormation,
} from './wordFormation';

test('buildFormationFormula formats compound parts with meaning and gender cleanly', () => {
  const formula = buildFormationFormula([
    {
      german: 'Wasser',
      article: 'das',
      genderLabel: 'neuter',
      meaning: 'water',
      speakable: true,
    },
    {
      german: 'Flasche',
      article: 'die',
      genderLabel: 'feminine',
      meaning: 'bottle',
      speakable: true,
    },
  ]);

  assert.equal(formula, 'Wasser (water, neuter) + Flasche (bottle, feminine)');
  assert.equal(articleToGenderLabel('der'), 'masculine');
  assert.equal(articleToGenderLabel('die'), 'feminine');
  assert.equal(articleToGenderLabel('das'), 'neuter');
  assert.equal(articleToGenderLabel(''), '');
});

test('generateGermanLemmaCandidates resolves conjugated verbs, participles, umlauts, and adjective endings', () => {
  const naschst = generateGermanLemmaCandidates('Naschst').map((w) => w.toLowerCase());
  assert.ok(naschst.includes('naschen'), `Expected "naschen" in ${naschst.join(', ')}`);

  const faehrst = generateGermanLemmaCandidates('fährst').map((w) => w.toLowerCase());
  assert.ok(faehrst.includes('fahren'), `Expected "fahren" in ${faehrst.join(', ')}`);

  const genascht = generateGermanLemmaCandidates('genascht').map((w) => w.toLowerCase());
  assert.ok(genascht.includes('naschen'), `Expected "naschen" in ${genascht.join(', ')}`);

  const haeuser = generateGermanLemmaCandidates('Häuser').map((w) => w.toLowerCase());
  assert.ok(haeuser.includes('haus'), `Expected "haus" in ${haeuser.join(', ')}`);

  const bio = generateGermanLemmaCandidates('biologisches').map((w) => w.toLowerCase());
  assert.ok(bio.includes('biologisch'), `Expected "biologisch" in ${bio.join(', ')}`);
});

test('normalizeWordFormation strips der/die/das from german word parts and marks linking letters non-speakable', () => {
  const normalized = normalizeWordFormation(
    {
      isCompoundOrDerived: true,
      formationType: 'compound',
      explanation: 'Last noun Flasche gives the compound its feminine gender (die Wasserflasche).',
      parts: [
        {
          german: 'das Wasser',
          article: 'das',
          meaning: 'water',
          hindiMeaning: 'पानी',
          devanagari: 'वासर',
          speakable: true,
        },
        {
          german: '-s-',
          role: 'linking letter',
          meaning: 'connector',
          speakable: true,
        },
        {
          german: 'die Flasche',
          article: 'die',
          meaning: 'bottle',
          hindiMeaning: 'बोतल',
          devanagari: 'फ़्लाशे',
          speakable: true,
        },
      ],
    },
    'Wasserflasche',
  );

  assert.equal(normalized.isCompoundOrDerived, true);
  assert.equal(normalized.formationType, 'compound');
  assert.equal(normalized.formationLabel, 'Compound Word');
  assert.equal(normalized.parts.length, 3);
  assert.equal(normalized.parts[0].german, 'Wasser');
  assert.equal(normalized.parts[0].genderLabel, 'neuter');
  assert.equal(normalized.parts[0].speakable, true);
  assert.equal(normalized.parts[1].german, '-s-');
  assert.equal(normalized.parts[1].speakable, false);
  assert.equal(normalized.parts[2].german, 'Flasche');
  assert.equal(normalized.parts[2].genderLabel, 'feminine');
  assert.equal(normalized.parts[2].speakable, true);
});

test('normalizeWordFormation preserves verb conjugation baseForm, stem lookupWord, steps, grammarRule, and relatedForms', () => {
  const normalized = normalizeWordFormation(
    {
      isCompoundOrDerived: true,
      formationType: 'verb-conjugation',
      formationLabel: 'Verb Conjugation (du · Present)',
      baseForm: {
        german: 'naschen',
        article: '',
        partOfSpeech: 'Regular Verb (Infinitive)',
        meaning: 'to snack on sweets, nibble',
        hindiMeaning: 'मीठा चखना',
        devanagari: 'ना-शन',
      },
      formulaText: 'naschen → nasch- (stem) + -st (du present ending) = naschst',
      explanation: 'Naschst is the 2nd person singular (du) present tense of naschen.',
      grammarRule: 'For regular German verbs with du, remove -en and add -st.',
      parts: [
        {
          german: 'nasch-',
          lookupWord: 'naschen',
          role: 'verb stem',
          meaning: 'snack / nibble',
          hindiMeaning: 'मीठा खाना',
          devanagari: 'नाश',
          speakable: true,
        },
        {
          german: '-st',
          lookupWord: '',
          role: 'verb ending',
          meaning: '2nd person singular (du) present tense ending',
          hindiMeaning: 'तुम (du) वर्तमान प्रत्यय',
          devanagari: 'स्ट',
          speakable: true,
        },
      ],
      steps: [
        { stepNumber: 1, title: 'Start with infinitive', detail: 'Take naschen.', result: 'naschen' },
        { stepNumber: 2, title: 'Drop -en', detail: 'Extract stem nasch-.', result: 'nasch-' },
        { stepNumber: 3, title: 'Add -st for du', detail: 'Attach -st.', result: 'du naschst' },
      ],
      relatedForms: [
        { label: 'ich', german: 'ich nasche', devanagari: 'इश ना-शे', meaning: 'I snack', isCurrent: false },
        { label: 'du', german: 'du naschst', devanagari: 'डू नाश्स्ट', meaning: 'you snack', isCurrent: false },
      ],
    },
    'Naschst',
  );

  assert.equal(normalized.formationType, 'verb-conjugation');
  assert.equal(formationTypeToLabel('verb-conjugation'), 'Verb Conjugation');
  assert.equal(normalized.baseForm?.german, 'naschen');
  assert.equal(normalized.parts[0].german, 'nasch-');
  assert.equal(normalized.parts[0].lookupWord, 'naschen');
  assert.equal(normalized.parts[0].speakable, true);
  assert.equal(normalized.parts[1].german, '-st');
  assert.equal(normalized.parts[1].speakable, false);
  assert.equal(normalized.steps?.length, 3);
  assert.equal(normalized.grammarRule, 'For regular German verbs with du, remove -en and add -st.');
  assert.equal(normalized.relatedForms?.length, 2);
  assert.equal(normalized.relatedForms?.[1].isCurrent, true);
});
