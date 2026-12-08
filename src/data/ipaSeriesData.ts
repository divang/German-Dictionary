export type IpaVideoCategory = 'vowels' | 'consonants' | 'ipa-theory' | 'spelling-rules';

export interface IpaPracticeDrill {
  german: string;
  ipa: string;
  devanagari: string;
  english: string;
  mouthTip: string;
}

export interface IpaSeriesVideo {
  lessonNumber: number;
  videoId: string;
  title: string;
  channel: string;
  category: IpaVideoCategory;
  featuredRequested?: boolean;
  focusSummary: string;
  targetSymbols: string[];
  keyTakeaways: string[];
  practiceDrills: IpaPracticeDrill[];
}

export type IpaSoundGroup = 'vowels' | 'umlauts-diphthongs' | 'consonants';

export interface GermanIpaSoundItem {
  symbol: string;
  group: IpaSoundGroup;
  name: string;
  spellings: string;
  hindiAnchor: string;
  mouthCue: string;
  exampleGerman: string;
  exampleIpa: string;
  exampleDevanagari: string;
  exampleEnglish: string;
}

export interface MinimalPairDrill {
  id: string;
  contrastTitle: string;
  ipaPair: string;
  whyItMatters: string;
  wordA: {
    german: string;
    ipa: string;
    devanagari: string;
    english: string;
  };
  wordB: {
    german: string;
    ipa: string;
    devanagari: string;
    english: string;
  };
}

export const IPA_VIDEO_CATEGORIES: { id: IpaVideoCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Lectures' },
  { id: 'vowels', label: 'German Vowels' },
  { id: 'consonants', label: 'German Consonants' },
  { id: 'ipa-theory', label: 'IPA Chart Mechanics' },
  { id: 'spelling-rules', label: 'Spelling → IPA' },
];

