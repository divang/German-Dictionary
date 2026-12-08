import type {
  DictionaryEntry,
  PronounKey,
  VerbConjugationRow,
  VerbPresentConjugation,
  WordFormation,
} from '../types/dictionary';
import { transliterateGermanToDevanagari } from './germanPhonetics';

export interface PronounSlotMeta {
  key: PronounKey;
  pronoun: string;
  spokenSubject: string;
  devanagari: string;
  english: string;
  hindi: string;
  defaultEnding: string;
}

export const GERMAN_PRONOUN_SLOTS: readonly PronounSlotMeta[] = [
  {
    key: 'ich',
    pronoun: 'ich',
    spokenSubject: 'ich',
    devanagari: 'इश्य',
    english: 'I',
    hindi: 'मैं',
    defaultEnding: '-e',
  },
  {
    key: 'du',
    pronoun: 'du',
    spokenSubject: 'du',
    devanagari: 'डू',
    english: 'you (informal)',
    hindi: 'तुम',
    defaultEnding: '-st',
  },
  {
    key: 'er-sie-es',
    pronoun: 'er / sie / es',
    spokenSubject: 'er',
    devanagari: 'एअ / ज़ी / एस',
    english: 'he / she / it',
    hindi: 'वह',
    defaultEnding: '-t',
  },
  {
    key: 'wir',
    pronoun: 'wir',
    spokenSubject: 'wir',
    devanagari: 'वीअ',
    english: 'we',
    hindi: 'हम',
    defaultEnding: '-en',
  },
  {
    key: 'ihr',
    pronoun: 'ihr',
    spokenSubject: 'ihr',
    devanagari: 'ईअ',
    english: 'you all',
    hindi: 'तुम सब',
    defaultEnding: '-t',
  },
  {
    key: 'sie-Sie',
    pronoun: 'sie / Sie',
    spokenSubject: 'Sie',
    devanagari: 'ज़ी',
    english: 'they / You (formal)',
    hindi: 'वे / आप',
    defaultEnding: '-en',
  },
] as const;

interface PresetVerbSpec {
  verbTypeLabel: string;
  stemNote?: string;
  forms: Record<PronounKey, string>;
  endings?: Partial<Record<PronounKey, string>>;
  irregularKeys?: PronounKey[];
  englishMeanings?: Record<PronounKey, string>;
  hindiMeanings?: Record<PronounKey, string>;
}

function buildHindiPresentHabitual(stem: string): Record<PronounKey, string> {
  return {
    ich: `मैं ${stem}ता हूँ`,
    du: `तुम ${stem}ते हो`,
    'er-sie-es': `वह ${stem}ता है`,
    wir: `हम ${stem}ते हैं`,
    ihr: `तुम सब ${stem}ते हो`,
    'sie-Sie': `वे / आप ${stem}ते हैं`,
  };
}

/**
 * High-frequency irregular, auxiliary, modal, stem-changing, and separable German verbs
 * so instant deterministic present-tense conjugation is 100% accurate even before AI enrichment.
 */
