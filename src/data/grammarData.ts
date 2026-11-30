export type GrammarSubTab = 'nouns' | 'pronouns' | 'verbs' | 'pos';

export type GrammarCaseType = 'nominative' | 'accusative' | 'dative' | 'dative-accusative';

export interface NounGenderRule {
  id: string;
  article: 'der' | 'die' | 'das' | 'A–Z';
  title: string;
  devanagari: string;
  hindiLabel: string;
  endings: string[];
  memoryTip: string;
  exampleGerman: string;
  exampleDevanagari: string;
  exampleEnglish: string;
}

export interface NounCaseArticleRow {
  id: string;
  genderLabel: string;
  hindiGender: string;
  nominativeDef: string;
  nominativeIndef: string;
  nominativeDevanagari: string;
  nominativeExample: string;
  nominativeExampleEnglish: string;
  accusativeDef: string;
  accusativeIndef: string;
  accusativeDevanagari: string;
  accusativeChanged: boolean;
  accusativeExample: string;
  accusativeExampleEnglish: string;
  dativeDef: string;
  dativeIndef: string;
  dativeDevanagari: string;
  dativeChanged: boolean;
  dativeExample: string;
  dativeExampleEnglish: string;
}

export interface NounPracticeWord {
  id: string;
  article: 'der' | 'die' | 'das';
  singular: string;
  plural: string;
  devanagari: string;
  english: string;
  hindi: string;
  ruleCue: string;
  sentenceGerman: string;
  sentenceDevanagari: string;
  sentenceEnglish: string;
  sentenceHindi: string;
}

export interface PronounCaseCell {
  form: string;
  spokenText: string;
  devanagari: string;
  english: string;
  hindi: string;
  changedFromNominative: boolean;
  exampleGerman: string;
  exampleDevanagari: string;
  exampleEnglish: string;
  exampleHindi: string;
}

export interface PronounCaseMatrixRow {
  id: string;
  personLabel: string;
  nominative: PronounCaseCell;
  accusative: PronounCaseCell;
  dative: PronounCaseCell;
  possessiveBase: string;
  possessiveDevanagari: string;
}

export interface VerbInfinitivePatternRow {
  pronoun: string;
  pronounDevanagari: string;
  ending: string;
  conjugatedForm: string;
  conjugatedDevanagari: string;
  exampleGerman: string;
  exampleEnglish: string;
  exampleHindi: string;
}

export interface VerbCaseComparisonRow {
  id: string;
  infinitive: string;
  infinitiveDevanagari: string;
  english: string;
  hindi: string;
  caseType: GrammarCaseType;
  caseLabel: string;
  conjugationShort: string;
  pronounShift: string;
  articleShift: string;
  pronounImpactNote: string;
  exampleGerman: string;
  exampleDevanagari: string;
  exampleEnglish: string;
  exampleHindi: string;
  highlightedToken: string;
}

export const NOUN_GENDER_RULES: NounGenderRule[] = [
  {
    id: 'masc',
    article: 'der',
    title: 'Masculine (Maskulin)',
    devanagari: 'डेअ',
    hindiLabel: 'पुल्लिंग संज्ञा',
    endings: ['-er (Lehrer)', '-ig (Honig)', '-ling (Frühling)', '-or (Motor)', 'Days / Months / Seasons'],
    memoryTip: 'All weekdays (der Montag), months (der Januar), seasons (der Winter), and most male professions end in -er → der.',
    exampleGerman: 'der Lehrer',
    exampleDevanagari: 'डेअ ले-रर',
    exampleEnglish: 'the teacher (male)',
  },
  {
    id: 'fem',
    article: 'die',
    title: 'Feminine (Feminin)',
    devanagari: 'डी',
    hindiLabel: 'स्त्रीलिंग संज्ञा',
    endings: ['-ung (Wohnung)', '-heit (Freiheit)', '-keit (Möglichkeit)', '-schaft (Freundschaft)', '-tion (Station)', '-in (Lehrerin)'],
    memoryTip: '100% reliable A1 shortcut: nouns ending in -ung, -heit, -keit, -schaft, -tion, or -in are ALWAYS feminine (die).',
    exampleGerman: 'die Wohnung',
    exampleDevanagari: 'डी वो-नुंग',
    exampleEnglish: 'the apartment',
  },
  {
    id: 'neut',
    article: 'das',
    title: 'Neuter (Neutrum)',
    devanagari: 'डास',
    hindiLabel: 'नपुंसकलिंग संज्ञा',
    endings: ['-chen (Brötchen)', '-lein (Fräulein)', '-ment (Dokument)', '-um (Zentrum)', 'Verb-as-Noun (das Essen)'],
    memoryTip: 'Every diminutive ending in -chen or -lein is ALWAYS neuter (even das Mädchen = the girl!). Infinitive verbs used as nouns are also das.',
    exampleGerman: 'das Brötchen',
    exampleDevanagari: 'डास ब्यॉअट-श्यन',
    exampleEnglish: 'the bread roll',
  },
  {
    id: 'cap',
    article: 'A–Z',
    title: 'Capitalization & Compounds',
    devanagari: 'बड़ा अक्षर नियम',
    hindiLabel: 'हर संज्ञा Capital से शुरू',
    endings: ['Every noun = Capital letter', 'Compound = LAST word gender', 'Plural = always die (Nom.)'],
    memoryTip: 'German capitalizes ALL nouns anywhere in a sentence. For joined words, only the last word sets the gender: Wasser + die Flasche = die Wasserflasche.',
    exampleGerman: 'die Wasserflasche',
    exampleDevanagari: 'डी वा-सर-फ़्ला-शे',
    exampleEnglish: 'the water bottle',
  },
];