export const IPA_SERIES_VIDEOS: IpaSeriesVideo[] = [
  {
    lessonNumber: 1,
    videoId: 'Oq3uRvwgbr0',
    title: 'German Vowels Lecture - Phonetics/IPA Vowel Tutorial for Beginners',
    channel: 'German with a Linguist',
    category: 'vowels',
    featuredRequested: true,
    focusSummary:
      'Complete linguistic breakdown of the German IPA vowel trapezoid: long/tense vs. short/lax vowel pairs, tongue height, front-to-back placement, and rounded front umlauts.',
    targetSymbols: ['/iː/', '/ɪ/', '/yː/', '/ʏ/', '/eː/', '/ɛ/', '/øː/', '/œ/', '/uː/', '/ʊ/', '/oː/', '/ɔ/'],
    keyTakeaways: [
      'Every German vowel comes in a tense (long) vs. lax (short) pair — not just longer duration, but a noticeably tighter tongue position.',
      'Front rounded vowels /yː/ (ü) and /øː/ (ö) keep your tongue forward like Hindi ई/ए while your lips round tightly like ऊ/ओ.',
      'A single consonant after a vowel usually signals a LONG tense vowel (Beet /beːt/), while double consonants force a SHORT lax vowel (Bett /bɛt/).',
      'Always keep long German vowels pure — never let /eː/ or /oː/ glide upward like English "ay" or "oh".',
    ],
    practiceDrills: [
      {
        german: 'Biene',
        ipa: '/ˈbiːnə/',
        devanagari: 'बी-ने',
        english: 'bee (long tense /iː/)',
        mouthTip: 'High, tense front tongue + wide lips, like a crisp long ई.',
      },
      {
        german: 'bin',
        ipa: '/bɪn/',
        devanagari: 'बिन',
        english: 'am (short lax /ɪ/)',
        mouthTip: 'Relaxed, lower tongue — short crisp इ.',
      },
      {
        german: 'Tür',
        ipa: '/tyːɐ̯/',
        devanagari: 'ट्यूअ',
        english: 'door (long rounded /yː/)',
        mouthTip: 'Say ई with your tongue while holding tight ऊ lips.',
      },
      {
        german: 'schön',
        ipa: '/ʃøːn/',
        devanagari: 'श्यॉन',
        english: 'beautiful (long rounded /øː/)',
        mouthTip: 'Say ए with your tongue while rounding lips like ओ.',
      },
      {
        german: 'Sohn',
        ipa: '/zoːn/',
        devanagari: 'ज़ोन',
        english: 'son (long pure /oː/)',
        mouthTip: 'Pure steady ओ with tight round lips — no glide at the end.',
      },
    ],
  },
  {
    lessonNumber: 2,
    videoId: 'mzrLZi6fipA',
    title: 'German Pronunciation Video 1: The German Consonants and the IPA',
    channel: 'Fluent Forever',
    category: 'consonants',
    featuredRequested: true,
    focusSummary:
      'Step-by-step IPA training for every German consonant sound: uvular R (/ʁ/), Ich-Laut (/ç/) vs. Ach-Laut (/x/), aspirated stops, affricates (/ts/, /pf/), and final devoicing.',
    targetSymbols: ['/ʁ/', '/ç/', '/x/', '/ʃ/', '/z/', '/ts/', '/pf/', '/v/', '/ŋ/'],
    keyTakeaways: [
      'German /ç/ (ich) is made by raising the middle of your tongue toward the hard palate — like whispering a sharp "h" before "you" (ह्य/श्य).',
      'German /x/ (ach) moves further back to the soft palate/uvula — identical to the Hindi/Urdu ख़ in ख़बर.',
      'German /ʁ/ is voiced at the back of the throat (uvula), never rolled at the tongue tip like Hindi र.',
      'Final-obstruent devoicing (Auslautverhärtung): b, d, g at the end of a word sound like p, t, k (Tag → /taːk/, Hund → /hʊnt/).',
    ],
    practiceDrills: [
      {
        german: 'ich',
        ipa: '/ɪç/',
        devanagari: 'इश्य',
        english: 'I (front palatal /ç/)',
        mouthTip: 'Tongue raised near hard palate, light airy friction — never "ish" or "ik".',
      },
      {
        german: 'Buch',
        ipa: '/buːx/',
        devanagari: 'बूख़',
        english: 'book (back velar/uvular /x/)',
        mouthTip: 'Back-of-throat friction exactly like Hindi ख़ after a/o/u.',
      },
      {
        german: 'rot',
        ipa: '/ʁoːt/',
        devanagari: 'ऱोट',
        english: 'red (uvular /ʁ/)',
        mouthTip: 'Gentle gargle/friction at the back of the throat (soft ग़/ख़).',
      },
      {
        german: 'Zeit',
        ipa: '/tsaɪ̯t/',
        devanagari: 'त्साइट',
        english: 'time (affricate /ts/)',
        mouthTip: 'Always pronounce German z as sharp त्स (like "ts" in cats).',
      },
      {
        german: 'Pferd',
        ipa: '/pfeːɐ̯t/',
        devanagari: 'प्फ़ेअट',
        english: 'horse (affricate /pf/ + final /t/)',
        mouthTip: 'Close lips for प and immediately release into फ़; final d devoices to ट.',
      },
    ],
  },
  {
    lessonNumber: 3,
    videoId: 'tpR5GdKXpGc',
    title: 'Vowel Pronunciation Tutorial • IPA (International Phonetic Alphabet) Vowels',
    channel: 'polýMATHY',
    category: 'ipa-theory',
    featuredRequested: true,
    focusSummary:
      'Universal articulatory masterclass on reading the entire IPA vowel chart by exact tongue height (close → open), backness (front → back), and lip rounding — unlocking German umlauts permanently.',
    targetSymbols: ['/i/', '/y/', '/e/', '/ø/', '/ɛ/', '/œ/', '/u/', '/o/', '/ɔ/', '/a/', '/ə/'],
    keyTakeaways: [
      'The IPA vowel chart is literally a side-view map of your mouth: left = front of tongue, right = back, top = high tongue, bottom = open jaw.',
      'Every dot on the chart comes in a pair: left symbol = unrounded lips (e.g. /i/, /e/), right symbol = rounded lips (e.g. /y/, /ø/).',
      'Mastering the /i/ → /y/ and /e/ → /ø/ lip-rounding toggle gives you native German ü and ö immediately.',
      'The central unstressed schwa /ə/ (as in bitte, Schule, machen) sits dead center with a completely relaxed tongue and jaw.',
    ],
    practiceDrills: [
      {
        german: 'Miete',
        ipa: '/ˈmiːtə/',
        devanagari: 'मी-टे',
        english: 'rent (front close unrounded /iː/ + schwa /ə/)',
        mouthTip: 'Spread lips for /iː/, then fully relax jaw on final -e (/ə/).',
      },
      {
        german: 'müde',
        ipa: '/ˈmyːdə/',
        devanagari: 'म्यू-डे',
        english: 'tired (front close rounded /yː/)',
        mouthTip: 'Exact same tongue spot as Miete, only round your lips tightly.',
      },
      {
        german: 'lesen',
        ipa: '/ˈleːzn̩/',
        devanagari: 'ले-ज़न',
        english: 'to read (front close-mid unrounded /eː/)',
        mouthTip: 'Keep tongue high-mid and lips unrounded.',
      },
      {
        german: 'lösen',
        ipa: '/ˈløːzn̩/',
        devanagari: 'ल्यॉ-ज़न',
        english: 'to solve (front close-mid rounded /øː/)',
        mouthTip: 'Keep the exact /eː/ tongue position of lesen and round your lips.',
      },
      {
        german: 'bitte',
        ipa: '/ˈbɪtə/',
        devanagari: 'बि-टे',
        english: 'please (lax /ɪ/ + central schwa /ə/)',
        mouthTip: 'Final -e is never a strong "ay" — keep it a soft neutral schwa.',
      },
    ],
  },
  {
    lessonNumber: 4,
    videoId: 'kEHfUKJ_yms',
    title: 'German Pronunciation Video 2: The German Vowels and the IPA',
    channel: 'Fluent Forever',
    category: 'vowels',
    focusSummary:
      'Direct Part 2 of the Fluent Forever German IPA series: contrasts every long/short German vowel pair, umlauts (ä, ö, ü), and the three German diphthongs (/aɪ̯/, /aʊ̯/, /ɔʏ̯/).',
    targetSymbols: ['/aː/', '/a/', '/ɛː/', '/aɪ̯/', '/aʊ̯/', '/ɔʏ̯/', '/yː/', '/ʏ/', '/øː/', '/œ/'],
    keyTakeaways: [
      'German has only 3 core diphthongs: ei/ai → /aɪ̯/ (आइ), au → /aʊ̯/ (आउ), and eu/äu → /ɔʏ̯/ (ऑय).',
      'Watch short /œ/ (Hölle, zwölf) vs. long /øː/ (Höhle, schön) — short /œ/ opens your jaw slightly more.',
      'Watch short /ʏ/ (Mütter, Glück) vs. long /yː/ (Bücher, über) — short /ʏ/ relaxes the tongue slightly downward.',
      'Long /aː/ (Staat) and short /a/ (Stadt) share nearly the same open mouth shape; length alone separates the meaning.',
    ],
    practiceDrills: [
      {
        german: 'Haus',
        ipa: '/haʊ̯s/',
        devanagari: 'हाउस',
        english: 'house (diphthong /aʊ̯/)',
        mouthTip: 'Smooth glide from open आ into rounded उ.',
      },
      {
        german: 'Häuser',
        ipa: '/ˈhɔʏ̯zɐ/',
        devanagari: 'हॉय-ज़अ',
        english: 'houses (diphthong /ɔʏ̯/ + vocalized R /ɐ/)',
        mouthTip: 'äu and eu always make the exact same ऑय (/ɔʏ̯/) sound.',
      },
      {
        german: 'Glück',
        ipa: '/ɡlʏk/',
        devanagari: 'ग्ल्यूक',
        english: 'luck / happiness (short lax /ʏ/)',
        mouthTip: 'Quick, relaxed rounded front vowel before double consonant ck.',
      },
      {
        german: 'zwölf',
        ipa: '/tsvœlf/',
        devanagari: 'त्स्वॉल्फ़',
        english: 'twelve (short lax /œ/)',
        mouthTip: 'Slightly wider jaw than long ö, clipped short before lf.',
      },
    ],
  },
  {
    lessonNumber: 5,
    videoId: 'Pg2NMEONKxk',
    title: 'German Pronunciation Video 3: The German Spelling System',
    channel: 'Fluent Forever',
    category: 'spelling-rules',
    focusSummary:
      'Direct Part 3 of the Fluent Forever German IPA series: decodes how German orthography maps predictably to IPA — silent h, ie vs. ei, sp/st, -ig, v/w, and double consonants.',
    targetSymbols: ['/iː/', '/aɪ̯/', '/ʃp/', '/ʃt/', '/ɪç/', '/f/', '/v/', '/z/'],
    keyTakeaways: [
      'Silent h (Dehnungs-h) after a vowel (Bahnhof, wohnen, Lehrer) is never spoken — it signals that the vowel before it is LONG.',
      'ie is always long /iː/ (ई — Liebe, Bier), while ei is always /aɪ̯/ (आइ — mein, Wein).',
      'At the start of a word or stem, sp → /ʃp/ (श्प — Sport) and st → /ʃt/ (श्ट — Straße).',
      'Ending -ig is pronounced like -ich (/ɪç/) in standard German: zwanzig → /ˈtsvantsɪç/, wichtig → /ˈvɪçtɪç/.',
    ],
    practiceDrills: [
      {
        german: 'Bahnhof',
        ipa: '/ˈbaːnhoːf/',
        devanagari: 'बान-होफ़',
        english: 'train station (silent h lengthens /aː/)',
        mouthTip: 'First h is silent (stretches आ); second h starts a new syllable and is pronounced.',
      },
      {
        german: 'Straße',
        ipa: '/ˈʃtʁaːsə/',
        devanagari: 'श्ट्रा-से',
        english: 'street (st- → /ʃt/, ß keeps vowel long)',
        mouthTip: 'Start with श्ट, hold long आ before ß.',
      },
      {
        german: 'zwanzig',
        ipa: '/ˈtsvantsɪç/',
        devanagari: 'त्स्वान-त्सिश्य',
        english: 'twenty (final -ig → /ɪç/)',
        mouthTip: 'Standard pronunciation softens final -ig into soft ich-sound /ɪç/.',
      },
      {
        german: 'Vater',
        ipa: '/ˈfaːtɐ/',
        devanagari: 'फ़ा-टअ',
        english: 'father (German v → /f/, final -er → /ɐ/)',
        mouthTip: 'Native German v sounds like फ़ (/f/), while w sounds like व (/v/).',
      },
    ],
  },
  {
    lessonNumber: 6,
    videoId: 'olM1mm66YPw',
    title: 'Consonant Pronunciation Tutorial • IPA (International Phonetic Alphabet) Consonants',
    channel: 'polýMATHY',
    category: 'ipa-theory',
    focusSummary:
      'Complete articulatory guide to the IPA consonant table: place of articulation (bilabial → uvular → glottal), manner (plosives, fricatives, nasals, approximants), and voicing pairs.',
    targetSymbols: ['/p b/', '/t d/', '/k ɡ/', '/f v/', '/s z/', '/ç/', '/x/', '/ʁ/', '/ʔ/'],
    keyTakeaways: [
      'Every IPA consonant is defined by 3 coordinates: Voicing (throat vibrates or not), Place (where tongue/lips meet), and Manner (airflow shape).',
      'German uses the glottal stop /ʔ/ (Knacklaut) before word-initial vowels — making "ein Apfel" /aɪ̯n ˈʔapfl̩/ crisp and separated, unlike linked English.',
      'Feel your throat to distinguish voiceless /s/ (स in Haus) from voiced /z/ (ज़ in Sonne).',
      'Palatal /ç/ (ich) sits directly in front of velar/uvular /x/ (ach) on the IPA consonant grid.',
    ],
    practiceDrills: [
      {
        german: 'Sonne',
        ipa: '/ˈzɔnə/',
        devanagari: 'ज़ॉ-ने',
        english: 'sun (voiced alveolar fricative /z/)',
        mouthTip: 'German s before a vowel always vibrates like Hindi ज़.',
      },
      {
        german: 'Spiegel',
        ipa: '/ˈʃpiːɡl̩/',
        devanagari: 'श्पी-गल',
        english: 'mirror (voiceless postalveolar /ʃ/ + /p/)',
        mouthTip: 'Push lips forward for rounded श, then crisp प.',
      },
      {
        german: 'beachten',
        ipa: '/bəˈʔaxtn̩/',
        devanagari: 'बे-आख़-टन',
        english: 'to observe (glottal stop /ʔ/ + /x/)',
        mouthTip: 'Make a tiny clean break before "ach" — never blur "be-a" together.',
      },
      {
        german: 'Singen',
        ipa: '/ˈzɪŋən/',
        devanagari: 'ज़िंग-एन',
        english: 'singing (velar nasal /ŋ/ — no hard g!)',
        mouthTip: 'Keep ng as pure nasal ङ without adding a hard ग release at the end.',
      },
    ],
  },
  {
    lessonNumber: 7,
    videoId: '--xKCm6SEB4',
    title: 'German CH-Sounds With a Visual Aid: Ach-Laut & Ich-Laut Simplified',
    channel: 'German with a Linguist',
    category: 'consonants',
    focusSummary:
      'Visual mouth-model tutorial solving the #1 German consonant hurdle: knowing instantly when "ch" is front Ich-Laut (/ç/) vs. back Ach-Laut (/x/) — and positioning your tongue right.',
    targetSymbols: ['/ç/', '/x/', '/k/', '/ʃ/'],
    keyTakeaways: [
      'Ach-Laut /x/ (Hindi ख़) ONLY appears after back vowels a, o, u, au: Bach, doch, Buch, auch.',
      'Ich-Laut /ç/ (airy front ह्य/श्य) appears everywhere else: after front vowels (i, e, ä, ö, ü, ei, eu), after consonants (Milch, durch), and in -chen (Mädchen, Brötchen).',
      'Watch minimal pairs: die Küche (/ˈkʏçə/ — kitchen) vs. der Kuchen (/ˈkuːxn̩/ — cake).',
      'When chs is in the same root (sechs, wachsen), it becomes /ks/ (ज़ेक्स).',
    ],
    practiceDrills: [
      {
        german: 'Küche',
        ipa: '/ˈkʏçə/',
        devanagari: 'क्यू-श्ये',
        english: 'kitchen (Ich-Laut /ç/ after ü)',
        mouthTip: 'Front tongue high behind teeth, soft whispery air.',
      },
      {
        german: 'Kuchen',
        ipa: '/ˈkuːxn̩/',
        devanagari: 'कू-ख़न',
        english: 'cake (Ach-Laut /x/ after u)',
        mouthTip: 'Back of tongue raised near soft palate — Hindi ख़.',
      },
      {
        german: 'Milch',
        ipa: '/mɪlç/',
        devanagari: 'मिलश्य',
        english: 'milk (Ich-Laut /ç/ after consonant l)',
        mouthTip: 'After l, n, r, ch is ALWAYS soft front /ç/.',
      },
      {
        german: 'Mädchen',
        ipa: '/ˈmɛːtçən/',
        devanagari: 'मेड-श्यन',
        english: 'girl (diminutive -chen always takes /ç/)',
        mouthTip: 'Even if the root ends in a/o/u, the suffix -chen ALWAYS uses /ç/.',
      },
    ],
  },
  {
    lessonNumber: 8,
    videoId: 'HPvwi_a034Q',
    title: 'The 5 German R Sounds in 30 Seconds',
    channel: 'German with a Linguist',
    category: 'consonants',
    focusSummary:
      'Rapid breakdown of how German "r" transforms depending on its position in the syllable: uvular fricative /ʁ/ before vowels vs. relaxed vocalized vowel-R /ɐ̯/ at the end of syllables.',
    targetSymbols: ['/ʁ/', '/ɐ̯/', '/ɐ/', '/r/'],
    keyTakeaways: [
      'Before a vowel (rot, Reise, Brot, fragen), standard German uses the back-of-throat uvular fricative /ʁ/.',
      'At the end of a syllable or word (hier, Uhr, wir, Friseur), German R relaxes into a soft "uh" vowel /ɐ̯/ (अ) — NEVER rolled!',
      'Unstressed final -er (Wasser, Mutter, Lehrer, besser) simplifies completely to /ɐ/ (वा-सअ, मु-टअ).',
      'Hindi learners sound instantly more natural the moment they stop rolling syllable-final R!',
    ],
    practiceDrills: [
      {
        german: 'Wasser',
        ipa: '/ˈvasɐ/',
        devanagari: 'वा-सअ',
        english: 'water (final -er → vocalized /ɐ/)',
        mouthTip: 'End on a relaxed soft अ — do not curl or tap your tongue for r.',
      },
      {
        german: 'hier',
        ipa: '/hiːɐ̯/',
        devanagari: 'ही-अ',
        english: 'here (long /iː/ + vocalized /ɐ̯/)',
        mouthTip: 'Glide smoothly from long ई into a brief soft अ.',
      },
      {
        german: 'Reise',
        ipa: '/ˈʁaɪ̯zə/',
        devanagari: 'ऱाइ-ज़े',
        english: 'journey (initial uvular /ʁ/)',
        mouthTip: 'Gentle friction at the back of the throat, like a light ग़.',
      },
      {
        german: 'Brot',
        ipa: '/bʁoːt/',
        devanagari: 'ब्रोट',
        english: 'bread (consonant cluster b + /ʁ/)',
        mouthTip: 'Keep the tongue tip flat behind lower teeth while throat releases soft /ʁ/.',
      },
    ],
  },
  {
    lessonNumber: 9,
    videoId: 'zbBdck6ThFM',
    title: 'The German L - Pronounce it Right! (For English Speakers)',
    channel: 'German with a Linguist',
    category: 'consonants',
    focusSummary:
      'Explains why German always uses a bright, forward "clear L" (/l/) even at the end of words like "viel", "Ball", and "Apfel" — never the dark back-of-tongue English L.',
    targetSymbols: ['/l/', '/l̩/'],
    keyTakeaways: [
      'German /l/ is ALWAYS a clear, bright front L — press the tip of your tongue lightly against the ridge behind your upper front teeth.',
      'Good news for Hindi speakers: Hindi ल is ALREADY a clear front L! Just avoid sliding into a heavy dark English L at the end of words.',
      'Keep the back of your tongue low and relaxed when saying words like "viel", "kalt", and "Schule".',
    ],
    practiceDrills: [
      {
        german: 'viel',
        ipa: '/fiːl/',
        devanagari: 'फ़ील',
        english: 'much / many (bright final /l/)',
        mouthTip: 'Touch tongue tip cleanly behind top teeth — crisp ल, not dark English "feeyul".',
      },
      {
        german: 'Schule',
        ipa: '/ˈʃuːlə/',
        devanagari: 'शू-ले',
        english: 'school (clear medial /l/)',
        mouthTip: 'Keep the back of the tongue down after /uː/ so /l/ stays bright.',
      },
      {
        german: 'Apfel',
        ipa: '/ˈapfl̩/',
        devanagari: 'आप्फ़ल',
        english: 'apple (syllabic clear /l̩/)',
        mouthTip: 'Move swiftly from /pf/ to a clean front tongue-tip /l/.',
      },
      {
        german: 'kalt',
        ipa: '/kalt/',
        devanagari: 'काल्ट',
        english: 'cold (clear /l/ before t)',
        mouthTip: 'Crisp dental/alveolar transition from clear ल into ट.',
      },
    ],
  },
];