const PRESET_GERMAN_VERBS: Record<string, PresetVerbSpec> = {
  sein: {
    verbTypeLabel: 'Irregular Auxiliary Verb',
    stemNote: 'Completely irregular in present tense — memorize all 6 forms.',
    forms: {
      ich: 'bin',
      du: 'bist',
      'er-sie-es': 'ist',
      wir: 'sind',
      ihr: 'seid',
      'sie-Sie': 'sind',
    },
    endings: {
      ich: 'irregular',
      du: 'irregular',
      'er-sie-es': 'irregular',
      wir: 'irregular',
      ihr: 'irregular',
      'sie-Sie': 'irregular',
    },
    irregularKeys: ['ich', 'du', 'er-sie-es', 'wir', 'ihr', 'sie-Sie'],
    englishMeanings: {
      ich: 'I am',
      du: 'you are',
      'er-sie-es': 'he / she / it is',
      wir: 'we are',
      ihr: 'you all are',
      'sie-Sie': 'they / You are',
    },
    hindiMeanings: {
      ich: 'मैं हूँ',
      du: 'तुम हो',
      'er-sie-es': 'वह है',
      wir: 'हम हैं',
      ihr: 'तुम सब हो',
      'sie-Sie': 'वे / आप हैं',
    },
  },
  haben: {
    verbTypeLabel: 'Irregular Auxiliary Verb',
    stemNote: 'Drops the "b" in du (hast) and er/sie/es (hat).',
    forms: {
      ich: 'habe',
      du: 'hast',
      'er-sie-es': 'hat',
      wir: 'haben',
      ihr: 'habt',
      'sie-Sie': 'haben',
    },
    endings: { du: 'drop b + -st', 'er-sie-es': 'drop b + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I have',
      du: 'you have',
      'er-sie-es': 'he / she / it has',
      wir: 'we have',
      ihr: 'you all have',
      'sie-Sie': 'they / You have',
    },
    hindiMeanings: {
      ich: 'मेरे पास है',
      du: 'तुम्हारे पास है',
      'er-sie-es': 'उसके पास है',
      wir: 'हमारे पास है',
      ihr: 'तुम सबके पास है',
      'sie-Sie': 'उनके / आपके पास है',
    },
  },
  werden: {
    verbTypeLabel: 'Irregular Auxiliary Verb',
    stemNote: 'Stem vowel changes e → i in du (wirst) and er/sie/es (wird).',
    forms: {
      ich: 'werde',
      du: 'wirst',
      'er-sie-es': 'wird',
      wir: 'werden',
      ihr: 'werdet',
      'sie-Sie': 'werden',
    },
    endings: { du: 'e → i (wirst)', 'er-sie-es': 'e → i (wird)', ihr: '-et' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I become',
      du: 'you become',
      'er-sie-es': 'he / she becomes',
      wir: 'we become',
      ihr: 'you all become',
      'sie-Sie': 'they / You become',
    },
    hindiMeanings: buildHindiPresentHabitual('बन'),
  },
  können: {
    verbTypeLabel: 'Modal Verb',
    stemNote: 'Modal pattern: ich and er/sie/es share the same form with NO ending (kann).',
    forms: {
      ich: 'kann',
      du: 'kannst',
      'er-sie-es': 'kann',
      wir: 'können',
      ihr: 'könnt',
      'sie-Sie': 'können',
    },
    endings: { ich: 'ö → a (no -e)', du: 'ö → a + -st', 'er-sie-es': 'ö → a (no -t)' },
    irregularKeys: ['ich', 'du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I can',
      du: 'you can',
      'er-sie-es': 'he / she can',
      wir: 'we can',
      ihr: 'you all can',
      'sie-Sie': 'they / You can',
    },
    hindiMeanings: buildHindiPresentHabitual('सक'),
  },
  müssen: {
    verbTypeLabel: 'Modal Verb',
    stemNote: 'Modal pattern: ich and er/sie/es drop the umlaut and take no ending (muss).',
    forms: {
      ich: 'muss',
      du: 'musst',
      'er-sie-es': 'muss',
      wir: 'müssen',
      ihr: 'müsst',
      'sie-Sie': 'müssen',
    },
    endings: { ich: 'ü → u (no -e)', du: 'ü → u + -t', 'er-sie-es': 'ü → u (no -t)' },
    irregularKeys: ['ich', 'du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I must',
      du: 'you must',
      'er-sie-es': 'he / she must',
      wir: 'we must',
      ihr: 'you all must',
      'sie-Sie': 'they / You must',
    },
  },
  dürfen: {
    verbTypeLabel: 'Modal Verb',
    stemNote: 'Modal pattern: ü → a in singular (darf, darfst, darf).',
    forms: {
      ich: 'darf',
      du: 'darfst',
      'er-sie-es': 'darf',
      wir: 'dürfen',
      ihr: 'dürft',
      'sie-Sie': 'dürfen',
    },
    endings: { ich: 'ü → a (no -e)', du: 'ü → a + -st', 'er-sie-es': 'ü → a (no -t)' },
    irregularKeys: ['ich', 'du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I may',
      du: 'you may',
      'er-sie-es': 'he / she may',
      wir: 'we may',
      ihr: 'you all may',
      'sie-Sie': 'they / You may',
    },
  },
  sollen: {
    verbTypeLabel: 'Modal Verb',
    stemNote: 'Modal pattern: ich and er/sie/es take no ending (soll).',
    forms: {
      ich: 'soll',
      du: 'sollst',
      'er-sie-es': 'soll',
      wir: 'sollen',
      ihr: 'sollt',
      'sie-Sie': 'sollen',
    },
    endings: { ich: 'no -e', 'er-sie-es': 'no -t' },
    irregularKeys: ['ich', 'er-sie-es'],
    englishMeanings: {
      ich: 'I should',
      du: 'you should',
      'er-sie-es': 'he / she should',
      wir: 'we should',
      ihr: 'you all should',
      'sie-Sie': 'they / You should',
    },
  },
  wollen: {
    verbTypeLabel: 'Modal Verb',
    stemNote: 'Modal pattern: o → i in singular (will, willst, will).',
    forms: {
      ich: 'will',
      du: 'willst',
      'er-sie-es': 'will',
      wir: 'wollen',
      ihr: 'wollt',
      'sie-Sie': 'wollen',
    },
    endings: { ich: 'o → i (no -e)', du: 'o → i + -st', 'er-sie-es': 'o → i (no -t)' },
    irregularKeys: ['ich', 'du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I want',
      du: 'you want',
      'er-sie-es': 'he / she wants',
      wir: 'we want',
      ihr: 'you all want',
      'sie-Sie': 'they / You want',
    },
    hindiMeanings: buildHindiPresentHabitual('चाह'),
  },
  mögen: {
    verbTypeLabel: 'Modal Verb',
    stemNote: 'Modal pattern: ö → a in singular (mag, magst, mag).',
    forms: {
      ich: 'mag',
      du: 'magst',
      'er-sie-es': 'mag',
      wir: 'mögen',
      ihr: 'mögt',
      'sie-Sie': 'mögen',
    },
    endings: { ich: 'ö → a (no -e)', du: 'ö → a + -st', 'er-sie-es': 'ö → a (no -t)' },
    irregularKeys: ['ich', 'du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I like',
      du: 'you like',
      'er-sie-es': 'he / she likes',
      wir: 'we like',
      ihr: 'you all like',
      'sie-Sie': 'they / You like',
    },
  },
  möchten: {
    verbTypeLabel: 'Polite Modal Form (would like)',
    stemNote: 'ich and er/sie/es both end in -e (möchte); ihr takes -et (möchtet).',
    forms: {
      ich: 'möchte',
      du: 'möchtest',
      'er-sie-es': 'möchte',
      wir: 'möchten',
      ihr: 'möchtet',
      'sie-Sie': 'möchten',
    },
    endings: { du: '-est', 'er-sie-es': '-e (modal)', ihr: '-et' },
    irregularKeys: ['er-sie-es'],
    englishMeanings: {
      ich: 'I would like',
      du: 'you would like',
      'er-sie-es': 'he / she would like',
      wir: 'we would like',
      ihr: 'you all would like',
      'sie-Sie': 'they / You would like',
    },
  },
  wissen: {
    verbTypeLabel: 'Irregular Verb (Modal-like)',
    stemNote: 'Uses weiß in ich/er/sie/es and weißt in du.',
    forms: {
      ich: 'weiß',
      du: 'weißt',
      'er-sie-es': 'weiß',
      wir: 'wissen',
      ihr: 'wisst',
      'sie-Sie': 'wissen',
    },
    endings: { ich: 'i → ei (no -e)', du: 'i → ei + -t', 'er-sie-es': 'i → ei (no -t)' },
    irregularKeys: ['ich', 'du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I know',
      du: 'you know',
      'er-sie-es': 'he / she knows',
      wir: 'we know',
      ihr: 'you all know',
      'sie-Sie': 'they / You know',
    },
    hindiMeanings: buildHindiPresentHabitual('जान'),
  },
  tun: {
    verbTypeLabel: 'Irregular Verb',
    stemNote: 'Infinitive ends in -n (tun), so wir and sie/Sie are tun.',
    forms: {
      ich: 'tue',
      du: 'tust',
      'er-sie-es': 'tut',
      wir: 'tun',
      ihr: 'tut',
      'sie-Sie': 'tun',
    },
    endings: { wir: '-n', 'sie-Sie': '-n' },
    englishMeanings: {
      ich: 'I do',
      du: 'you do',
      'er-sie-es': 'he / she does',
      wir: 'we do',
      ihr: 'you all do',
      'sie-Sie': 'they / You do',
    },
    hindiMeanings: buildHindiPresentHabitual('कर'),
  },
  gehen: {
    verbTypeLabel: 'Regular Present Verb',
    stemNote: 'Drop -en to get the stem "geh-", then add standard endings.',
    forms: {
      ich: 'gehe',
      du: 'gehst',
      'er-sie-es': 'geht',
      wir: 'gehen',
      ihr: 'geht',
      'sie-Sie': 'gehen',
    },
    englishMeanings: {
      ich: 'I go',
      du: 'you go',
      'er-sie-es': 'he / she goes',
      wir: 'we go',
      ihr: 'you all go',
      'sie-Sie': 'they / You go',
    },
    hindiMeanings: buildHindiPresentHabitual('जा'),
  },
  sprechen: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Vowel changes e → i in du (sprichst) and er/sie/es (spricht).',
    forms: {
      ich: 'spreche',
      du: 'sprichst',
      'er-sie-es': 'spricht',
      wir: 'sprechen',
      ihr: 'sprecht',
      'sie-Sie': 'sprechen',
    },
    endings: { du: 'e → i + -st', 'er-sie-es': 'e → i + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I speak',
      du: 'you speak',
      'er-sie-es': 'he / she speaks',
      wir: 'we speak',
      ihr: 'you all speak',
      'sie-Sie': 'they / You speak',
    },
    hindiMeanings: buildHindiPresentHabitual('बोल'),
  },
  essen: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Vowel changes e → i and double-s drops extra s in du (isst).',
    forms: {
      ich: 'esse',
      du: 'isst',
      'er-sie-es': 'isst',
      wir: 'essen',
      ihr: 'esst',
      'sie-Sie': 'essen',
    },
    endings: { du: 'e → i + -t', 'er-sie-es': 'e → i + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I eat',
      du: 'you eat',
      'er-sie-es': 'he / she eats',
      wir: 'we eat',
      ihr: 'you all eat',
      'sie-Sie': 'they / You eat',
    },
    hindiMeanings: buildHindiPresentHabitual('खा'),
  },
  geben: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Vowel changes e → i in du (gibst) and er/sie/es (gibt).',
    forms: {
      ich: 'gebe',
      du: 'gibst',
      'er-sie-es': 'gibt',
      wir: 'geben',
      ihr: 'gebt',
      'sie-Sie': 'geben',
    },
    endings: { du: 'e → i + -st', 'er-sie-es': 'e → i + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I give',
      du: 'you give',
      'er-sie-es': 'he / she gives',
      wir: 'we give',
      ihr: 'you all give',
      'sie-Sie': 'they / You give',
    },
    hindiMeanings: buildHindiPresentHabitual('दे'),
  },
  nehmen: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Stem shifts nehm- → nimm- in du (nimmst) and er/sie/es (nimmt).',
    forms: {
      ich: 'nehme',
      du: 'nimmst',
      'er-sie-es': 'nimmt',
      wir: 'nehmen',
      ihr: 'nehmt',
      'sie-Sie': 'nehmen',
    },
    endings: { du: 'ehm → imm + -st', 'er-sie-es': 'ehm → imm + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I take',
      du: 'you take',
      'er-sie-es': 'he / she takes',
      wir: 'we take',
      ihr: 'you all take',
      'sie-Sie': 'they / You take',
    },
    hindiMeanings: buildHindiPresentHabitual('ले'),
  },
  helfen: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Vowel changes e → i in du (hilfst) and er/sie/es (hilft).',
    forms: {
      ich: 'helfe',
      du: 'hilfst',
      'er-sie-es': 'hilft',
      wir: 'helfen',
      ihr: 'helft',
      'sie-Sie': 'helfen',
    },
    endings: { du: 'e → i + -st', 'er-sie-es': 'e → i + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I help',
      du: 'you help',
      'er-sie-es': 'he / she helps',
      wir: 'we help',
      ihr: 'you all help',
      'sie-Sie': 'they / You help',
    },
    hindiMeanings: buildHindiPresentHabitual('मदद कर'),
  },
  treffen: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Vowel changes e → i in du (triffst) and er/sie/es (trifft).',
    forms: {
      ich: 'treffe',
      du: 'triffst',
      'er-sie-es': 'trifft',
      wir: 'treffen',
      ihr: 'trefft',
      'sie-Sie': 'treffen',
    },
    endings: { du: 'e → i + -st', 'er-sie-es': 'e → i + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I meet',
      du: 'you meet',
      'er-sie-es': 'he / she meets',
      wir: 'we meet',
      ihr: 'you all meet',
      'sie-Sie': 'they / You meet',
    },
    hindiMeanings: buildHindiPresentHabitual('मिल'),
  },
  vergessen: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Vowel changes e → i in du/er/sie/es (vergisst).',
    forms: {
      ich: 'vergesse',
      du: 'vergisst',
      'er-sie-es': 'vergisst',
      wir: 'vergessen',
      ihr: 'vergesst',
      'sie-Sie': 'vergessen',
    },
    endings: { du: 'e → i + -t', 'er-sie-es': 'e → i + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I forget',
      du: 'you forget',
      'er-sie-es': 'he / she forgets',
      wir: 'we forget',
      ihr: 'you all forget',
      'sie-Sie': 'they / You forget',
    },
    hindiMeanings: buildHindiPresentHabitual('भूल'),
  },
  werfen: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Vowel changes e → i in du (wirfst) and er/sie/es (wirft).',
    forms: {
      ich: 'werfe',
      du: 'wirfst',
      'er-sie-es': 'wirft',
      wir: 'werfen',
      ihr: 'werft',
      'sie-Sie': 'werfen',
    },
    endings: { du: 'e → i + -st', 'er-sie-es': 'e → i + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  brechen: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Vowel changes e → i in du (brichst) and er/sie/es (bricht).',
    forms: {
      ich: 'breche',
      du: 'brichst',
      'er-sie-es': 'bricht',
      wir: 'brechen',
      ihr: 'brecht',
      'sie-Sie': 'brechen',
    },
    endings: { du: 'e → i + -st', 'er-sie-es': 'e → i + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  sterben: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Vowel changes e → i in du (stirbst) and er/sie/es (stirbt).',
    forms: {
      ich: 'sterbe',
      du: 'stirbst',
      'er-sie-es': 'stirbt',
      wir: 'sterben',
      ihr: 'sterbt',
      'sie-Sie': 'sterben',
    },
    endings: { du: 'e → i + -st', 'er-sie-es': 'e → i + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  treten: {
    verbTypeLabel: 'Stem-Changing Verb (e → i)',
    stemNote: 'Stem shifts tret- → tritt- in du (trittst) and er/sie/es (tritt).',
    forms: {
      ich: 'trete',
      du: 'trittst',
      'er-sie-es': 'tritt',
      wir: 'treten',
      ihr: 'tretet',
      'sie-Sie': 'treten',
    },
    endings: { du: 'e → i + -st', 'er-sie-es': 'e → i (tritt)', ihr: '-et' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  lesen: {
    verbTypeLabel: 'Stem-Changing Verb (e → ie)',
    stemNote: 'Vowel lengthens e → ie in du and er/sie/es (liest).',
    forms: {
      ich: 'lese',
      du: 'liest',
      'er-sie-es': 'liest',
      wir: 'lesen',
      ihr: 'lest',
      'sie-Sie': 'lesen',
    },
    endings: { du: 'e → ie + -t', 'er-sie-es': 'e → ie + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I read',
      du: 'you read',
      'er-sie-es': 'he / she reads',
      wir: 'we read',
      ihr: 'you all read',
      'sie-Sie': 'they / You read',
    },
    hindiMeanings: buildHindiPresentHabitual('पढ़'),
  },
  sehen: {
    verbTypeLabel: 'Stem-Changing Verb (e → ie)',
    stemNote: 'Vowel lengthens e → ie in du (siehst) and er/sie/es (sieht).',
    forms: {
      ich: 'sehe',
      du: 'siehst',
      'er-sie-es': 'sieht',
      wir: 'sehen',
      ihr: 'seht',
      'sie-Sie': 'sehen',
    },
    endings: { du: 'e → ie + -st', 'er-sie-es': 'e → ie + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I see',
      du: 'you see',
      'er-sie-es': 'he / she sees',
      wir: 'we see',
      ihr: 'you all see',
      'sie-Sie': 'they / You see',
    },
    hindiMeanings: buildHindiPresentHabitual('देख'),
  },
  empfehlen: {
    verbTypeLabel: 'Stem-Changing Verb (e → ie)',
    stemNote: 'Vowel changes e → ie in du (empfiehlst) and er/sie/es (empfiehlt).',
    forms: {
      ich: 'empfehle',
      du: 'empfiehlst',
      'er-sie-es': 'empfiehlt',
      wir: 'empfehlen',
      ihr: 'empfehlt',
      'sie-Sie': 'empfehlen',
    },
    endings: { du: 'e → ie + -st', 'er-sie-es': 'e → ie + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  stehlen: {
    verbTypeLabel: 'Stem-Changing Verb (e → ie)',
    stemNote: 'Vowel changes e → ie in du (stiehlst) and er/sie/es (stiehlt).',
    forms: {
      ich: 'stehle',
      du: 'stiehlst',
      'er-sie-es': 'stiehlt',
      wir: 'stehlen',
      ihr: 'stehlt',
      'sie-Sie': 'stehlen',
    },
    endings: { du: 'e → ie + -st', 'er-sie-es': 'e → ie + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  fahren: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä in du (fährst) and er/sie/es (fährt).',
    forms: {
      ich: 'fahre',
      du: 'fährst',
      'er-sie-es': 'fährt',
      wir: 'fahren',
      ihr: 'fahrt',
      'sie-Sie': 'fahren',
    },
    endings: { du: 'a → ä + -st', 'er-sie-es': 'a → ä + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I drive / travel',
      du: 'you drive / travel',
      'er-sie-es': 'he / she drives',
      wir: 'we drive / travel',
      ihr: 'you all drive',
      'sie-Sie': 'they / You drive',
    },
    hindiMeanings: buildHindiPresentHabitual('गाड़ी चला'),
  },
  schlafen: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä in du (schläfst) and er/sie/es (schläft).',
    forms: {
      ich: 'schlafe',
      du: 'schläfst',
      'er-sie-es': 'schläft',
      wir: 'schlafen',
      ihr: 'schlaft',
      'sie-Sie': 'schlafen',
    },
    endings: { du: 'a → ä + -st', 'er-sie-es': 'a → ä + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I sleep',
      du: 'you sleep',
      'er-sie-es': 'he / she sleeps',
      wir: 'we sleep',
      ihr: 'you all sleep',
      'sie-Sie': 'they / You sleep',
    },
    hindiMeanings: buildHindiPresentHabitual('सो'),
  },
  laufen: {
    verbTypeLabel: 'Stem-Changing Verb (au → äu)',
    stemNote: 'Diphthong shifts au → äu in du (läufst) and er/sie/es (läuft).',
    forms: {
      ich: 'laufe',
      du: 'läufst',
      'er-sie-es': 'läuft',
      wir: 'laufen',
      ihr: 'lauft',
      'sie-Sie': 'laufen',
    },
    endings: { du: 'au → äu + -st', 'er-sie-es': 'au → äu + -t' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I run / walk',
      du: 'you run / walk',
      'er-sie-es': 'he / she runs',
      wir: 'we run / walk',
      ihr: 'you all run',
      'sie-Sie': 'they / You run',
    },
    hindiMeanings: buildHindiPresentHabitual('दौड़'),
  },
  tragen: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä in du (trägst) and er/sie/es (trägt).',
    forms: {
      ich: 'trage',
      du: 'trägst',
      'er-sie-es': 'trägt',
      wir: 'tragen',
      ihr: 'tragt',
      'sie-Sie': 'tragen',
    },
    endings: { du: 'a → ä + -st', 'er-sie-es': 'a → ä + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  waschen: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä in du (wäschst) and er/sie/es (wäscht).',
    forms: {
      ich: 'wasche',
      du: 'wäschst',
      'er-sie-es': 'wäscht',
      wir: 'waschen',
      ihr: 'wascht',
      'sie-Sie': 'waschen',
    },
    endings: { du: 'a → ä + -st', 'er-sie-es': 'a → ä + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  fallen: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä in du (fällst) and er/sie/es (fällt).',
    forms: {
      ich: 'falle',
      du: 'fällst',
      'er-sie-es': 'fällt',
      wir: 'fallen',
      ihr: 'fallt',
      'sie-Sie': 'fallen',
    },
    endings: { du: 'a → ä + -st', 'er-sie-es': 'a → ä + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  halten: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä; er/sie/es has no extra -et (hält).',
    forms: {
      ich: 'halte',
      du: 'hältst',
      'er-sie-es': 'hält',
      wir: 'halten',
      ihr: 'haltet',
      'sie-Sie': 'halten',
    },
    endings: { du: 'a → ä + -st', 'er-sie-es': 'a → ä (hält)', ihr: '-et' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  lassen: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä; du and er/sie/es are both lässt.',
    forms: {
      ich: 'lasse',
      du: 'lässt',
      'er-sie-es': 'lässt',
      wir: 'lassen',
      ihr: 'lasst',
      'sie-Sie': 'lassen',
    },
    endings: { du: 'a → ä + -t', 'er-sie-es': 'a → ä + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  raten: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä in du (rätst) and er/sie/es (rät).',
    forms: {
      ich: 'rate',
      du: 'rätst',
      'er-sie-es': 'rät',
      wir: 'raten',
      ihr: 'ratet',
      'sie-Sie': 'raten',
    },
    endings: { du: 'a → ä + -st', 'er-sie-es': 'a → ä (rät)', ihr: '-et' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  schlagen: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä in du (schlägst) and er/sie/es (schlägt).',
    forms: {
      ich: 'schlage',
      du: 'schlägst',
      'er-sie-es': 'schlägt',
      wir: 'schlagen',
      ihr: 'schlagt',
      'sie-Sie': 'schlagen',
    },
    endings: { du: 'a → ä + -st', 'er-sie-es': 'a → ä + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  wachsen: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä; du and er/sie/es are both wächst.',
    forms: {
      ich: 'wachse',
      du: 'wächst',
      'er-sie-es': 'wächst',
      wir: 'wachsen',
      ihr: 'wachst',
      'sie-Sie': 'wachsen',
    },
    endings: { du: 'a → ä + -t', 'er-sie-es': 'a → ä + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  fangen: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä in du (fängst) and er/sie/es (fängt).',
    forms: {
      ich: 'fange',
      du: 'fängst',
      'er-sie-es': 'fängt',
      wir: 'fangen',
      ihr: 'fangt',
      'sie-Sie': 'fangen',
    },
    endings: { du: 'a → ä + -st', 'er-sie-es': 'a → ä + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  laden: {
    verbTypeLabel: 'Stem-Changing Verb (a → ä)',
    stemNote: 'Adds umlaut a → ä in du (lädst) and er/sie/es (lädt).',
    forms: {
      ich: 'lade',
      du: 'lädst',
      'er-sie-es': 'lädt',
      wir: 'laden',
      ihr: 'ladet',
      'sie-Sie': 'laden',
    },
    endings: { du: 'a → ä + -st', 'er-sie-es': 'a → ä + -t', ihr: '-et' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  stoßen: {
    verbTypeLabel: 'Stem-Changing Verb (o → ö)',
    stemNote: 'Adds umlaut o → ö in du and er/sie/es (stößt).',
    forms: {
      ich: 'stoße',
      du: 'stößt',
      'er-sie-es': 'stößt',
      wir: 'stoßen',
      ihr: 'stoßt',
      'sie-Sie': 'stoßen',
    },
    endings: { du: 'o → ö + -t', 'er-sie-es': 'o → ö + -t' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  // High-frequency separable verbs (A1/A2)
  aufstehen: {
    verbTypeLabel: 'Separable Verb (auf | stehen)',
    stemNote: 'Prefix "auf" separates and moves to the end of the clause in present tense.',
    forms: {
      ich: 'stehe … auf',
      du: 'stehst … auf',
      'er-sie-es': 'steht … auf',
      wir: 'stehen … auf',
      ihr: 'steht … auf',
      'sie-Sie': 'stehen … auf',
    },
    endings: {
      ich: '-e + auf',
      du: '-st + auf',
      'er-sie-es': '-t + auf',
      wir: '-en + auf',
      ihr: '-t + auf',
      'sie-Sie': '-en + auf',
    },
    englishMeanings: {
      ich: 'I get up',
      du: 'you get up',
      'er-sie-es': 'he / she gets up',
      wir: 'we get up',
      ihr: 'you all get up',
      'sie-Sie': 'they / You get up',
    },
    hindiMeanings: buildHindiPresentHabitual('उठ'),
  },
  einkaufen: {
    verbTypeLabel: 'Separable Verb (ein | kaufen)',
    stemNote: 'Prefix "ein" moves to the end of the present-tense sentence.',
    forms: {
      ich: 'kaufe … ein',
      du: 'kaufst … ein',
      'er-sie-es': 'kauft … ein',
      wir: 'kaufen … ein',
      ihr: 'kauft … ein',
      'sie-Sie': 'kaufen … ein',
    },
    endings: {
      ich: '-e + ein',
      du: '-st + ein',
      'er-sie-es': '-t + ein',
      wir: '-en + ein',
      ihr: '-t + ein',
      'sie-Sie': '-en + ein',
    },
    englishMeanings: {
      ich: 'I shop',
      du: 'you shop',
      'er-sie-es': 'he / she shops',
      wir: 'we shop',
      ihr: 'you all shop',
      'sie-Sie': 'they / You shop',
    },
    hindiMeanings: buildHindiPresentHabitual('खरीदारी कर'),
  },
  anfangen: {
    verbTypeLabel: 'Separable + Stem-Changing (a → ä)',
    stemNote: 'Prefix "an" moves to the end, and a → ä in du/er/sie/es.',
    forms: {
      ich: 'fange … an',
      du: 'fängst … an',
      'er-sie-es': 'fängt … an',
      wir: 'fangen … an',
      ihr: 'fangt … an',
      'sie-Sie': 'fangen … an',
    },
    endings: { du: 'a → ä + -st + an', 'er-sie-es': 'a → ä + -t + an' },
    irregularKeys: ['du', 'er-sie-es'],
    englishMeanings: {
      ich: 'I begin',
      du: 'you begin',
      'er-sie-es': 'he / she begins',
      wir: 'we begin',
      ihr: 'you all begin',
      'sie-Sie': 'they / You begin',
    },
    hindiMeanings: buildHindiPresentHabitual('शुरू कर'),
  },
  einladen: {
    verbTypeLabel: 'Separable + Stem-Changing (a → ä)',
    stemNote: 'Prefix "ein" moves to the end, and a → ä in du/er/sie/es.',
    forms: {
      ich: 'lade … ein',
      du: 'lädst … ein',
      'er-sie-es': 'lädt … ein',
      wir: 'laden … ein',
      ihr: 'ladet … ein',
      'sie-Sie': 'laden … ein',
    },
    endings: { du: 'a → ä + -st + ein', 'er-sie-es': 'a → ä + -t + ein', ihr: '-et + ein' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  fernsehen: {
    verbTypeLabel: 'Separable + Stem-Changing (e → ie)',
    stemNote: 'Prefix "fern" moves to the end, and e → ie in du/er/sie/es.',
    forms: {
      ich: 'sehe … fern',
      du: 'siehst … fern',
      'er-sie-es': 'sieht … fern',
      wir: 'sehen … fern',
      ihr: 'seht … fern',
      'sie-Sie': 'sehen … fern',
    },
    endings: { du: 'e → ie + -st + fern', 'er-sie-es': 'e → ie + -t + fern' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  abfahren: {
    verbTypeLabel: 'Separable + Stem-Changing (a → ä)',
    stemNote: 'Prefix "ab" moves to the end, and a → ä in du/er/sie/es.',
    forms: {
      ich: 'fahre … ab',
      du: 'fährst … ab',
      'er-sie-es': 'fährt … ab',
      wir: 'fahren … ab',
      ihr: 'fahrt … ab',
      'sie-Sie': 'fahren … ab',
    },
    endings: { du: 'a → ä + -st + ab', 'er-sie-es': 'a → ä + -t + ab' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  mitnehmen: {
    verbTypeLabel: 'Separable + Stem-Changing (e → i)',
    stemNote: 'Prefix "mit" moves to the end, and nehm- → nimm- in du/er/sie/es.',
    forms: {
      ich: 'nehme … mit',
      du: 'nimmst … mit',
      'er-sie-es': 'nimmt … mit',
      wir: 'nehmen … mit',
      ihr: 'nehmt … mit',
      'sie-Sie': 'nehmen … mit',
    },
    endings: { du: 'ehm → imm + -st + mit', 'er-sie-es': 'ehm → imm + -t + mit' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  anrufen: {
    verbTypeLabel: 'Separable Verb (an | rufen)',
    stemNote: 'Prefix "an" separates and moves to the end in present tense.',
    forms: {
      ich: 'rufe … an',
      du: 'rufst … an',
      'er-sie-es': 'ruft … an',
      wir: 'rufen … an',
      ihr: 'ruft … an',
      'sie-Sie': 'rufen … an',
    },
  },
  ankommen: {
    verbTypeLabel: 'Separable Verb (an | kommen)',
    stemNote: 'Prefix "an" separates and moves to the end in present tense.',
    forms: {
      ich: 'komme … an',
      du: 'kommst … an',
      'er-sie-es': 'kommt … an',
      wir: 'kommen … an',
      ihr: 'kommt … an',
      'sie-Sie': 'kommen … an',
    },
  },
  mitkommen: {
    verbTypeLabel: 'Separable Verb (mit | kommen)',
    stemNote: 'Prefix "mit" separates and moves to the end in present tense.',
    forms: {
      ich: 'komme … mit',
      du: 'kommst … mit',
      'er-sie-es': 'kommt … mit',
      wir: 'kommen … mit',
      ihr: 'kommt … mit',
      'sie-Sie': 'kommen … mit',
    },
  },
  aufmachen: {
    verbTypeLabel: 'Separable Verb (auf | machen)',
    stemNote: 'Prefix "auf" separates and moves to the end in present tense.',
    forms: {
      ich: 'mache … auf',
      du: 'machst … auf',
      'er-sie-es': 'macht … auf',
      wir: 'machen … auf',
      ihr: 'macht … auf',
      'sie-Sie': 'machen … auf',
    },
  },
  zumachen: {
    verbTypeLabel: 'Separable Verb (zu | machen)',
    stemNote: 'Prefix "zu" separates and moves to the end in present tense.',
    forms: {
      ich: 'mache … zu',
      du: 'machst … zu',
      'er-sie-es': 'macht … zu',
      wir: 'machen … zu',
      ihr: 'macht … zu',
      'sie-Sie': 'machen … zu',
    },
  },
  ausgehen: {
    verbTypeLabel: 'Separable Verb (aus | gehen)',
    stemNote: 'Prefix "aus" separates and moves to the end in present tense.',
    forms: {
      ich: 'gehe … aus',
      du: 'gehst … aus',
      'er-sie-es': 'geht … aus',
      wir: 'gehen … aus',
      ihr: 'geht … aus',
      'sie-Sie': 'gehen … aus',
    },
  },
  vorstellen: {
    verbTypeLabel: 'Separable Verb (vor | stellen)',
    stemNote: 'Prefix "vor" separates and moves to the end in present tense.',
    forms: {
      ich: 'stelle … vor',
      du: 'stellst … vor',
      'er-sie-es': 'stellt … vor',
      wir: 'stellen … vor',
      ihr: 'stellt … vor',
      'sie-Sie': 'stellen … vor',
    },
  },
  zuhören: {
    verbTypeLabel: 'Separable Verb (zu | hören)',
    stemNote: 'Prefix "zu" separates and moves to the end in present tense.',
    forms: {
      ich: 'höre … zu',
      du: 'hörst … zu',
      'er-sie-es': 'hört … zu',
      wir: 'hören … zu',
      ihr: 'hört … zu',
      'sie-Sie': 'hören … zu',
    },
  },
  aussehen: {
    verbTypeLabel: 'Separable + Stem-Changing (e → ie)',
    stemNote: 'Prefix "aus" moves to the end, and e → ie in du/er/sie/es.',
    forms: {
      ich: 'sehe … aus',
      du: 'siehst … aus',
      'er-sie-es': 'sieht … aus',
      wir: 'sehen … aus',
      ihr: 'seht … aus',
      'sie-Sie': 'sehen … aus',
    },
    endings: { du: 'e → ie + -st + aus', 'er-sie-es': 'e → ie + -t + aus' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  einschlafen: {
    verbTypeLabel: 'Separable + Stem-Changing (a → ä)',
    stemNote: 'Prefix "ein" moves to the end, and a → ä in du/er/sie/es.',
    forms: {
      ich: 'schlafe … ein',
      du: 'schläfst … ein',
      'er-sie-es': 'schläft … ein',
      wir: 'schlafen … ein',
      ihr: 'schlaft … ein',
      'sie-Sie': 'schlafen … ein',
    },
    endings: { du: 'a → ä + -st + ein', 'er-sie-es': 'a → ä + -t + ein' },
    irregularKeys: ['du', 'er-sie-es'],
  },
  aufwachen: {
    verbTypeLabel: 'Separable Verb (auf | wachen)',
    stemNote: 'Prefix "auf" separates and moves to the end in present tense.',
    forms: {
      ich: 'wache … auf',
      du: 'wachst … auf',
      'er-sie-es': 'wacht … auf',
      wir: 'wachen … auf',
      ihr: 'wacht … auf',
      'sie-Sie': 'wachen … auf',
    },
  },
  zurückkommen: {
    verbTypeLabel: 'Separable Verb (zurück | kommen)',
    stemNote: 'Prefix "zurück" separates and moves to the end in present tense.',
    forms: {
      ich: 'komme … zurück',
      du: 'kommst … zurück',
      'er-sie-es': 'kommt … zurück',
      wir: 'kommen … zurück',
      ihr: 'kommt … zurück',
      'sie-Sie': 'kommen … zurück',
    },
  },
  teilnehmen: {
    verbTypeLabel: 'Separable + Stem-Changing (e → i)',
    stemNote: 'Prefix "teil" moves to the end, and nehm- → nimm- in du/er/sie/es.',
    forms: {
      ich: 'nehme … teil',
      du: 'nimmst … teil',
      'er-sie-es': 'nimmt … teil',
      wir: 'nehmen … teil',
      ihr: 'nehmt … teil',
      'sie-Sie': 'nehmen … teil',
    },
    endings: { du: 'ehm → imm + -st + teil', 'er-sie-es': 'ehm → imm + -t + teil' },
    irregularKeys: ['du', 'er-sie-es'],
  },
};

/**
 * Reverse lookup map from conjugated forms of preset irregular/modal/stem-changing verbs
 * back to their canonical infinitive (e.g. "bin" -> "sein", "sprichst" -> "sprechen", "fährst" -> "fahren").
 */
const CONJUGATED_TO_INFINITIVE = new Map<string, string>();
for (const [infinitive, spec] of Object.entries(PRESET_GERMAN_VERBS)) {
  for (const form of Object.values(spec.forms)) {
    const clean = form.replace(/\s*…\s*/g, ' ').trim().toLowerCase();
    const firstWord = clean.split(/\s+/)[0] || clean;
    if (!CONJUGATED_TO_INFINITIVE.has(clean)) {
      CONJUGATED_TO_INFINITIVE.set(clean, infinitive);
    }
    if (!clean.includes(' ') && !CONJUGATED_TO_INFINITIVE.has(firstWord)) {
      CONJUGATED_TO_INFINITIVE.set(firstWord, infinitive);
    }
  }
}

export function lookupPresetInfinitive(word: string): string | undefined {
  const clean = word.trim().toLowerCase();
  if (!clean) return undefined;
  if (PRESET_GERMAN_VERBS[clean]) return clean;
  return CONJUGATED_TO_INFINITIVE.get(clean);
}

/**
 * Correctly inflects the FIRST verb token of a short English verb phrase for 3rd-person singular
 * (e.g. "eat sweet things" -> "eats sweet things", "watch TV" -> "watches TV", "try" -> "tries").
 */
export function inflectEnglishThirdPerson(phrase: string): string {
  const tokens = phrase.trim().split(/\s+/);
  if (tokens.length === 0 || !tokens[0]) return '';
  const first = tokens[0];
  const lower = first.toLowerCase();
  let inflected: string;
  if (lower === 'be') inflected = 'is';
  else if (lower === 'have') inflected = 'has';
  else if (lower === 'do') inflected = 'does';
  else if (lower === 'go') inflected = 'goes';
  else if (/(?:ch|sh|ss|x|z|o)$/.test(lower)) inflected = `${first}es`;
  else if (/[^aeiou]y$/.test(lower)) inflected = `${first.slice(0, -1)}ies`;
  else inflected = `${first}s`;
  return [inflected, ...tokens.slice(1)].join(' ');
}

function pickCleanEnglishVerbGloss(rawGloss?: string): string {
  if (!rawGloss) return '';
  if (rawGloss.toLowerCase().includes('looked up via phonetic')) return '';
  const segments = rawGloss.split(/[;,]/);
  for (const seg of segments) {
    const cleaned = seg
      .replace(/\([^)]*\)/g, '')
      .replace(/\[[^\]]*\]/g, '')
      .replace(/^to\s+/i, '')
      .trim();
    if (!cleaned || cleaned.length > 26) continue;
    if (/\b(?:sth\.|sb\.|etw\.|jdn\.|jdm\.)\b/i.test(cleaned)) continue;
    if (!/^[a-z][a-z\s'-]*$/i.test(cleaned)) continue;
    return cleaned;
  }
  return '';
}

function cleanSpokenVerbForm(form: string): string {
  return form.replace(/\s*[….]+\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildSpokenPhrase(spokenSubject: string, form: string): string {
  const cleanForm = cleanSpokenVerbForm(form);
  return `${spokenSubject} ${cleanForm}`.trim();
}

function isStemEndingNeedsEpentheticE(stem: string): boolean {
  const lower = stem.toLowerCase();
  if (lower.endsWith('t') || lower.endsWith('d')) return true;
  // Consonant (other than l, r, h) followed by m or n (e.g. öffnen -> öffn-, atmen -> atm-, regnen -> regn-, rechnen -> rechn-)
  if (/(?:ch|[bcdfgkmnpqstvwxz])[mn]$/.test(lower)) {
    return true;
  }
  return false;
}

function isSibilantStem(stem: string): boolean {
  const lower = stem.toLowerCase();
  return (
    lower.endsWith('s') ||
    lower.endsWith('ß') ||
    lower.endsWith('z') ||
    lower.endsWith('x')
  );
}

function cleanVerbInfinitiveInput(raw: string): string {
  return raw
    .trim()
    .replace(/^(?:sich|zu)\s+/i, '')
    .replace(/[.,!?;:]+$/g, '')
    .trim();
}

function isPartOfSpeechVerb(pos: string | undefined): boolean {
  if (!pos) return false;
  const lower = pos.trim().toLowerCase();
  if (!lower) return false;
  if (lower.includes('adverb')) {
    const withoutAdverb = lower.replace(/\badverb\b/g, '').trim();
    return /\bverb\b/.test(withoutAdverb);
  }
  return (
    /\bverb\b/.test(lower) ||
    /\bmodal\b/.test(lower) ||
    /\binfinitive\b/.test(lower) ||
    /^v\.?(\b|$)/.test(lower) ||
    /\b(vi|vt|vr|vb)\b/.test(lower)
  );
}

function extractMatchedInfinitive(matchedQuery?: string): string | undefined {
  if (!matchedQuery) return undefined;
  const m = matchedQuery.match(/Inflected form of\s+([^\s.,;]+)/i);
  return m?.[1]?.trim();
}

/**
 * Determines whether a searched DictionaryEntry (with optional loaded WordFormation)
 * represents a German verb (infinitive, conjugated, modal, or separable).
 */
export function isVerbDictionaryEntry(
  entry: Pick<DictionaryEntry, 'word' | 'article' | 'partOfSpeech' | 'matchedQuery'>,
  wordFormation?: WordFormation | null,
): boolean {
  if (wordFormation?.presentConjugation?.isVerb && wordFormation.presentConjugation.rows.length === 6) {
    return true;
  }
  if (
    wordFormation?.formationType === 'verb-conjugation' ||
    wordFormation?.formationType === 'separable-verb'
  ) {
    return true;
  }
  if (isPartOfSpeechVerb(wordFormation?.baseForm?.partOfSpeech)) {
    return true;
  }
  if (entry.article === 'der' || entry.article === 'die' || entry.article === 'das') {
    return false;
  }
  if (isPartOfSpeechVerb(entry.partOfSpeech)) {
    return true;
  }
  if (lookupPresetInfinitive(entry.word)) {
    return true;
  }
  return false;
}

/**
 * Resolves the best German infinitive lemma for a verb entry (e.g. "Naschst" -> "naschen",
 * "sprichst" -> "sprechen", "gehen" -> "gehen").
 */
export function resolveVerbInfinitive(
  entry: Pick<DictionaryEntry, 'word' | 'partOfSpeech' | 'matchedQuery'>,
  wordFormation?: WordFormation | null,
): string {
  const fromAiConj = wordFormation?.presentConjugation?.infinitive?.trim();
  if (fromAiConj) return cleanVerbInfinitiveInput(fromAiConj).toLowerCase();

  const fromBase = wordFormation?.baseForm?.german?.trim();
  if (
    fromBase &&
    (isPartOfSpeechVerb(wordFormation?.baseForm?.partOfSpeech) ||
      wordFormation?.formationType === 'verb-conjugation' ||
      wordFormation?.formationType === 'separable-verb')
  ) {
    return cleanVerbInfinitiveInput(fromBase).toLowerCase();
  }

  const fromMatched = extractMatchedInfinitive(entry.matchedQuery);
  if (fromMatched) return cleanVerbInfinitiveInput(fromMatched).toLowerCase();

  const fromPreset = lookupPresetInfinitive(entry.word);
  if (fromPreset) return fromPreset;

  return cleanVerbInfinitiveInput(entry.word).toLowerCase();
}

function formMatchesSearchedWord(conjugatedForm: string, searchedWord?: string): boolean {
  if (!searchedWord) return false;
  const target = searchedWord.trim().toLowerCase();
  if (!target) return false;
  const cleanForm = cleanSpokenVerbForm(conjugatedForm).toLowerCase();
  if (cleanForm === target) return true;
  const tokens = cleanForm.split(/\s+/);
  return tokens.length === 1 && tokens[0] === target;
}

/**
 * Deterministic German Present Tense (Präsens) conjugation engine for all 6 German pronoun slots.
 */
export function conjugateGermanVerbPresent(
  rawInfinitive: string,
  options?: {
    searchedWord?: string;
    englishInfinitive?: string;
  },
): VerbPresentConjugation {
  const cleaned = cleanVerbInfinitiveInput(rawInfinitive).toLowerCase();
  const presetKey = lookupPresetInfinitive(cleaned) ?? cleaned;
  const preset = PRESET_GERMAN_VERBS[presetKey];
  const searchedWord = options?.searchedWord?.trim();
  const infinitiveLower = preset ? presetKey : cleaned;

  const usableEng = pickCleanEnglishVerbGloss(options?.englishInfinitive);

  const buildEnglishPronounSense = (key: PronounKey): string | undefined => {
    if (!usableEng) return undefined;
    if (key === 'ich') return `I ${usableEng}`;
    if (key === 'du') return `you ${usableEng}`;
    if (key === 'er-sie-es') return `he / she ${inflectEnglishThirdPerson(usableEng)}`;
    if (key === 'wir') return `we ${usableEng}`;
    if (key === 'ihr') return `you all ${usableEng}`;
    return `they / You ${usableEng}`;
  };

  if (preset) {
    const irregularSet = new Set<PronounKey>(preset.irregularKeys ?? []);
    const rows: VerbConjugationRow[] = GERMAN_PRONOUN_SLOTS.map((slot) => {
      const form = preset.forms[slot.key];
      const spokenGerman = buildSpokenPhrase(slot.spokenSubject, form);
      const isCurrent =
        Boolean(searchedWord) &&
        searchedWord!.toLowerCase() !== infinitiveLower &&
        formMatchesSearchedWord(form, searchedWord);

      return {
        pronounKey: slot.key,
        pronoun: slot.pronoun,
        pronounDevanagari: slot.devanagari,
        pronounEnglish: slot.english,
        pronounHindi: slot.hindi,
        conjugatedForm: form,
        spokenGerman,
        endingCue: preset.endings?.[slot.key] ?? slot.defaultEnding,
        devanagari: transliterateGermanToDevanagari(spokenGerman),
        englishMeaning: preset.englishMeanings?.[slot.key] ?? buildEnglishPronounSense(slot.key),
        hindiMeaning: preset.hindiMeanings?.[slot.key],
        isCurrent,
        isIrregular: irregularSet.has(slot.key),
      };
    });

    return {
      isVerb: true,
      infinitive: infinitiveLower,
      verbTypeLabel: preset.verbTypeLabel,
      stemNote: preset.stemNote,
      rows,
      source: 'deterministic',
    };
  }

  // Regular / spelling-rule German verb conjugation
  const endsInEln = infinitiveLower.endsWith('eln') && infinitiveLower.length >= 5;
  const endsInErn = infinitiveLower.endsWith('ern') && infinitiveLower.length >= 5;
  const endsInEn = infinitiveLower.endsWith('en') && infinitiveLower.length >= 4;
  const endsInN = !endsInEn && infinitiveLower.endsWith('n') && infinitiveLower.length >= 3;

  const stem = endsInEln || endsInErn
    ? infinitiveLower.slice(0, -1)
    : endsInEn
      ? infinitiveLower.slice(0, -2)
      : endsInN
        ? infinitiveLower.slice(0, -1)
        : infinitiveLower;

  const needsE = !endsInEln && !endsInErn && isStemEndingNeedsEpentheticE(stem);
  const sibilant = !endsInEln && !endsInErn && isSibilantStem(stem);

  const ichForm = endsInEln ? `${stem.slice(0, -2)}le` : `${stem}e`;
  const duForm = needsE ? `${stem}est` : sibilant ? `${stem}t` : `${stem}st`;
  const erForm = needsE ? `${stem}et` : `${stem}t`;
  const wirForm = endsInEln || endsInErn || endsInN ? infinitiveLower : `${stem}en`;
  const ihrForm = needsE ? `${stem}et` : `${stem}t`;
  const sieForm = wirForm;

  const formsMap: Record<PronounKey, string> = {
    ich: ichForm,
    du: duForm,
    'er-sie-es': erForm,
    wir: wirForm,
    ihr: ihrForm,
    'sie-Sie': sieForm,
  };

  const endingsMap: Record<PronounKey, string> = {
    ich: endsInEln ? '-le' : '-e',
    du: needsE ? '-est' : sibilant ? '-t (no s)' : '-st',
    'er-sie-es': needsE ? '-et' : '-t',
    wir: endsInEln || endsInErn || endsInN ? '-n' : '-en',
    ihr: needsE ? '-et' : '-t',
    'sie-Sie': endsInEln || endsInErn || endsInN ? '-n' : '-en',
  };

  let verbTypeLabel = 'Regular Verb';
  let stemNote = `Drop -en to get the stem "${stem}-", then add the present tense endings (-e, -st, -t, -en, -t, -en).`;

  if (needsE) {
    verbTypeLabel = 'Regular Verb (-e- buffer)';
    stemNote = `Stem "${stem}-" ends in -t/-d/consonant+n/m, so an extra -e- is inserted before -st and -t (du ${duForm}, er/sie/es ${erForm}, ihr ${ihrForm}).`;
  } else if (sibilant) {
    verbTypeLabel = 'Regular Verb (sibilant stem)';
    stemNote = `Stem "${stem}-" already ends in s/ß/z/x, so "du" adds only -t instead of -st (du ${duForm}).`;
  } else if (endsInEln) {
    verbTypeLabel = 'Regular Verb (-eln)';
    stemNote = `Verbs ending in -eln drop the e before l in "ich" (ich ${ichForm}) and end in -n for wir / sie / Sie.`;
  } else if (endsInErn) {
    verbTypeLabel = 'Regular Verb (-ern)';
    stemNote = `Verbs ending in -ern keep the full -ern infinitive for wir and sie / Sie.`;
  }

  const rows: VerbConjugationRow[] = GERMAN_PRONOUN_SLOTS.map((slot) => {
    const form = formsMap[slot.key];
    const spokenGerman = buildSpokenPhrase(slot.spokenSubject, form);
    const isCurrent =
      Boolean(searchedWord) &&
      searchedWord!.toLowerCase() !== infinitiveLower &&
      formMatchesSearchedWord(form, searchedWord);

    return {
      pronounKey: slot.key,
      pronoun: slot.pronoun,
      pronounDevanagari: slot.devanagari,
      pronounEnglish: slot.english,
      pronounHindi: slot.hindi,
      conjugatedForm: form,
      spokenGerman,
      endingCue: endingsMap[slot.key],
      devanagari: transliterateGermanToDevanagari(spokenGerman),
      englishMeaning: buildEnglishPronounSense(slot.key),
      isCurrent,
      isIrregular: false,
    };
  });

  return {
    isVerb: true,
    infinitive: infinitiveLower,
    verbTypeLabel,
    stemNote,
    rows,
    source: 'deterministic',
  };
}

function matchPronounSlot(rawPronoun: string): PronounSlotMeta | undefined {
  const cleaned = rawPronoun.trim().toLowerCase().replace(/\s+/g, '');
  if (cleaned === 'ich') return GERMAN_PRONOUN_SLOTS[0];
  if (cleaned === 'du') return GERMAN_PRONOUN_SLOTS[1];
  if (cleaned === 'er/sie/es' || cleaned === 'er-sie-es' || cleaned === 'er,sie,es' || cleaned === 'er') {
    return GERMAN_PRONOUN_SLOTS[2];
  }
  if (cleaned === 'wir') return GERMAN_PRONOUN_SLOTS[3];
  if (cleaned === 'ihr') return GERMAN_PRONOUN_SLOTS[4];
  if (
    cleaned === 'sie/sie' ||
    cleaned === 'sie-sie' ||
    cleaned === 'sie,sie' ||
    cleaned === 'sie(pl)/sie' ||
    cleaned === 'sie'
  ) {
    return GERMAN_PRONOUN_SLOTS[5];
  }
  return undefined;
}

/**
 * Validates and normalizes an AI-returned presentConjugation payload from /api/word-formation.
 * Returns undefined if not a verb or if incomplete.
 */
export function normalizePresentConjugation(
  raw: unknown,
  fallbackWord: string,
): VerbPresentConjugation | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  if (obj.isVerb !== true) return undefined;

  const infinitive = cleanVerbInfinitiveInput(String(obj.infinitive ?? '')).toLowerCase();
  if (!infinitive || infinitive.length < 2) return undefined;

  const rawRows = Array.isArray(obj.rows) ? obj.rows : [];
  if (rawRows.length < 6) return undefined;

  const byKey = new Map<PronounKey, VerbConjugationRow>();
  const targetLower = fallbackWord.trim().toLowerCase();

  for (const item of rawRows) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const slot =
      matchPronounSlot(String(rec.pronounKey ?? '')) ??
      matchPronounSlot(String(rec.pronoun ?? ''));
    if (!slot || byKey.has(slot.key)) continue;

    const conjugatedForm = String(rec.conjugatedForm ?? '').trim().slice(0, 60);
    if (!conjugatedForm) continue;

    const spokenGerman =
      String(rec.spokenGerman ?? '').trim().slice(0, 80) ||
      buildSpokenPhrase(slot.spokenSubject, conjugatedForm);

    const devanagari =
      String(rec.devanagari ?? '').trim().slice(0, 90) ||
      transliterateGermanToDevanagari(spokenGerman);

    const endingCue =
      String(rec.endingCue ?? '').trim().slice(0, 36) || slot.defaultEnding;

    const englishMeaning = String(rec.englishMeaning ?? '').trim().slice(0, 80) || undefined;
    const hindiMeaning = String(rec.hindiMeaning ?? '').trim().slice(0, 90) || undefined;

    const matchesTarget =
      targetLower !== infinitive && formMatchesSearchedWord(conjugatedForm, fallbackWord);
    const isCurrent =
      typeof rec.isCurrent === 'boolean' ? rec.isCurrent || matchesTarget : matchesTarget;

    byKey.set(slot.key, {
      pronounKey: slot.key,
      pronoun: slot.pronoun,
      pronounDevanagari: slot.devanagari,
      pronounEnglish: slot.english,
      pronounHindi: slot.hindi,
      conjugatedForm,
      spokenGerman,
      endingCue,
      devanagari,
      englishMeaning,
      hindiMeaning,
      isCurrent,
      isIrregular: Boolean(rec.isIrregular),
    });
  }

  if (byKey.size < 6) return undefined;

  const orderedRows = GERMAN_PRONOUN_SLOTS.map((slot) => byKey.get(slot.key)!);
  const verbTypeLabel =
    String(obj.verbTypeLabel ?? '').trim().slice(0, 60) || 'Present Tense Verb';
  const stemNote = String(obj.stemNote ?? '').trim().slice(0, 260) || undefined;

  return {
    isVerb: true,
    infinitive,
    verbTypeLabel,
    stemNote,
    rows: orderedRows,
    source: 'ai',
  };
}

/**
 * Resolves the Present Tense Conjugation Table for a DictionaryEntry if (and only if)
 * the searched word is a German verb. Uses AI-enriched data when available and falls back
 * instantly to the deterministic German conjugation engine so there is zero wait or flicker.
 */
export function resolveVerbPresentConjugation(
  entry: Pick<DictionaryEntry, 'word' | 'article' | 'partOfSpeech' | 'englishMeaning' | 'matchedQuery'>,
  wordFormation?: WordFormation | null,
): VerbPresentConjugation | null {
  if (!isVerbDictionaryEntry(entry, wordFormation)) {
    return null;
  }

  if (
    wordFormation?.presentConjugation?.isVerb &&
    wordFormation.presentConjugation.rows.length === 6
  ) {
    return wordFormation.presentConjugation;
  }

  const infinitive = resolveVerbInfinitive(entry, wordFormation);
  if (!infinitive || infinitive.includes(' ')) {
    return null;
  }

  return conjugateGermanVerbPresent(infinitive, {
    searchedWord: entry.word,
    englishInfinitive: wordFormation?.baseForm?.meaning || entry.englishMeaning,
  });
}

/**
 * Filters out redundant present-tense pronoun items from relatedForms when the dedicated
 * Present Tense Conjugation Table is already displayed, preserving extra tense/word-family items
 * like Perfekt, Präteritum, Imperativ, or related nouns.
 */
export function filterNonDuplicateVerbRelatedForms<
  T extends { label: string },
>(forms: T[] | undefined, hasPresentTable: boolean): T[] {
  if (!forms || forms.length === 0) return [];
  if (!hasPresentTable) return forms;
  return forms.filter((f) => {
    const normalized = f.label
      .toLowerCase()
      .replace(/\(.*?\)/g, '')
      .replace(/\s+/g, '')
      .trim();
    return !(
      normalized === 'ich' ||
      normalized === 'du' ||
      normalized === 'er/sie/es' ||
      normalized === 'er,sie,es' ||
      normalized === 'wir' ||
      normalized === 'ihr' ||
      normalized === 'sie/sie' ||
      normalized === 'sie,sie'
    );
  });
}