export const NOUN_CASE_ARTICLE_TABLE: NounCaseArticleRow[] = [
  {
    id: 'masculine',
    genderLabel: 'Masculine (der)',
    hindiGender: 'पुल्लिंग',
    nominativeDef: 'der',
    nominativeIndef: 'ein',
    nominativeDevanagari: 'डेअ / आइन',
    nominativeExample: 'Der Mann trinkt Kaffee.',
    nominativeExampleEnglish: 'The man is drinking coffee. (Subject)',
    accusativeDef: 'den',
    accusativeIndef: 'einen',
    accusativeDevanagari: 'डेन / आइ-नन',
    accusativeChanged: true,
    accusativeExample: 'Ich sehe den Mann.',
    accusativeExampleEnglish: 'I see the man. (Direct Object: der → den!)',
    dativeDef: 'dem',
    dativeIndef: 'einem',
    dativeDevanagari: 'डेम / आइ-नम',
    dativeChanged: true,
    dativeExample: 'Ich helfe dem Mann.',
    dativeExampleEnglish: 'I help the man. (Indirect Object: der → dem!)',
  },
  {
    id: 'feminine',
    genderLabel: 'Feminine (die)',
    hindiGender: 'स्त्रीलिंग',
    nominativeDef: 'die',
    nominativeIndef: 'eine',
    nominativeDevanagari: 'डी / आइ-ने',
    nominativeExample: 'Die Frau liest ein Buch.',
    nominativeExampleEnglish: 'The woman is reading a book. (Subject)',
    accusativeDef: 'die',
    accusativeIndef: 'eine',
    accusativeDevanagari: 'डी / आइ-ने',
    accusativeChanged: false,
    accusativeExample: 'Ich kenne die Frau.',
    accusativeExampleEnglish: 'I know the woman. (No change in Accusative)',
    dativeDef: 'der',
    dativeIndef: 'einer',
    dativeDevanagari: 'डेअ / आइ-नर',
    dativeChanged: true,
    dativeExample: 'Ich danke der Frau.',
    dativeExampleEnglish: 'I thank the woman. (Dative: die → der!)',
  },
  {
    id: 'neuter',
    genderLabel: 'Neuter (das)',
    hindiGender: 'नपुंसकलिंग',
    nominativeDef: 'das',
    nominativeIndef: 'ein',
    nominativeDevanagari: 'डास / आइन',
    nominativeExample: 'Das Kind spielt im Garten.',
    nominativeExampleEnglish: 'The child is playing in the garden. (Subject)',
    accusativeDef: 'das',
    accusativeIndef: 'ein',
    accusativeDevanagari: 'डास / आइन',
    accusativeChanged: false,
    accusativeExample: 'Wir besuchen das Kind.',
    accusativeExampleEnglish: 'We visit the child. (No change in Accusative)',
    dativeDef: 'dem',
    dativeIndef: 'einem',
    dativeDevanagari: 'डेम / आइ-नम',
    dativeChanged: true,
    dativeExample: 'Ich gebe dem Kind ein Buch.',
    dativeExampleEnglish: 'I give the child a book. (Dative: das → dem!)',
  },
  {
    id: 'plural',
    genderLabel: 'Plural (die)',
    hindiGender: 'बहुवचन',
    nominativeDef: 'die',
    nominativeIndef: 'keine',
    nominativeDevanagari: 'डी / काइ-ने',
    nominativeExample: 'Die Freunde kommen heute.',
    nominativeExampleEnglish: 'The friends are coming today. (Subject)',
    accusativeDef: 'die',
    accusativeIndef: 'keine',
    accusativeDevanagari: 'डी / काइ-ने',
    accusativeChanged: false,
    accusativeExample: 'Ich treffe die Freunde.',
    accusativeExampleEnglish: 'I am meeting the friends. (No change)',
    dativeDef: 'den (+n)',
    dativeIndef: 'keinen (+n)',
    dativeDevanagari: 'डेन / काइ-नन',
    dativeChanged: true,
    dativeExample: 'Ich helfe den Freunden.',
    dativeExampleEnglish: 'I help the friends. (Dative Plural: die → den + -n on noun!)',
  },
];

export const NOUN_PRACTICE_WORDS: NounPracticeWord[] = [
  {
    id: 'tisch',
    article: 'der',
    singular: 'Tisch',
    plural: 'die Tische',
    devanagari: 'डेअ टिश',
    english: 'table',
    hindi: 'मेज़',
    ruleCue: 'Masculine → der Tisch (Nom.), den Tisch (Akk.), dem Tisch (Dat.)',
    sentenceGerman: 'Ich kaufe einen neuen Tisch.',
    sentenceDevanagari: 'इश्य काउ-फ़े आइ-नन नॉय-एन टिश।',
    sentenceEnglish: 'I am buying a new table.',
    sentenceHindi: 'मैं एक नई मेज़ खरीद रहा हूँ।',
  },
  {
    id: 'wohnung',
    article: 'die',
    singular: 'Wohnung',
    plural: 'die Wohnungen',
    devanagari: 'डी वो-नुंग',
    english: 'apartment',
    hindi: 'फ़्लैट / घर',
    ruleCue: 'Ends in -ung → always die',
    sentenceGerman: 'Die Wohnung hat drei helle Zimmer.',
    sentenceDevanagari: 'डी वो-नुंग हाट ड्राय हे-ले त्सि-मर।',
    sentenceEnglish: 'The apartment has three bright rooms.',
    sentenceHindi: 'फ़्लैट में तीन रोशन कमरे हैं।',
  },
  {
    id: 'buch',
    article: 'das',
    singular: 'Buch',
    plural: 'die Bücher',
    devanagari: 'डास बूख़',
    english: 'book',
    hindi: 'किताब',
    ruleCue: 'Neuter → das Buch (Nom./Akk.), dem Buch (Dat.)',
    sentenceGerman: 'Das Buch liegt auf dem Tisch.',
    sentenceDevanagari: 'डास बूख़ लीक्ट आउफ़ डेम टिश।',
    sentenceEnglish: 'The book is lying on the table.',
    sentenceHindi: 'किताब मेज़ पर रखी है।',
  },
  {
    id: 'freund',
    article: 'der',
    singular: 'Freund',
    plural: 'die Freunde',
    devanagari: 'डेअ फ़्रॉयन्ट',
    english: 'friend (male)',
    hindi: 'दोस्त',
    ruleCue: 'Male person → der Freund; Dative plural adds -n (den Freunden)',
    sentenceGerman: 'Ich helfe meinem Freund beim Umzug.',
    sentenceDevanagari: 'इश्य हेल-फ़े माइ-नम फ़्रॉयन्ट बाइम उम-त्सूग।',
    sentenceEnglish: 'I am helping my friend move house.',
    sentenceHindi: 'मैं अपने दोस्त की शिफ्टिंग में मदद कर रहा हूँ।',
  },
  {
    id: 'broetchen',
    article: 'das',
    singular: 'Brötchen',
    plural: 'die Brötchen',
    devanagari: 'डास ब्यॉअट-श्यन',
    english: 'bread roll',
    hindi: 'ब्रेड रोल',
    ruleCue: 'Ends in -chen → always das (plural stays identical!)',
    sentenceGerman: 'Morgens esse ich zwei frische Brötchen.',
    sentenceDevanagari: 'मोर-गन्स ए-से इश्य त्स्वाय फ़्रि-शे ब्यॉअट-श्यन।',
    sentenceEnglish: 'In the morning I eat two fresh bread rolls.',
    sentenceHindi: 'सुबह मैं दो ताज़ा ब्रेड रोल खाता हूँ।',
  },
  {
    id: 'zeitung',
    article: 'die',
    singular: 'Zeitung',
    plural: 'die Zeitungen',
    devanagari: 'डी त्साय-टुंग',
    english: 'newspaper',
    hindi: 'अख़बार',
    ruleCue: 'Ends in -ung → always die',
    sentenceGerman: 'Mein Vater liest jeden Morgen die Zeitung.',
    sentenceDevanagari: 'माइन फ़ा-टर लीस्ट ये-डन मोर-गन डी त्साय-टुंग।',
    sentenceEnglish: 'My father reads the newspaper every morning.',
    sentenceHindi: 'मेरे पिता हर सुबह अख़बार पढ़ते हैं।',
  },
];