export const GERMAN_IPA_SOUND_BOARD: GermanIpaSoundItem[] = [
  // Vowels (long vs short)
  {
    symbol: '/iː/',
    group: 'vowels',
    name: 'Long tense i',
    spellings: 'ie, ih, i',
    hindiAnchor: 'लंबी ई (बीज)',
    mouthCue: 'Tongue high & forward, lips spread tight',
    exampleGerman: 'Biene',
    exampleIpa: '/ˈbiːnə/',
    exampleDevanagari: 'बी-ने',
    exampleEnglish: 'bee',
  },
  {
    symbol: '/ɪ/',
    group: 'vowels',
    name: 'Short lax i',
    spellings: 'i + double consonant',
    hindiAnchor: 'छोटी इ (दिन)',
    mouthCue: 'Relaxed high-front tongue, short duration',
    exampleGerman: 'bitte',
    exampleIpa: '/ˈbɪtə/',
    exampleDevanagari: 'बि-टे',
    exampleEnglish: 'please',
  },
  {
    symbol: '/eː/',
    group: 'vowels',
    name: 'Long pure e',
    spellings: 'ee, eh, e',
    hindiAnchor: 'शुद्ध ए (एक)',
    mouthCue: 'High-mid front tongue, steady — no "ey" glide',
    exampleGerman: 'Tee',
    exampleIpa: '/teː/',
    exampleDevanagari: 'टे',
    exampleEnglish: 'tea',
  },
  {
    symbol: '/ɛ/',
    group: 'vowels',
    name: 'Short open e / ä',
    spellings: 'e, ä + double consonant',
    hindiAnchor: 'ऐ/ए (बैट)',
    mouthCue: 'Jaw opens wider, crisp short front vowel',
    exampleGerman: 'Bett',
    exampleIpa: '/bɛt/',
    exampleDevanagari: 'बेट',
    exampleEnglish: 'bed',
  },
  {
    symbol: '/aː/',
    group: 'vowels',
    name: 'Long open a',
    spellings: 'aa, ah, a',
    hindiAnchor: 'लंबा आ (नाम)',
    mouthCue: 'Wide open jaw, tongue flat and low',
    exampleGerman: 'Name',
    exampleIpa: '/ˈnaːmə/',
    exampleDevanagari: 'ना-मे',
    exampleEnglish: 'name',
  },
  {
    symbol: '/a/',
    group: 'vowels',
    name: 'Short open a',
    spellings: 'a + double consonant',
    hindiAnchor: 'छोटा आ/अ (कम)',
    mouthCue: 'Same open mouth as /aː/, cut short',
    exampleGerman: 'Stadt',
    exampleIpa: '/ʃtat/',
    exampleDevanagari: 'श्टाट',
    exampleEnglish: 'city',
  },
  {
    symbol: '/oː/',
    group: 'vowels',
    name: 'Long pure o',
    spellings: 'oo, oh, o',
    hindiAnchor: 'शुद्ध ओ (मोर)',
    mouthCue: 'Tightly rounded lips, back tongue, no glide',
    exampleGerman: 'Brot',
    exampleIpa: '/bʁoːt/',
    exampleDevanagari: 'ब्रोट',
    exampleEnglish: 'bread',
  },
  {
    symbol: '/ɔ/',
    group: 'vowels',
    name: 'Short open o',
    spellings: 'o + double consonant',
    hindiAnchor: 'ऑ (कॉल)',
    mouthCue: 'More open jaw than /oː/, brief and crisp',
    exampleGerman: 'Sonne',
    exampleIpa: '/ˈzɔnə/',
    exampleDevanagari: 'ज़ॉ-ने',
    exampleEnglish: 'sun',
  },
  {
    symbol: '/uː/',
    group: 'vowels',
    name: 'Long tense u',
    spellings: 'uh, u',
    hindiAnchor: 'लंबा ऊ (फूल)',
    mouthCue: 'Tight small lip circle, high back tongue',
    exampleGerman: 'Schule',
    exampleIpa: '/ˈʃuːlə/',
    exampleDevanagari: 'शू-ले',
    exampleEnglish: 'school',
  },
  {
    symbol: '/ʊ/',
    group: 'vowels',
    name: 'Short lax u',
    spellings: 'u + double consonant',
    hindiAnchor: 'छोटा उ (कुल)',
    mouthCue: 'Relaxed lips and slightly lower back tongue',
    exampleGerman: 'Mutter',
    exampleIpa: '/ˈmʊtɐ/',
    exampleDevanagari: 'मु-टअ',
    exampleEnglish: 'mother',
  },
  {
    symbol: '/ə/',
    group: 'vowels',
    name: 'Unstressed schwa',
    spellings: 'final -e, be-, ge-',
    hindiAnchor: 'हल्का अ/ए',
    mouthCue: 'Completely relaxed neutral tongue & jaw',
    exampleGerman: 'danke',
    exampleIpa: '/ˈdaŋkə/',
    exampleDevanagari: 'डां-के',
    exampleEnglish: 'thank you',
  },
  {
    symbol: '/ɐ/',
    group: 'vowels',
    name: 'Vocalized R',
    spellings: 'final -er, -r after vowel',
    hindiAnchor: 'हल्का अ (वा-सअ)',
    mouthCue: 'Relaxed open-central vowel — never roll R',
    exampleGerman: 'Wasser',
    exampleIpa: '/ˈvasɐ/',
    exampleDevanagari: 'वा-सअ',
    exampleEnglish: 'water',
  },

  // Umlauts & Diphthongs
  {
    symbol: '/yː/',
    group: 'umlauts-diphthongs',
    name: 'Long ü',
    spellings: 'ü, üh, y',
    hindiAnchor: 'ई (जीभ) + ऊ (होंठ)',
    mouthCue: 'Round lips like ऊ, say ई with tongue forward',
    exampleGerman: 'Tür',
    exampleIpa: '/tyːɐ̯/',
    exampleDevanagari: 'ट्यूअ',
    exampleEnglish: 'door',
  },
  {
    symbol: '/ʏ/',
    group: 'umlauts-diphthongs',
    name: 'Short ü',
    spellings: 'ü + double consonant',
    hindiAnchor: 'इ (जीभ) + उ (होंठ)',
    mouthCue: 'Short, slightly relaxed version of /yː/',
    exampleGerman: 'Glück',
    exampleIpa: '/ɡlʏk/',
    exampleDevanagari: 'ग्ल्यूक',
    exampleEnglish: 'luck',
  },
  {
    symbol: '/øː/',
    group: 'umlauts-diphthongs',
    name: 'Long ö',
    spellings: 'ö, öh, -eur',
    hindiAnchor: 'ए (जीभ) + ओ (होंठ)',
    mouthCue: 'Tight circle lips like ओ, say ए with tongue',
    exampleGerman: 'schön',
    exampleIpa: '/ʃøːn/',
    exampleDevanagari: 'श्यॉन',
    exampleEnglish: 'beautiful',
  },
  {
    symbol: '/œ/',
    group: 'umlauts-diphthongs',
    name: 'Short ö',
    spellings: 'ö + double consonant',
    hindiAnchor: 'ऑ/यॉ (छोटा)',
    mouthCue: 'Slightly wider jaw than /øː/, clipped short',
    exampleGerman: 'zwölf',
    exampleIpa: '/tsvœlf/',
    exampleDevanagari: 'त्स्वॉल्फ़',
    exampleEnglish: 'twelve',
  },
  {
    symbol: '/aɪ̯/',
    group: 'umlauts-diphthongs',
    name: 'ei / ai diphthong',
    spellings: 'ei, ai, ey',
    hindiAnchor: 'आइ (भाई)',
    mouthCue: 'Glide smoothly from open आ into high इ',
    exampleGerman: 'eins',
    exampleIpa: '/aɪ̯ns/',
    exampleDevanagari: 'आइन्स',
    exampleEnglish: 'one',
  },
  {
    symbol: '/aʊ̯/',
    group: 'umlauts-diphthongs',
    name: 'au diphthong',
    spellings: 'au',
    hindiAnchor: 'आउ (ताऊ)',
    mouthCue: 'Glide from open आ into rounded उ',
    exampleGerman: 'Haus',
    exampleIpa: '/haʊ̯s/',
    exampleDevanagari: 'हाउस',
    exampleEnglish: 'house',
  },
  {
    symbol: '/ɔʏ̯/',
    group: 'umlauts-diphthongs',
    name: 'eu / äu diphthong',
    spellings: 'eu, äu',
    hindiAnchor: 'ऑय (बॉय)',
    mouthCue: 'Start with rounded ऑ and glide to front य/इ',
    exampleGerman: 'Deutsch',
    exampleIpa: '/dɔʏ̯tʃ/',
    exampleDevanagari: 'डॉयच',
    exampleEnglish: 'German',
  },

  // Consonants
  {
    symbol: '/ç/',
    group: 'consonants',
    name: 'Ich-Laut (soft ch)',
    spellings: 'ch (front vowel / consonant), -ig',
    hindiAnchor: 'कोमल ह्य/श्य',
    mouthCue: 'Middle of tongue near hard palate, airy hiss',
    exampleGerman: 'ich',
    exampleIpa: '/ɪç/',
    exampleDevanagari: 'इश्य',
    exampleEnglish: 'I',
  },
  {
    symbol: '/x/',
    group: 'consonants',
    name: 'Ach-Laut (throat ch)',
    spellings: 'ch after a, o, u, au',
    hindiAnchor: 'ख़ (ख़बर)',
    mouthCue: 'Back of tongue friction at soft palate/uvula',
    exampleGerman: 'Buch',
    exampleIpa: '/buːx/',
    exampleDevanagari: 'बूख़',
    exampleEnglish: 'book',
  },
  {
    symbol: '/ʁ/',
    group: 'consonants',
    name: 'Uvular German R',
    spellings: 'r before vowel',
    hindiAnchor: 'कोमल ग़/ख़ (गले से)',
    mouthCue: 'Gentle voiced friction at back of throat',
    exampleGerman: 'rot',
    exampleIpa: '/ʁoːt/',
    exampleDevanagari: 'ऱोट',
    exampleEnglish: 'red',
  },
  {
    symbol: '/ʃ/',
    group: 'consonants',
    name: 'Rounded sch',
    spellings: 'sch, initial sp-/st-',
    hindiAnchor: 'श (शाम)',
    mouthCue: 'Push lips forward into rounded trumpet shape',
    exampleGerman: 'Schule',
    exampleIpa: '/ˈʃuːlə/',
    exampleDevanagari: 'शू-ले',
    exampleEnglish: 'school',
  },
  {
    symbol: '/ts/',
    group: 'consonants',
    name: 'German Z affricate',
    spellings: 'z, tz, -tion',
    hindiAnchor: 'त्स (उत्सव)',
    mouthCue: 'Sharp त instantly released into स — never English z',
    exampleGerman: 'Zug',
    exampleIpa: '/tsuːk/',
    exampleDevanagari: 'त्सूग',
    exampleEnglish: 'train',
  },
];