export const PRONOUN_CASE_MATRIX: PronounCaseMatrixRow[] = [
  {
    id: 'ich',
    personLabel: '1st Singular (I)',
    nominative: {
      form: 'ich',
      spokenText: 'ich',
      devanagari: 'इश्य',
      english: 'I',
      hindi: 'मैं',
      changedFromNominative: false,
      exampleGerman: 'Ich lerne Deutsch.',
      exampleDevanagari: 'इश्य लेर-ने डॉय्च।',
      exampleEnglish: 'I am learning German.',
      exampleHindi: 'मैं जर्मन सीख रहा हूँ।',
    },
    accusative: {
      form: 'mich',
      spokenText: 'mich',
      devanagari: 'मिश्य',
      english: 'me',
      hindi: 'मुझे / मुझको',
      changedFromNominative: true,
      exampleGerman: 'Kannst du mich hören?',
      exampleDevanagari: 'कान्स्ट डू मिश्य ह्यॉ-रन?',
      exampleEnglish: 'Can you hear me?',
      exampleHindi: 'क्या तुम मुझे सुन सकते हो?',
    },
    dative: {
      form: 'mir',
      spokenText: 'mir',
      devanagari: 'मीअ',
      english: 'to me / for me',
      hindi: 'मुझे / मेरे लिए',
      changedFromNominative: true,
      exampleGerman: 'Kannst du mir helfen?',
      exampleDevanagari: 'कान्स्ट डू मीअ हेल-फ़न?',
      exampleEnglish: 'Can you help me?',
      exampleHindi: 'क्या तुम मेरी मदद कर सकते हो?',
    },
    possessiveBase: 'mein / meine',
    possessiveDevanagari: 'माइन / माइ-ने',
  },
  {
    id: 'du',
    personLabel: '2nd Singular (you, informal)',
    nominative: {
      form: 'du',
      spokenText: 'du',
      devanagari: 'डू',
      english: 'you (informal)',
      hindi: 'तुम / तू',
      changedFromNominative: false,
      exampleGerman: 'Du sprichst gut Deutsch.',
      exampleDevanagari: 'डू श्प्रिश्य्स्ट गूट डॉय्च।',
      exampleEnglish: 'You speak German well.',
      exampleHindi: 'तुम अच्छी जर्मन बोलते हो।',
    },
    accusative: {
      form: 'dich',
      spokenText: 'dich',
      devanagari: 'डिश्य',
      english: 'you (direct obj.)',
      hindi: 'तुम्हें / तुमको',
      changedFromNominative: true,
      exampleGerman: 'Ich sehe dich morgen.',
      exampleDevanagari: 'इश्य ज़े-ए डिश्य मोर-गन।',
      exampleEnglish: 'I will see you tomorrow.',
      exampleHindi: 'मैं तुम्हें कल मिलूँगा/देखूँगा।',
    },
    dative: {
      form: 'dir',
      spokenText: 'dir',
      devanagari: 'डीअ',
      english: 'to you / for you',
      hindi: 'तुम्हें / तुम्हारे लिए',
      changedFromNominative: true,
      exampleGerman: 'Ich helfe dir gern.',
      exampleDevanagari: 'इश्य हेल-फ़े डीअ गेर्न।',
      exampleEnglish: 'I gladly help you.',
      exampleHindi: 'मैं खुशी से तुम्हारी मदद करता हूँ।',
    },
    possessiveBase: 'dein / deine',
    possessiveDevanagari: 'डाइन / डाइ-ने',
  },
  {
    id: 'er',
    personLabel: '3rd Singular Masc. (he)',
    nominative: {
      form: 'er',
      spokenText: 'er',
      devanagari: 'एअ',
      english: 'he / it (masc.)',
      hindi: 'वह (पुल्लिंग)',
      changedFromNominative: false,
      exampleGerman: 'Er wohnt in Berlin.',
      exampleDevanagari: 'एअ वोन्ट इन बेर-लीन।',
      exampleEnglish: 'He lives in Berlin.',
      exampleHindi: 'वह बर्लिन में रहता है।',
    },
    accusative: {
      form: 'ihn',
      spokenText: 'ihn',
      devanagari: 'ईन',
      english: 'him / it (masc.)',
      hindi: 'उसे / उसको',
      changedFromNominative: true,
      exampleGerman: 'Ich kenne ihn gut.',
      exampleDevanagari: 'इश्य के-ने ईन गूट।',
      exampleEnglish: 'I know him well.',
      exampleHindi: 'मैं उसे अच्छे से जानता हूँ।',
    },
    dative: {
      form: 'ihm',
      spokenText: 'ihm',
      devanagari: 'ईम',
      english: 'to him / for him',
      hindi: 'उसे / उसके लिए',
      changedFromNominative: true,
      exampleGerman: 'Ich danke ihm sehr.',
      exampleDevanagari: 'इश्य डां-के ईम ज़ेअ।',
      exampleEnglish: 'I thank him very much.',
      exampleHindi: 'मैं उसका बहुत धन्यवाद करता हूँ।',
    },
    possessiveBase: 'sein / seine',
    possessiveDevanagari: 'ज़ाइन / ज़ाइ-ने',
  },
  {
    id: 'sie-she',
    personLabel: '3rd Singular Fem. (she)',
    nominative: {
      form: 'sie',
      spokenText: 'sie',
      devanagari: 'ज़ी',
      english: 'she / it (fem.)',
      hindi: 'वह (स्त्रीलिंग)',
      changedFromNominative: false,
      exampleGerman: 'Sie arbeitet im Krankenhaus.',
      exampleDevanagari: 'ज़ी आर-बाय-टेट इम क्रां-कन-हाउस।',
      exampleEnglish: 'She works in the hospital.',
      exampleHindi: 'वह अस्पताल में काम करती है।',
    },
    accusative: {
      form: 'sie',
      spokenText: 'sie',
      devanagari: 'ज़ी',
      english: 'her (same form)',
      hindi: 'उसे (स्त्रीलिंग)',
      changedFromNominative: false,
      exampleGerman: 'Ich frage sie heute.',
      exampleDevanagari: 'इश्य फ़्रा-गे ज़ी हॉय-टे।',
      exampleEnglish: 'I will ask her today.',
      exampleHindi: 'मैं आज उससे पूछूँगा।',
    },
    dative: {
      form: 'ihr',
      spokenText: 'ihr',
      devanagari: 'ईअ',
      english: 'to her / for her',
      hindi: 'उसे / उसके लिए (स्त्री.)',
      changedFromNominative: true,
      exampleGerman: 'Ich gebe ihr das Buch.',
      exampleDevanagari: 'इश्य गे-बे ईअ डास बूख़।',
      exampleEnglish: 'I give her the book.',
      exampleHindi: 'मैं उसे किताब देता हूँ।',
    },
    possessiveBase: 'ihr / ihre',
    possessiveDevanagari: 'ईअ / ई-रे',
  },
  {
    id: 'es',
    personLabel: '3rd Singular Neut. (it)',
    nominative: {
      form: 'es',
      spokenText: 'es',
      devanagari: 'एस',
      english: 'it (neuter)',
      hindi: 'यह / वह (नपुंसकलिंग)',
      changedFromNominative: false,
      exampleGerman: 'Es ist heute warm.',
      exampleDevanagari: 'एस इस्ट हॉय-टे वार्म।',
      exampleEnglish: 'It is warm today.',
      exampleHindi: 'आज मौसम गर्म है।',
    },
    accusative: {
      form: 'es',
      spokenText: 'es',
      devanagari: 'एस',
      english: 'it (same form)',
      hindi: 'इसे / इसको',
      changedFromNominative: false,
      exampleGerman: 'Ich kaufe es morgen.',
      exampleDevanagari: 'इश्य काउ-फ़े एस मोर-गन।',
      exampleEnglish: 'I will buy it tomorrow.',
      exampleHindi: 'मैं इसे कल खरीदूँगा।',
    },
    dative: {
      form: 'ihm',
      spokenText: 'ihm',
      devanagari: 'ईम',
      english: 'to it (same as er)',
      hindi: 'इसे / इसके लिए',
      changedFromNominative: true,
      exampleGerman: 'Das Spiel gefällt ihm.',
      exampleDevanagari: 'डास श्पील गे-फ़ेल्ट ईम।',
      exampleEnglish: 'It (the child) likes the game.',
      exampleHindi: 'उसे (बच्चे को) यह खेल पसंद है।',
    },
    possessiveBase: 'sein / seine',
    possessiveDevanagari: 'ज़ाइन / ज़ाइ-ने',
  },
  {
    id: 'wir',
    personLabel: '1st Plural (we)',
    nominative: {
      form: 'wir',
      spokenText: 'wir',
      devanagari: 'वीअ',
      english: 'we',
      hindi: 'हम',
      changedFromNominative: false,
      exampleGerman: 'Wir lernen zusammen.',
      exampleDevanagari: 'वीअ लेर-नन त्सु-ज़ा-मन।',
      exampleEnglish: 'We learn together.',
      exampleHindi: 'हम साथ मिलकर सीखते हैं।',
    },
    accusative: {
      form: 'uns',
      spokenText: 'uns',
      devanagari: 'उन्स',
      english: 'us',
      hindi: 'हमें / हमको',
      changedFromNominative: true,
      exampleGerman: 'Er besucht uns heute.',
      exampleDevanagari: 'एअ बे-ज़ूख़्ट उन्स हॉय-टे।',
      exampleEnglish: 'He is visiting us today.',
      exampleHindi: 'वह आज हमसे मिलने आ रहा है।',
    },
    dative: {
      form: 'uns',
      spokenText: 'uns',
      devanagari: 'उन्स',
      english: 'to us (same as Akk.)',
      hindi: 'हमें / हमारे लिए',
      changedFromNominative: true,
      exampleGerman: 'Sie hilft uns jeden Tag.',
      exampleDevanagari: 'ज़ी हिल्फ़्ट उन्स ये-डन टाग।',
      exampleEnglish: 'She helps us every day.',
      exampleHindi: 'वह हर दिन हमारी मदद करती है।',
    },
    possessiveBase: 'unser / unsere',
    possessiveDevanagari: 'उन-ज़र / उन-ज़े-रे',
  },
  {
    id: 'ihr',
    personLabel: '2nd Plural (you all, inf.)',
    nominative: {
      form: 'ihr',
      spokenText: 'ihr',
      devanagari: 'ईअ',
      english: 'you all (informal)',
      hindi: 'तुम सब / तुम लोग',
      changedFromNominative: false,
      exampleGerman: 'Ihr seid sehr nett.',
      exampleDevanagari: 'ईअ ज़ाइट ज़ेअ नेट।',
      exampleEnglish: 'You all are very nice.',
      exampleHindi: 'तुम सब बहुत अच्छे हो।',
    },
    accusative: {
      form: 'euch',
      spokenText: 'euch',
      devanagari: 'ऑयश्य',
      english: 'you all (direct obj.)',
      hindi: 'तुम सबको',
      changedFromNominative: true,
      exampleGerman: 'Ich sehe euch bald.',
      exampleDevanagari: 'इश्य ज़े-ए ऑयश्य बाल्ट।',
      exampleEnglish: 'I will see you all soon.',
      exampleHindi: 'मैं तुम सबसे जल्द मिलूँगा।',
    },
    dative: {
      form: 'euch',
      spokenText: 'euch',
      devanagari: 'ऑयश्य',
      english: 'to you all (same as Akk.)',
      hindi: 'तुम सबको / तुम्हारे लिए',
      changedFromNominative: true,
      exampleGerman: 'Ich danke euch allen.',
      exampleDevanagari: 'इश्य डां-के ऑयश्य आ-लन।',
      exampleEnglish: 'I thank you all.',
      exampleHindi: 'मैं तुम सबका धन्यवाद करता हूँ।',
    },
    possessiveBase: 'euer / eure',
    possessiveDevanagari: 'ऑय-अर / ऑय-रे',
  },
  {
    id: 'sie-they',
    personLabel: '3rd Plural (they)',
    nominative: {
      form: 'sie (pl.)',
      spokenText: 'sie',
      devanagari: 'ज़ी',
      english: 'they',
      hindi: 'वे / वे लोग',
      changedFromNominative: false,
      exampleGerman: 'Sie kommen aus Indien.',
      exampleDevanagari: 'ज़ी कॉ-मन आउस इन-डियन।',
      exampleEnglish: 'They come from India.',
      exampleHindi: 'वे भारत से हैं।',
    },
    accusative: {
      form: 'sie',
      spokenText: 'sie',
      devanagari: 'ज़ी',
      english: 'them (same form)',
      hindi: 'उन्हें / उनको',
      changedFromNominative: false,
      exampleGerman: 'Wir kennen sie gut.',
      exampleDevanagari: 'वीअ के-नन ज़ी गूट।',
      exampleEnglish: 'We know them well.',
      exampleHindi: 'हम उन्हें अच्छे से जानते हैं।',
    },
    dative: {
      form: 'ihnen',
      spokenText: 'ihnen',
      devanagari: 'ई-नन',
      english: 'to them',
      hindi: 'उन्हें / उनके लिए',
      changedFromNominative: true,
      exampleGerman: 'Wir schicken ihnen Fotos.',
      exampleDevanagari: 'वीअ शि-कन ई-नन फ़ो-टोस।',
      exampleEnglish: 'We send them photos.',
      exampleHindi: 'हम उन्हें फ़ोटो भेजते हैं।',
    },
    possessiveBase: 'ihr / ihre',
    possessiveDevanagari: 'ईअ / ई-रे',
  },
  {
    id: 'Sie-formal',
    personLabel: 'Formal (you, polite)',
    nominative: {
      form: 'Sie',
      spokenText: 'Sie',
      devanagari: 'ज़ी',
      english: 'you (formal)',
      hindi: 'आप',
      changedFromNominative: false,
      exampleGerman: 'Wie heißen Sie?',
      exampleDevanagari: 'वी हाय-सन ज़ी?',
      exampleEnglish: 'What is your name?',
      exampleHindi: 'आपका नाम क्या है?',
    },
    accusative: {
      form: 'Sie',
      spokenText: 'Sie',
      devanagari: 'ज़ी',
      english: 'you (formal, same)',
      hindi: 'आपको',
      changedFromNominative: false,
      exampleGerman: 'Ich verstehe Sie gut.',
      exampleDevanagari: 'इश्य फ़ेर-श्टे-ए ज़ी गूट।',
      exampleEnglish: 'I understand you well.',
      exampleHindi: 'मैं आपको अच्छे से समझता हूँ।',
    },
    dative: {
      form: 'Ihnen',
      spokenText: 'Ihnen',
      devanagari: 'ई-नन',
      english: 'to you (formal)',
      hindi: 'आपको / आपके लिए',
      changedFromNominative: true,
      exampleGerman: 'Wie geht es Ihnen?',
      exampleDevanagari: 'वी गेट एस ई-नन?',
      exampleEnglish: 'How are you (formal)?',
      exampleHindi: 'आप कैसे हैं?',
    },
    possessiveBase: 'Ihr / Ihre',
    possessiveDevanagari: 'ईअ / ई-रे',
  },
];

export const VERB_INFINITIVE_PATTERN_ROWS: VerbInfinitivePatternRow[] = [
  {
    pronoun: 'ich',
    pronounDevanagari: 'इश्य',
    ending: '-e',
    conjugatedForm: 'lerne',
    conjugatedDevanagari: 'लेर-ने',
    exampleGerman: 'Ich lerne Deutsch.',
    exampleEnglish: 'I learn German.',
    exampleHindi: 'मैं जर्मन सीखता हूँ।',
  },
  {
    pronoun: 'du',
    pronounDevanagari: 'डू',
    ending: '-st',
    conjugatedForm: 'lernst',
    conjugatedDevanagari: 'लेर्न्स्ट',
    exampleGerman: 'Du lernst schnell.',
    exampleEnglish: 'You learn fast.',
    exampleHindi: 'तुम जल्दी सीखते हो।',
  },
  {
    pronoun: 'er / sie / es',
    pronounDevanagari: 'एअ / ज़ी / एस',
    ending: '-t',
    conjugatedForm: 'lernt',
    conjugatedDevanagari: 'लेर्न्ट',
    exampleGerman: 'Er lernt jeden Tag.',
    exampleEnglish: 'He learns every day.',
    exampleHindi: 'वह हर दिन सीखता है।',
  },
  {
    pronoun: 'wir',
    pronounDevanagari: 'वीअ',
    ending: '-en (Infinitive)',
    conjugatedForm: 'lernen',
    conjugatedDevanagari: 'लेर-नन',
    exampleGerman: 'Wir lernen zusammen.',
    exampleEnglish: 'We learn together.',
    exampleHindi: 'हम साथ सीखते हैं।',
  },
  {
    pronoun: 'ihr',
    pronounDevanagari: 'ईअ',
    ending: '-t',
    conjugatedForm: 'lernt',
    conjugatedDevanagari: 'लेर्न्ट',
    exampleGerman: 'Ihr lernt im Kurs.',
    exampleEnglish: 'You all learn in class.',
    exampleHindi: 'तुम सब क्लास में सीखते हो।',
  },
  {
    pronoun: 'sie / Sie',
    pronounDevanagari: 'ज़ी',
    ending: '-en (Infinitive)',
    conjugatedForm: 'lernen',
    conjugatedDevanagari: 'लेर-नन',
    exampleGerman: 'Sie lernen sehr gut.',
    exampleEnglish: 'You (formal) / They learn very well.',
    exampleHindi: 'आप / वे बहुत अच्छे से सीखते हैं।',
  },
];