export const MINIMAL_PAIR_DRILLS: MinimalPairDrill[] = [
  {
    id: 'ch-contrast',
    contrastTitle: 'Ich-Laut vs. Ach-Laut',
    ipaPair: '/ç/ vs. /x/',
    whyItMatters: 'Mixing front /ç/ and throat /x/ turns "kitchen" into "cake"!',
    wordA: { german: 'Küche', ipa: '/ˈkʏçə/', devanagari: 'क्यू-श्ये', english: 'kitchen' },
    wordB: { german: 'Kuchen', ipa: '/ˈkuːxn̩/', devanagari: 'कू-ख़न', english: 'cake' },
  },
  {
    id: 'o-oe-contrast',
    contrastTitle: 'Back /oː/ vs. Rounded Front /øː/',
    ipaPair: '/oː/ vs. /øː/',
    whyItMatters: 'Moves your tongue forward while keeping lips rounded: "already" vs. "beautiful".',
    wordA: { german: 'schon', ipa: '/ʃoːn/', devanagari: 'शोन', english: 'already' },
    wordB: { german: 'schön', ipa: '/ʃøːn/', devanagari: 'श्यॉन', english: 'beautiful' },
  },
  {
    id: 'i-y-contrast',
    contrastTitle: 'Unrounded /iː/ vs. Rounded /yː/',
    ipaPair: '/iː/ vs. /yː/',
    whyItMatters: 'Exact same high front tongue position — only lip rounding changes "animal" to "door"!',
    wordA: { german: 'Tier', ipa: '/tiːɐ̯/', devanagari: 'टी-अ', english: 'animal' },
    wordB: { german: 'Tür', ipa: '/tyːɐ̯/', devanagari: 'ट्यू-अ', english: 'door' },
  },
  {
    id: 'e-length-contrast',
    contrastTitle: 'Long Tense /eː/ vs. Short Lax /ɛ/',
    ipaPair: '/eː/ vs. /ɛ/',
    whyItMatters: 'Double consonant tt shortens and opens the vowel: "flowerbed" vs. "bed".',
    wordA: { german: 'Beet', ipa: '/beːt/', devanagari: 'बेट (लंबा)', english: 'garden bed' },
    wordB: { german: 'Bett', ipa: '/bɛt/', devanagari: 'बेट (छोटा)', english: 'bed' },
  },
  {
    id: 'oe-length-contrast',
    contrastTitle: 'Long /øː/ vs. Short /œ/',
    ipaPair: '/øː/ vs. /œ/',
    whyItMatters: 'Silent h stretches ö ("cave"), while double ll shortens it ("hell")!',
    wordA: { german: 'Höhle', ipa: '/ˈhøːlə/', devanagari: 'ह्यॉ-ले', english: 'cave' },
    wordB: { german: 'Hölle', ipa: '/ˈhœlə/', devanagari: 'ह्यॉले (छोटा)', english: 'hell' },
  },
  {
    id: 'u-ue-contrast',
    contrastTitle: 'Short Back /ʊ/ vs. Short Front /ʏ/',
    ipaPair: '/ʊ/ vs. /ʏ/',
    whyItMatters: 'Singular vs. plural depends purely on shifting the tongue forward: "mother" vs. "mothers".',
    wordA: { german: 'Mutter', ipa: '/ˈmʊtɐ/', devanagari: 'मु-टअ', english: 'mother' },
    wordB: { german: 'Mütter', ipa: '/ˈmʏtɐ/', devanagari: 'म्यू-टअ', english: 'mothers' },
  },
  {
    id: 'a-length-contrast',
    contrastTitle: 'Long /aː/ vs. Short /a/',
    ipaPair: '/aː/ vs. /a/',
    whyItMatters: 'Vowel length alone separates "state/country" from "city".',
    wordA: { german: 'Staat', ipa: '/ʃtaːt/', devanagari: 'श्टाट (लंबा)', english: 'state' },
    wordB: { german: 'Stadt', ipa: '/ʃtat/', devanagari: 'श्टाट (छोटा)', english: 'city' },
  },
  {
    id: 'ch-sh-contrast',
    contrastTitle: 'Palatal /ç/ vs. Rounded /ʃ/',
    ipaPair: '/ç/ vs. /ʃ/',
    whyItMatters: 'Keep lips flat for /ç/ ("church") and push lips round for /ʃ/ ("cherry")!',
    wordA: { german: 'Kirche', ipa: '/ˈkɪʁçə/', devanagari: 'किर-श्ये', english: 'church' },
    wordB: { german: 'Kirsche', ipa: '/ˈkɪʁʃə/', devanagari: 'किर-शे', english: 'cherry' },
  },
];