export const VERB_CASE_COMPARISON_ROWS: VerbCaseComparisonRow[] = [
  // NOMINATIVE VERBS
  {
    id: 'sein',
    infinitive: 'sein',
    infinitiveDevanagari: 'ज़ाइन',
    english: 'to be',
    hindi: 'होना',
    caseType: 'nominative',
    caseLabel: 'Nominative',
    conjugationShort: 'ich bin · du bist · er ist · wir sind',
    pronounShift: 'No change (ich / du / er / sie)',
    articleShift: 'der / die / das stay Nominative',
    pronounImpactNote: 'Linking verb: both sides stay Nominative — never use mich/mir after sein.',
    exampleGerman: 'Er ist ein guter Lehrer.',
    exampleDevanagari: 'एअ इस्ट आइन गू-टर ले-रर।',
    exampleEnglish: 'He is a good teacher.',
    exampleHindi: 'वह एक अच्छे शिक्षक हैं।',
    highlightedToken: 'Er',
  },
  {
    id: 'heissen',
    infinitive: 'heißen',
    infinitiveDevanagari: 'हाय-सन',
    english: 'to be called',
    hindi: 'नाम होना',
    caseType: 'nominative',
    caseLabel: 'Nominative',
    conjugationShort: 'ich heiße · du heißt · er heißt · wir heißen',
    pronounShift: 'No change (ich / du / Sie)',
    articleShift: 'Nominative subject only',
    pronounImpactNote: 'Takes a Nominative pronoun (ich, du, Sie) + name.',
    exampleGerman: 'Ich heiße Rahul und wie heißen Sie?',
    exampleDevanagari: 'इश्य हाय-से राहुल उन्ट वी हाय-सन ज़ी?',
    exampleEnglish: 'My name is Rahul and what is your name?',
    exampleHindi: 'मेरा नाम राहुल है और आपका नाम क्या है?',
    highlightedToken: 'Sie',
  },
  {
    id: 'werden',
    infinitive: 'werden',
    infinitiveDevanagari: 'वेर-डन',
    english: 'to become',
    hindi: 'बनना',
    caseType: 'nominative',
    caseLabel: 'Nominative',
    conjugationShort: 'ich werde · du wirst · er wird · wir werden',
    pronounShift: 'No change (ich / du / sie)',
    articleShift: 'der / ein stay Nominative',
    pronounImpactNote: 'Like sein, keeps the predicate noun in Nominative (ein Arzt, not einen Arzt).',
    exampleGerman: 'Sie wird eine tolle Ärztin.',
    exampleDevanagari: 'ज़ी विर्ट आइ-ने टॉ-ले एर्त्स-टिन।',
    exampleEnglish: 'She is becoming a great doctor.',
    exampleHindi: 'वह एक बेहतरीन डॉक्टर बन रही है।',
    highlightedToken: 'Sie',
  },

  // ACCUSATIVE VERBS
  {
    id: 'haben',
    infinitive: 'haben',
    infinitiveDevanagari: 'हा-बन',
    english: 'to have',
    hindi: 'पास होना',
    caseType: 'accusative',
    caseLabel: 'Accusative',
    conjugationShort: 'ich habe · du hast · er hat · wir haben',
    pronounShift: 'er → ihn · ich → mich · du → dich',
    articleShift: 'der → den · ein → einen (only masc.!)',
    pronounImpactNote: 'Always Accusative! Masculine nouns shift der → den and ein → einen.',
    exampleGerman: 'Ich habe einen Bruder in München.',
    exampleDevanagari: 'इश्य हा-बे आइ-नन ब्रू-डर इन म्यून-श्यन।',
    exampleEnglish: 'I have a brother in Munich.',
    exampleHindi: 'मेरा एक भाई म्यूनिख में है।',
    highlightedToken: 'einen',
  },
  {
    id: 'sehen',
    infinitive: 'sehen',
    infinitiveDevanagari: 'ज़े-एन',
    english: 'to see',
    hindi: 'देखना',
    caseType: 'accusative',
    caseLabel: 'Accusative',
    conjugationShort: 'ich sehe · du siehst · er sieht · wir sehen',
    pronounShift: 'du → dich · er → ihn · ich → mich',
    articleShift: 'der → den · ein → einen',
    pronounImpactNote: 'The person you see is the direct object → Accusative (dich, ihn, mich).',
    exampleGerman: 'Ich sehe dich morgen am Bahnhof.',
    exampleDevanagari: 'इश्य ज़े-ए डिश्य मोर-गन आम बान-होफ़।',
    exampleEnglish: 'I will see you tomorrow at the station.',
    exampleHindi: 'मैं तुम्हें कल स्टेशन पर मिलूँगा।',
    highlightedToken: 'dich',
  },
  {
    id: 'fragen',
    infinitive: 'fragen',
    infinitiveDevanagari: 'फ़्रा-गन',
    english: 'to ask',
    hindi: 'पूछना',
    caseType: 'accusative',
    caseLabel: 'Accusative',
    conjugationShort: 'ich frage · du fragst · er fragt · wir fragen',
    pronounShift: 'er → ihn · du → dich · wir → uns',
    articleShift: 'der → den · ein → einen',
    pronounImpactNote: 'Watch out! "fragen" takes Accusative (Ich frage ihn), while "antworten" takes Dative (Ich antworte ihm)!',
    exampleGerman: 'Wir fragen ihn nach dem Weg.',
    exampleDevanagari: 'वीअ फ़्रा-गन ईन नाख़ डेम वेग।',
    exampleEnglish: 'We ask him for the way.',
    exampleHindi: 'हम उससे रास्ता पूछते हैं।',
    highlightedToken: 'ihn',
  },
  {
    id: 'kennen',
    infinitive: 'kennen',
    infinitiveDevanagari: 'के-नन',
    english: 'to know (a person/place)',
    hindi: 'पहचानना / जानना',
    caseType: 'accusative',
    caseLabel: 'Accusative',
    conjugationShort: 'ich kenne · du kennst · er kennt · wir kennen',
    pronounShift: 'er → ihn · ihr → euch · ich → mich',
    articleShift: 'der → den',
    pronounImpactNote: 'Direct object pronoun shifts: er → ihn, ich → mich, ihr → euch.',
    exampleGerman: 'Kennst du ihn schon lange?',
    exampleDevanagari: 'केन्स्ट डू ईन शोन लां-गे?',
    exampleEnglish: 'Have you known him for a long time?',
    exampleHindi: 'क्या तुम उसे बहुत समय से जानते हो?',
    highlightedToken: 'ihn',
  },
  {
    id: 'hoeren',
    infinitive: 'hören',
    infinitiveDevanagari: 'ह्यॉ-रन',
    english: 'to hear / listen',
    hindi: 'सुनना',
    caseType: 'accusative',
    caseLabel: 'Accusative',
    conjugationShort: 'ich höre · du hörst · er hört · wir hören',
    pronounShift: 'ich → mich · du → dich · wir → uns',
    articleShift: 'der → den',
    pronounImpactNote: 'Who do you hear? Accusative pronoun: mich, dich, ihn, uns.',
    exampleGerman: 'Kannst du mich gut hören?',
    exampleDevanagari: 'कान्स्ट डू मिश्य गूट ह्यॉ-रन?',
    exampleEnglish: 'Can you hear me well?',
    exampleHindi: 'क्या तुम मुझे अच्छे से सुन सकते हो?',
    highlightedToken: 'mich',
  },
  {
    id: 'kaufen',
    infinitive: 'kaufen',
    infinitiveDevanagari: 'काउ-फ़न',
    english: 'to buy',
    hindi: 'खरीदना',
    caseType: 'accusative',
    caseLabel: 'Accusative',
    conjugationShort: 'ich kaufe · du kaufst · er kauft · wir kaufen',
    pronounShift: 'es → es · er (der Tisch) → ihn',
    articleShift: 'der → den · ein → einen',
    pronounImpactNote: 'The item bought is Accusative: "der Mantel" becomes "den Mantel" or pronoun "ihn".',
    exampleGerman: 'Ich kaufe den Kaffee und trinke ihn.',
    exampleDevanagari: 'इश्य काउ-फ़े डेन का-फ़े उन्ट ट्रिं-के ईन।',
    exampleEnglish: 'I buy the coffee and drink it.',
    exampleHindi: 'मैं कॉफ़ी खरीदता हूँ और उसे पीता हूँ।',
    highlightedToken: 'ihn',
  },

  // DATIVE VERBS
  {
    id: 'helfen',
    infinitive: 'helfen',
    infinitiveDevanagari: 'हेल-फ़न',
    english: 'to help',
    hindi: 'मदद करना',
    caseType: 'dative',
    caseLabel: 'Dative',
    conjugationShort: 'ich helfe · du hilfst · er hilft · wir helfen',
    pronounShift: 'ich → mir · du → dir · er → ihm · sie → ihr',
    articleShift: 'der/das → dem · die → der · Pl. → den (+n)',
    pronounImpactNote: 'Classic A1 Dative verb! NEVER say "Ich helfe dich" — ALWAYS say "Ich helfe dir" / "Hilf mir!".',
    exampleGerman: 'Ich helfe dir gern bei Deutsch.',
    exampleDevanagari: 'इश्य हेल-फ़े डीअ गेर्न बाय डॉय्च।',
    exampleEnglish: 'I gladly help you with German.',
    exampleHindi: 'मैं जर्मन में खुशी से तुम्हारी मदद करता हूँ।',
    highlightedToken: 'dir',
  },
  {
    id: 'danken',
    infinitive: 'danken',
    infinitiveDevanagari: 'डां-कन',
    english: 'to thank',
    hindi: 'धन्यवाद देना',
    caseType: 'dative',
    caseLabel: 'Dative',
    conjugationShort: 'ich danke · du dankst · er dankt · wir danken',
    pronounShift: 'du → dir · Sie → Ihnen · ihr → euch',
    articleShift: 'der/das → dem · die → der',
    pronounImpactNote: 'Always takes Dative: "Ich danke dir" (informal) or "Ich danke Ihnen" (formal).',
    exampleGerman: 'Ich danke Ihnen für Ihre Hilfe.',
    exampleDevanagari: 'इश्य डां-के ई-नन फ़्यूअ ई-रे हिल-फ़े।',
    exampleEnglish: 'I thank you (formal) for your help.',
    exampleHindi: 'आपकी मदद के लिए मैं आपका धन्यवाद करता हूँ।',
    highlightedToken: 'Ihnen',
  },
  {
    id: 'gefallen',
    infinitive: 'gefallen',
    infinitiveDevanagari: 'गे-फ़ा-लन',
    english: 'to please / to like',
    hindi: 'पसंद आना',
    caseType: 'dative',
    caseLabel: 'Dative',
    conjugationShort: 'es gefällt · sie gefallen (matches thing!)',
    pronounShift: 'ich → mir · er → ihm · sie → ihr',
    articleShift: 'Person who likes = Dative',
    pronounImpactNote: 'Literally "The city pleases to me" → "Die Stadt gefällt mir" (mir = Dative!).',
    exampleGerman: 'Die Stadt gefällt mir sehr gut.',
    exampleDevanagari: 'डी श्टाट गे-फ़ेल्ट मीअ ज़ेअ गूट।',
    exampleEnglish: 'I like the city very much.',
    exampleHindi: 'मुझे यह शहर बहुत पसंद है।',
    highlightedToken: 'mir',
  },
  {
    id: 'gehoeren',
    infinitive: 'gehören',
    infinitiveDevanagari: 'गे-ह्यॉ-रन',
    english: 'to belong to',
    hindi: 'का होना (मालिकाना)',
    caseType: 'dative',
    caseLabel: 'Dative',
    conjugationShort: 'es gehört · sie gehören',
    pronounShift: 'er → ihm · sie → ihr · wir → uns',
    articleShift: 'der/das → dem · die → der',
    pronounImpactNote: 'Owner is ALWAYS in Dative: "Wem gehört das?" → "Das gehört ihm / ihr."',
    exampleGerman: 'Das neue Auto gehört ihr.',
    exampleDevanagari: 'डास नॉय-ए आउ-टो गे-ह्यॉअर्ट ईअ।',
    exampleEnglish: 'The new car belongs to her.',
    exampleHindi: 'नई कार उसकी है।',
    highlightedToken: 'ihr',
  },
  {
    id: 'antworten',
    infinitive: 'antworten',
    infinitiveDevanagari: 'आन्ट-वोर-टन',
    english: 'to answer / reply',
    hindi: 'जवाब देना',
    caseType: 'dative',
    caseLabel: 'Dative',
    conjugationShort: 'ich antworte · du antwortest · er antwortet',
    pronounShift: 'ich → mir · er → ihm · sie (pl.) → ihnen',
    articleShift: 'der/das → dem · die → der',
    pronounImpactNote: 'Opposite of fragen (Akk.): antworten ALWAYS requires a Dative pronoun (mir, ihm, ihnen).',
    exampleGerman: 'Bitte antworte mir heute noch.',
    exampleDevanagari: 'बि-टे आन्ट-वोर-टे मीअ हॉय-टे नॉख़।',
    exampleEnglish: 'Please reply to me today.',
    exampleHindi: 'कृपया आज ही मुझे जवाब दें।',
    highlightedToken: 'mir',
  },

  // DATIVE + ACCUSATIVE (TWO-OBJECT VERBS)
  {
    id: 'geben',
    infinitive: 'geben',
    infinitiveDevanagari: 'गे-बन',
    english: 'to give',
    hindi: 'देना',
    caseType: 'dative-accusative',
    caseLabel: 'Dative + Accusative',
    conjugationShort: 'ich gebe · du gibst · er gibt · wir geben',
    pronounShift: 'Person = Dative (dir/ihm/ihr) + Thing = Accusative',
    articleShift: 'Person (dem/der) + Thing (den/die/das)',
    pronounImpactNote: 'Receiver is Dative ("dir") and the thing given is Accusative ("den Schlüssel").',
    exampleGerman: 'Ich gebe dir morgen den Schlüssel.',
    exampleDevanagari: 'इश्य गे-बे डीअ मोर-गन डेन श्ल्यू-सल।',
    exampleEnglish: 'I will give you the key tomorrow.',
    exampleHindi: 'मैं तुम्हें कल चाबी दूँगा।',
    highlightedToken: 'dir',
  },
  {
    id: 'schicken',
    infinitive: 'schicken',
    infinitiveDevanagari: 'शि-कन',
    english: 'to send',
    hindi: 'भेजना',
    caseType: 'dative-accusative',
    caseLabel: 'Dative + Accusative',
    conjugationShort: 'ich schicke · du schickst · er schickt · wir schicken',
    pronounShift: 'Person = Dative (mir/ihnen/Ihnen) + Thing = Accusative',
    articleShift: 'Person (Dative) + Item sent (Accusative)',
    pronounImpactNote: 'Who receives it takes Dative (mir, ihnen, Ihnen); what is sent takes Accusative (eine Nachricht).',
    exampleGerman: 'Er schickt mir eine Nachricht.',
    exampleDevanagari: 'एअ शिक्ट मीअ आइ-ने नाख़-रिश्य्ट।',
    exampleEnglish: 'He sends me a message.',
    exampleHindi: 'वह मुझे एक संदेश भेजता है।',
    highlightedToken: 'mir',
  },
];

export function cleanGrammarSpokenText(raw: string): string {
  return raw
    .replace(/\([^)]*\)/g, '')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function filterVerbCaseRows(
  rows: VerbCaseComparisonRow[],
  caseFilter: 'all' | GrammarCaseType,
  searchQuery: string,
): VerbCaseComparisonRow[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return rows.filter((row) => {
    if (caseFilter !== 'all' && row.caseType !== caseFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = [
      row.infinitive,
      row.english,
      row.hindi,
      row.caseLabel,
      row.pronounShift,
      row.exampleGerman,
      row.exampleEnglish,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function findPronounMatrixRow(
  rows: PronounCaseMatrixRow[],
  id: string,
): PronounCaseMatrixRow {
  return rows.find((row) => row.id === id) ?? rows[0];
}

export function getCaseCounts(rows: VerbCaseComparisonRow[]): Record<'all' | GrammarCaseType, number> {
  return {
    all: rows.length,
    nominative: rows.filter((r) => r.caseType === 'nominative').length,
    accusative: rows.filter((r) => r.caseType === 'accusative').length,
    dative: rows.filter((r) => r.caseType === 'dative').length,
    'dative-accusative': rows.filter((r) => r.caseType === 'dative-accusative').length,
  };
}
