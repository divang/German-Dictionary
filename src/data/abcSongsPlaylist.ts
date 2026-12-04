export type AbcSongCategory = 'alphabet' | 'umlauts' | 'quiz' | 'songs';

export type AbcTopicKey =
  | 'alphabetOverview'
  | 'vowels'
  | 'numbers10'
  | 'numbers20'
  | 'weekdays'
  | 'bedtime'
  | 'animals'
  | 'vegetables'
  | 'fruits'
  | 'habits';

export interface AbcSongVideo {
  index: number;
  videoId: string;
  shortTitle: string;
  originalTitle: string;
  duration: string;
  category: AbcSongCategory;
  topicTag: string;
  focusLetter?: string;
  topicKey?: AbcTopicKey;
}

export interface AbcTopicWord {
  german: string;
  devanagari: string;
  english: string;
  hindi: string;
}

export const ABC_SONGS_PLAYLIST_ID = 'PLZ3H7o7zTVu9YVzHd1RLYZ0Vl51jXN091';
export const ABC_SONGS_PLAYLIST_URL =
  'https://www.youtube.com/playlist?list=PLZ3H7o7zTVu9YVzHd1RLYZ0Vl51jXN091';
export const ABC_SONGS_PLAYLIST_TITLE = 'Learn German for Beginners — German ABC Songs';
export const ABC_SONGS_CHANNEL_NAME = 'Learn with me – ABC 123 International';

export const ABC_SONG_CATEGORIES: { id: AbcSongCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Videos' },
  { id: 'alphabet', label: 'Alphabet Songs (A–Z)' },
  { id: 'umlauts', label: 'Umlauts & Vowels (Ä, Ö, Ü)' },
  { id: 'quiz', label: 'Letter Quizzes' },
  { id: 'songs', label: 'Numbers, Days & Songs' },
];

export const ABC_QUICK_LETTERS: string[] = [
  'A', 'Ä', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I',
  'J', 'K', 'L', 'M', 'N', 'O', 'Ö', 'P', 'Q', 'R',
  'S', 'T', 'U', 'Ü', 'V', 'W', 'X', 'Y', 'Z',
];

export const ABC_TOPIC_VOCAB: Record<AbcTopicKey, { title: string; tip: string; words: AbcTopicWord[] }> = {
  alphabetOverview: {
    title: 'Core German Alphabet Essentials',
    tip: 'Notice how German letter names (A = आ, E = ए, I = ई, J = यॉट, V = फ़ाउ, W = वे, Z = त्सेट) differ from English.',
    words: [
      { german: 'das Alphabet', devanagari: 'दास आल्फ़ा-बेट', english: 'the alphabet', hindi: 'वर्णमाला' },
      { german: 'der Buchstabe', devanagari: 'डेअ बूख़-श्टाबे', english: 'the letter', hindi: 'अक्षर' },
      { german: 'singen', devanagari: 'ज़िंग-एन', english: 'to sing', hindi: 'गाना' },
      { german: 'lernen', devanagari: 'लेअर-नन', english: 'to learn', hindi: 'सीखना' },
      { german: 'das Lied', devanagari: 'दास लीट', english: 'the song', hindi: 'गीत, गाना' },
    ],
  },
  vowels: {
    title: 'German Vowels (Die Vokale)',
    tip: 'German vowels are pure, steady sounds: A (आ), E (ए), I (ई), O (ओ), U (ऊ) — plus Umlauts Ä, Ö, Ü.',
    words: [
      { german: 'der Vokal', devanagari: 'डेअ वो-काल', english: 'vowel', hindi: 'स्वर' },
      { german: 'der Apfel', devanagari: 'डेअ अप्फ़ल', english: 'apple', hindi: 'सेब' },
      { german: 'der Elefant', devanagari: 'डेअ ए-ले-फ़ान्ट', english: 'elephant', hindi: 'हाथी' },
      { german: 'der Igel', devanagari: 'डेअ ई-गल', english: 'hedgehog', hindi: 'साही' },
      { german: 'die Uhr', devanagari: 'डी ऊअ', english: 'clock / watch', hindi: 'घड़ी' },
    ],
  },
  numbers10: {
    title: 'Numbers 1 to 10 (Zahlen 1–10)',
    tip: 'Watch Z in zwei (त्स्वाइ) and zehn (त्सेन) — German Z always sounds like "ts" (त्स).',
    words: [
      { german: 'eins, zwei, drei', devanagari: 'आइन्स, त्स्वाइ, द्राइ', english: 'one, two, three', hindi: 'एक, दो, तीन' },
      { german: 'vier, fünf, sechs', devanagari: 'फ़ीअ, फ़्यून्फ़, ज़ेक्स', english: 'four, five, six', hindi: 'चार, पाँच, छह' },
      { german: 'sieben, acht', devanagari: 'ज़ी-बन, आख़्ट', english: 'seven, eight', hindi: 'सात, आठ' },
      { german: 'neun, zehn', devanagari: 'नॉयन, त्सेन', english: 'nine, ten', hindi: 'नौ, दस' },
    ],
  },
  numbers20: {
    title: 'Numbers 11 to 20 (Zahlen 11–20)',
    tip: 'From 13 to 19, add -zehn (त्सेन). Watch zwölf (त्स्वॉल्फ़) and zwanzig (त्स्वान्त्सिश्य).',
    words: [
      { german: 'elf, zwölf', devanagari: 'एल्फ़, त्स्वॉल्फ़', english: 'eleven, twelve', hindi: 'ग्यारह, बारह' },
      { german: 'dreizehn, vierzehn', devanagari: 'द्राइ-त्सेन, फ़ीअ-त्सेन', english: 'thirteen, fourteen', hindi: 'तेरह, चौदह' },
      { german: 'fünfzehn, sechzehn', devanagari: 'फ़्यून्फ़-त्सेन, ज़ेश्य-त्सेन', english: 'fifteen, sixteen', hindi: 'पंद्रह, सोलह' },
      { german: 'siebzehn, achtzehn', devanagari: 'ज़ीप-त्सेन, आख़्ट-त्सेन', english: 'seventeen, eighteen', hindi: 'सत्रह, अठारह' },
      { german: 'neunzehn, zwanzig', devanagari: 'नॉयन-त्सेन, त्स्वान्त्सिश्य', english: 'nineteen, twenty', hindi: 'उन्नीस, बीस' },
    ],
  },
  weekdays: {
    title: 'Days of the Week (Die Wochentage)',
    tip: 'All German days of the week are masculine (der Montag, der Dienstag…) and end in -tag except Mittwoch.',
    words: [
      { german: 'der Montag', devanagari: 'डेअ मों-टाग', english: 'Monday', hindi: 'सोमवार' },
      { german: 'der Dienstag', devanagari: 'डेअ डीन्स-टाग', english: 'Tuesday', hindi: 'मंगलवार' },
      { german: 'der Mittwoch', devanagari: 'डेअ मिट-वॉख़', english: 'Wednesday', hindi: 'बुधवार' },
      { german: 'der Donnerstag', devanagari: 'डेअ डॉनर्स-टाग', english: 'Thursday', hindi: 'गुरुवार' },
      { german: 'der Freitag', devanagari: 'डेअ फ़्राइ-टाग', english: 'Friday', hindi: 'शुक्रवार' },
      { german: 'der Samstag', devanagari: 'डेअ ज़ाम्स-टाग', english: 'Saturday', hindi: 'शनिवार' },
      { german: 'der Sonntag', devanagari: 'डेअ ज़ॉन-टाग', english: 'Sunday', hindi: 'रविवार' },
    ],
  },
  bedtime: {
    title: 'Bedtime & Good Night Vocabulary',
    tip: 'Notice ch in Nacht sounds throaty like Hindi ख़ (नाख़्ट), and schl- in schlafen sounds like श्ल (श्ला-फ़न).',
    words: [
      { german: 'Gute Nacht', devanagari: 'गू-टे नाख़्ट', english: 'Good night', hindi: 'शुभ रात्रि' },
      { german: 'schlafen', devanagari: 'श्ला-फ़न', english: 'to sleep', hindi: 'सोना' },
      { german: 'der Mond', devanagari: 'डेअ मॉन्ट', english: 'the moon', hindi: 'चाँद' },
      { german: 'der Stern', devanagari: 'डेअ श्टेअर्न', english: 'the star', hindi: 'तारा' },
      { german: 'träumen', devanagari: 'ट्रॉय-मन', english: 'to dream', hindi: 'सपना देखना' },
    ],
  },
  animals: {
    title: 'Animals in German (Die Tiere)',
    tip: 'Practice V in Vogel (फ़ो-गल) — German V sounds like English F (फ़), not V!',
    words: [
      { german: 'der Hund', devanagari: 'डेअ हुन्ट', english: 'dog', hindi: 'कुत्ता' },
      { german: 'die Katze', devanagari: 'डी कात्से', english: 'cat', hindi: 'बिल्ली' },
      { german: 'die Kuh', devanagari: 'डी कू', english: 'cow', hindi: 'गाय' },
      { german: 'der Vogel', devanagari: 'डेअ फ़ो-गल', english: 'bird', hindi: 'पक्षी' },
      { german: 'das Pferd', devanagari: 'दास प्फ़ेअर्ट', english: 'horse', hindi: 'घोड़ा' },
    ],
  },
  vegetables: {
    title: 'Vegetables in German (Das Gemüse)',
    tip: 'Gemüse has ü — round your lips tightly like ऊ while your tongue says ई (गे-म्यू-ज़े).',
    words: [
      { german: 'das Gemüse', devanagari: 'दास गे-म्यू-ज़े', english: 'vegetables', hindi: 'सब्ज़ियाँ' },
      { german: 'die Karotte', devanagari: 'डी का-रॉटे', english: 'carrot', hindi: 'गाजर' },
      { german: 'die Tomate', devanagari: 'डी टो-माटे', english: 'tomato', hindi: 'टमाटर' },
      { german: 'die Kartoffel', devanagari: 'डी कार-टॉफ़ल', english: 'potato', hindi: 'आलू' },
      { german: 'die Zwiebel', devanagari: 'डी त्स्वी-बल', english: 'onion', hindi: 'प्याज़' },
    ],
  },
  fruits: {
    title: 'Fruits in German (Das Obst / Früchte)',
    tip: 'Notice ch after ü in Früchte is a soft breathy श्य (फ़्र्यूश्य-टे).',
    words: [
      { german: 'das Obst', devanagari: 'दास ओप्स्ट', english: 'fruit', hindi: 'फल' },
      { german: 'der Apfel', devanagari: 'डेअ अप्फ़ल', english: 'apple', hindi: 'सेब' },
      { german: 'die Banane', devanagari: 'डी बा-नाने', english: 'banana', hindi: 'केला' },
      { german: 'die Erdbeere', devanagari: 'डी एअर्ट-बेअरे', english: 'strawberry', hindi: 'स्ट्रॉबेरी' },
      { german: 'die Birne', devanagari: 'डी बिरने', english: 'pear', hindi: 'नाशपाती' },
    ],
  },
  habits: {
    title: 'Daily Routine & Habits (Zähne putzen)',
    tip: 'Notice silent h in Zähne stretches the ä sound (त्से-ने), and tz sounds like sharp त्स (पुत्सन).',
    words: [
      { german: 'die Zähne putzen', devanagari: 'डी त्से-ने पुत्सन', english: 'to brush teeth', hindi: 'दाँत साफ़ करना' },
      { german: 'die Zahnbürste', devanagari: 'डी त्सान-ब्यूरश्टे', english: 'toothbrush', hindi: 'टूथब्रश' },
      { german: 'das Wasser', devanagari: 'दास वासर', english: 'water', hindi: 'पानी' },
      { german: 'sauber', devanagari: 'ज़ाउ-बअ', english: 'clean', hindi: 'साफ़' },
    ],
  },
};

export const ABC_SONGS_VIDEOS: AbcSongVideo[] = [
  {
    "index": 1,
    "videoId": "Ou9sWmjsAyk",
    "shortTitle": "German Alphabet Song (ABC)",
    "originalTitle": "ABC Song german - Learn german for kids - German Alphabet Song - German alphabet",
    "duration": "1:42",
    "category": "alphabet",
    "topicTag": "Full A–Z",
    "topicKey": "alphabetOverview"
  },
  {
    "index": 2,
    "videoId": "3n17fups1Aw",
    "shortTitle": "Letter A Song",
    "originalTitle": "The german alphabet - learn letter A song - How to pronounce each letter in german language",
    "duration": "2:01",
    "category": "alphabet",
    "topicTag": "Letter A",
    "focusLetter": "A"
  },
  {
    "index": 3,
    "videoId": "Dw0v7WZFOeE",
    "shortTitle": "Letter Ä Song (Umlaut)",
    "originalTitle": "Mutated Vowels in German - letter Ä Song - How to pronounce german language Umlaut",
    "duration": "2:12",
    "category": "umlauts",
    "topicTag": "Umlaut Ä",
    "focusLetter": "Ä"
  },
  {
    "index": 4,
    "videoId": "Qo-0J8lhAFg",
    "shortTitle": "Letter B Song",
    "originalTitle": "Learn german for kids - learn letter B in german - German alphabet | Der Buchstabe B",
    "duration": "2:01",
    "category": "alphabet",
    "topicTag": "Letter B",
    "focusLetter": "B"
  },
  {
    "index": 5,
    "videoId": "rZIn7GYSSlk",
    "shortTitle": "Letter C Song",
    "originalTitle": "german songs with lyrics for children - learn letter C - german songs for beginners",
    "duration": "2:02",
    "category": "alphabet",
    "topicTag": "Letter C",
    "focusLetter": "C"
  },
  {
    "index": 6,
    "videoId": "V5dkooAhphA",
    "shortTitle": "Letter D Song",
    "originalTitle": "Learn german for kids - learn letter D in german - German alphabet | Der Buchstabe D",
    "duration": "2:02",
    "category": "alphabet",
    "topicTag": "Letter D",
    "focusLetter": "D"
  },
  {
    "index": 7,
    "videoId": "IoGQA7LEsjY",
    "shortTitle": "Letter E Song",
    "originalTitle": "German language lessons for beginners - letter E Song - german lessons for beginners lesson 1",
    "duration": "2:15",
    "category": "alphabet",
    "topicTag": "Letter E",
    "focusLetter": "E"
  },
  {
    "index": 8,
    "videoId": "VLISWRPPq1s",
    "shortTitle": "Letter F Song",
    "originalTitle": "german letter pronounciation - letter F Song - german letters song how to type german letters",
    "duration": "2:22",
    "category": "alphabet",
    "topicTag": "Letter F",
    "focusLetter": "F"
  },
  {
    "index": 9,
    "videoId": "veYZcyHTQQ0",
    "shortTitle": "Letter G Song",
    "originalTitle": "Learn german for kids - learn letter G in german - German alphabet | Der Buchstabe G",
    "duration": "2:21",
    "category": "alphabet",
    "topicTag": "Letter G",
    "focusLetter": "G"
  },
  {
    "index": 10,
    "videoId": "73PRcf59-wg",
    "shortTitle": "Letter H Song",
    "originalTitle": "Learn german for kids - learn letter H in german - German alphabet | Der Buchstabe H",
    "duration": "2:19",
    "category": "alphabet",
    "topicTag": "Letter H",
    "focusLetter": "H"
  },
  {
    "index": 11,
    "videoId": "M_mMjSi9jEI",
    "shortTitle": "Letter I Song",
    "originalTitle": "german alphabet song - letter I Song - german alphabet pronounciation for beginners",
    "duration": "2:13",
    "category": "alphabet",
    "topicTag": "Letter I",
    "focusLetter": "I"
  },
  {
    "index": 12,
    "videoId": "LsbujDmysI8",
    "shortTitle": "Letter K Song",
    "originalTitle": "Learn german lesson 1 - learn letter K in german - German alphabet | Der Buchstabe K",
    "duration": "2:13",
    "category": "alphabet",
    "topicTag": "Letter K",
    "focusLetter": "K"
  },
  {
    "index": 13,
    "videoId": "4DSsZWKA2H8",
    "shortTitle": "Letter M Song",
    "originalTitle": "german abcd - letter M Song - german abc song - how to pronounce german",
    "duration": "2:11",
    "category": "alphabet",
    "topicTag": "Letter M",
    "focusLetter": "M"
  },
  {
    "index": 14,
    "videoId": "TTgi9AUWKLs",
    "shortTitle": "Letter Ö Song (Umlaut)",
    "originalTitle": "German nursery rhymes for children - letter Ö song - mutated vowels with lyrics",
    "duration": "2:12",
    "category": "umlauts",
    "topicTag": "Umlaut Ö",
    "focusLetter": "Ö"
  },
  {
    "index": 15,
    "videoId": "ng1vWjTyAlc",
    "shortTitle": "Letter Ü Song (Umlaut)",
    "originalTitle": "Learn german for kids - learn letter Ü in german - German alphabet | Der Buchstabe Ü",
    "duration": "2:13",
    "category": "umlauts",
    "topicTag": "Umlaut Ü",
    "focusLetter": "Ü"
  },
  {
    "index": 16,
    "videoId": "hd_JPyug8eI",
    "shortTitle": "Letter V Song",
    "originalTitle": "Pronunciation of German Letters - Letter V Song - The German Alphabet Song",
    "duration": "2:11",
    "category": "alphabet",
    "topicTag": "Letter V",
    "focusLetter": "V"
  },
  {
    "index": 17,
    "videoId": "eG6eO9K-YRo",
    "shortTitle": "Letter X Song",
    "originalTitle": "Learn german language for beginner - letter X-Song in german - German alphabet-Songs | Buchstabe X",
    "duration": "1:25",
    "category": "alphabet",
    "topicTag": "Letter X",
    "focusLetter": "X"
  },
  {
    "index": 18,
    "videoId": "5MA1qFcGfS0",
    "shortTitle": "German Numbers 1–10",
    "originalTitle": "German numbers 1-10 - german numbers pronunciation - German numbers from one to ten children song",
    "duration": "1:44",
    "category": "songs",
    "topicTag": "Numbers 1–10",
    "topicKey": "numbers10"
  },
  {
    "index": 19,
    "videoId": "1niR8HuUGlY",
    "shortTitle": "German Numbers 1–10 (Song 2)",
    "originalTitle": "Learn german for kids - German Numbers Song 2 - German numbers from one to ten - eins bis zehn",
    "duration": "1:30",
    "category": "songs",
    "topicTag": "Numbers 1–10",
    "topicKey": "numbers10"
  },
  {
    "index": 20,
    "videoId": "qOl9sn8wxl8",
    "shortTitle": "Letter R Song",
    "originalTitle": "Learn german for beginners - letter R-Song in german - German alphabet-Songs | Buchstabe R",
    "duration": "2:12",
    "category": "alphabet",
    "topicTag": "Letter R",
    "focusLetter": "R"
  },
  {
    "index": 21,
    "videoId": "G8MFMwT04q4",
    "shortTitle": "Letter Y Song",
    "originalTitle": "ABC-Song German - letter Y-Song in german - German alphabet-Songs | Buchstabe Y",
    "duration": "1:25",
    "category": "alphabet",
    "topicTag": "Letter Y",
    "focusLetter": "Y"
  },
  {
    "index": 22,
    "videoId": "rURce4UTu9c",
    "shortTitle": "Letter L Song",
    "originalTitle": "learn german language for beginners - letter L-Song - learn german language for beginner",
    "duration": "2:12",
    "category": "alphabet",
    "topicTag": "Letter L",
    "focusLetter": "L"
  },
  {
    "index": 23,
    "videoId": "WX8cjSIsec0",
    "shortTitle": "Letter S Song",
    "originalTitle": "german songs for beginners with lyrics - letter S-Song - german songs for children with subtitles",
    "duration": "2:12",
    "category": "alphabet",
    "topicTag": "Letter S",
    "focusLetter": "S"
  },
  {
    "index": 24,
    "videoId": "ggZwG2liscc",
    "shortTitle": "Letter N Song",
    "originalTitle": "alphabet song in german - letter N-Song - nursery rhymes german for children with subtitles",
    "duration": "2:11",
    "category": "alphabet",
    "topicTag": "Letter N",
    "focusLetter": "N"
  },
  {
    "index": 25,
    "videoId": "UT7cYJLLGaU",
    "shortTitle": "Letter O Song",
    "originalTitle": "german language lessons for beginners - letter O-Song - german nursery rhymes with lyrics",
    "duration": "2:11",
    "category": "alphabet",
    "topicTag": "Letter O",
    "focusLetter": "O"
  },
  {
    "index": 26,
    "videoId": "Fr0XPPU6FuI",
    "shortTitle": "Letter Z Song",
    "originalTitle": "german learning Song for children - The german letter Z song - german language fast and easy",
    "duration": "2:02",
    "category": "alphabet",
    "topicTag": "Letter Z",
    "focusLetter": "Z"
  },
  {
    "index": 27,
    "videoId": "1qkzYBK_OHM",
    "shortTitle": "Letter P Song",
    "originalTitle": "alphabet song for children with lyrics - The \"P- Song\" - learn german for beginners",
    "duration": "1:59",
    "category": "alphabet",
    "topicTag": "Letter P",
    "focusLetter": "P"
  },
  {
    "index": 28,
    "videoId": "19fyptyENHs",
    "shortTitle": "Letter U Song",
    "originalTitle": "german language learning for kids- The \"U-Song\" - alphabet song for kindergarten",
    "duration": "2:06",
    "category": "alphabet",
    "topicTag": "Letter U",
    "focusLetter": "U"
  },
  {
    "index": 29,
    "videoId": "dkN19PlHNpY",
    "shortTitle": "Letter W Song",
    "originalTitle": "language learning for kids - The \"W-Song\" - german music for kids",
    "duration": "2:07",
    "category": "alphabet",
    "topicTag": "Letter W",
    "focusLetter": "W"
  },
  {
    "index": 30,
    "videoId": "iKW2Cw1OQOg",
    "shortTitle": "Letter T Song",
    "originalTitle": "Songs for kids to sing with lyrics - The letter \"T\" - german language lessons for kids",
    "duration": "2:03",
    "category": "alphabet",
    "topicTag": "Letter T",
    "focusLetter": "T"
  },
  {
    "index": 31,
    "videoId": "u8x_EWKTp6k",
    "shortTitle": "Letter J Song",
    "originalTitle": "Songs for kids to sing with lyrics - The \"J-Song\" german words for beginners",
    "duration": "2:02",
    "category": "alphabet",
    "topicTag": "Letter J",
    "focusLetter": "J"
  },
  {
    "index": 32,
    "videoId": "ja85Yk9CeH8",
    "shortTitle": "Letter Q Song",
    "originalTitle": "German language lessons for beginners - The \"Q-Song\" - german alphabet pronunciation",
    "duration": "2:02",
    "category": "alphabet",
    "topicTag": "Letter Q",
    "focusLetter": "Q"
  },
  {
    "index": 33,
    "videoId": "amvSgaZn-CY",
    "shortTitle": "German Numbers 1–20 Song",
    "originalTitle": "numbers song 1-20 for children - german language lessons for beginners",
    "duration": "1:21",
    "category": "songs",
    "topicTag": "Numbers 1–20",
    "topicKey": "numbers20"
  },
  {
    "index": 34,
    "videoId": "tG1O4gv7bAA",
    "shortTitle": "Days of the Week (Wochentage)",
    "originalTitle": "Days of the week Song for kids German/ learn German ABC / German Days of the wek/ Wochentage.",
    "duration": "1:59",
    "category": "songs",
    "topicTag": "Days of Week",
    "topicKey": "weekdays"
  },
  {
    "index": 35,
    "videoId": "T-PD7Ur7Pvw",
    "shortTitle": "Good Night Lullaby (Gute Nacht)",
    "originalTitle": "Good night song for children in German - German Lulluby - Bedtime song for kids Germany",
    "duration": "2:24",
    "category": "songs",
    "topicTag": "Bedtime Song",
    "topicKey": "bedtime"
  },
  {
    "index": 36,
    "videoId": "9eykZst04d8",
    "shortTitle": "Letter A Quiz",
    "originalTitle": "ABC Games - Letter \"A\" QUIZ - learn German for KIDS",
    "duration": "2:52",
    "category": "quiz",
    "topicTag": "Quiz · A",
    "focusLetter": "A"
  },
  {
    "index": 37,
    "videoId": "NAN1fOdMWVg",
    "shortTitle": "Animal Sounds Song in German",
    "originalTitle": "Best Animal Sounds Song for children - Kids Songs about animals - Learn German",
    "duration": "4:30",
    "category": "songs",
    "topicTag": "Animals",
    "topicKey": "animals"
  },
  {
    "index": 38,
    "videoId": "dsN9ZiLYjno",
    "shortTitle": "Letter B Quiz",
    "originalTitle": "ABC Games - Letter \"B\" QUIZ - learn German for KIDS",
    "duration": "2:36",
    "category": "quiz",
    "topicTag": "Quiz · B",
    "focusLetter": "B"
  },
  {
    "index": 39,
    "videoId": "DSGZze_6n4A",
    "shortTitle": "Letter C Quiz",
    "originalTitle": "ABC Games - Letter \"C\" QUIZ - learn German for KIDS",
    "duration": "3:13",
    "category": "quiz",
    "topicTag": "Quiz · C",
    "focusLetter": "C"
  },
  {
    "index": 40,
    "videoId": "rWoLlg5z4mY",
    "shortTitle": "Letter D Quiz",
    "originalTitle": "ABC Games - Letter \"D\" QUIZ - learn German for KIDS",
    "duration": "3:10",
    "category": "quiz",
    "topicTag": "Quiz · D",
    "focusLetter": "D"
  },
  {
    "index": 41,
    "videoId": "sOh3geo2fWE",
    "shortTitle": "Letter H Quiz",
    "originalTitle": "ABC Games - Letter \"H\" QUIZ - learn German for KIDS",
    "duration": "2:46",
    "category": "quiz",
    "topicTag": "Quiz · H",
    "focusLetter": "H"
  },
  {
    "index": 42,
    "videoId": "CVMJztZVb54",
    "shortTitle": "Letter I Quiz",
    "originalTitle": "ABC Games - Letter \"I\" QUIZ - learn German for KIDS",
    "duration": "2:59",
    "category": "quiz",
    "topicTag": "Quiz · I",
    "focusLetter": "I"
  },
  {
    "index": 43,
    "videoId": "72_sNwTT3Zk",
    "shortTitle": "Letter K Quiz",
    "originalTitle": "letter song abc mouse - Letter K QUIZ  - learn German for KIDS",
    "duration": "2:58",
    "category": "quiz",
    "topicTag": "Quiz · K",
    "focusLetter": "K"
  },
  {
    "index": 44,
    "videoId": "mv0RZaREs_w",
    "shortTitle": "Letter L Quiz",
    "originalTitle": "letter song abc mouse - Letter L QUIZ - circus - learn German for KIDS - preschool songs",
    "duration": "2:54",
    "category": "quiz",
    "topicTag": "Quiz · L",
    "focusLetter": "L"
  },
  {
    "index": 45,
    "videoId": "SGylB05U6fA",
    "shortTitle": "Letter M Quiz",
    "originalTitle": "letter song abc mouse - Letter M QUIZ - skydive- learn German for KIDS - preschool songs",
    "duration": "2:59",
    "category": "quiz",
    "topicTag": "Quiz · M",
    "focusLetter": "M"
  },
  {
    "index": 46,
    "videoId": "6BeN5MdjTk8",
    "shortTitle": "Letter O Quiz",
    "originalTitle": "ABC Games- german Letter O QUIZ   preschool songs for children",
    "duration": "2:59",
    "category": "quiz",
    "topicTag": "Quiz · O",
    "focusLetter": "O"
  },
  {
    "index": 47,
    "videoId": "lfsw5bTDZv0",
    "shortTitle": "Letter N Quiz",
    "originalTitle": "ABC Games  german Letter N QUIZ preschool songs for children",
    "duration": "2:59",
    "category": "quiz",
    "topicTag": "Quiz · N",
    "focusLetter": "N"
  },
  {
    "index": 48,
    "videoId": "N6-LxtVZUQ0",
    "shortTitle": "Letter T Quiz",
    "originalTitle": "ABC Games - Letter \"T\" QUIZ - learn German for KIDS",
    "duration": "2:51",
    "category": "quiz",
    "topicTag": "Quiz · T",
    "focusLetter": "T"
  },
  {
    "index": 49,
    "videoId": "NF435JG91SI",
    "shortTitle": "Vegetable Song (Gemüse)",
    "originalTitle": "vegetable song for kids in german - Kids songs and videos - learn german",
    "duration": "3:44",
    "category": "songs",
    "topicTag": "Vegetables",
    "topicKey": "vegetables"
  },
  {
    "index": 50,
    "videoId": "Dj2H46IdLzw",
    "shortTitle": "Brush Your Teeth Song (Zähne putzen)",
    "originalTitle": "brush your teeth song in german -nursery rhymes for kids - german song",
    "duration": "3:50",
    "category": "songs",
    "topicTag": "Daily Habits",
    "topicKey": "habits"
  },
  {
    "index": 51,
    "videoId": "iD-0vAPGIfs",
    "shortTitle": "Letter A Song (Lyrics Edition)",
    "originalTitle": "Letter A song - nursery rhymes songs with lyrics and action - learn the alphabet song",
    "duration": "2:35",
    "category": "alphabet",
    "topicTag": "Letter A",
    "focusLetter": "A"
  },
  {
    "index": 52,
    "videoId": "1sq3i5MqwL0",
    "shortTitle": "Letter B Song (Lyrics Edition)",
    "originalTitle": "LETTER B song - have fun teaching and learning - german for beginners",
    "duration": "2:35",
    "category": "alphabet",
    "topicTag": "Letter B",
    "focusLetter": "B"
  },
  {
    "index": 53,
    "videoId": "_BfHmdmHxps",
    "shortTitle": "Letter C Song (Lyrics Edition)",
    "originalTitle": "C SONG - Learn the german Alphabeth - Nursery rhymes with lyrics!",
    "duration": "2:35",
    "category": "alphabet",
    "topicTag": "Letter C",
    "focusLetter": "C"
  },
  {
    "index": 54,
    "videoId": "1sLPIvk4wFs",
    "shortTitle": "Letter D Song (Lyrics Edition)",
    "originalTitle": "learn alphabet for toddlers - The D Song - letter d song abc mouse",
    "duration": "2:35",
    "category": "alphabet",
    "topicTag": "Letter D",
    "focusLetter": "D"
  },
  {
    "index": 55,
    "videoId": "jpKra4Vr3pk",
    "shortTitle": "Letter E Song (Lyrics Edition)",
    "originalTitle": "Letter E Song - Learn The German ABC  with Lyrics - German for Toddlers",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter E",
    "focusLetter": "E"
  },
  {
    "index": 56,
    "videoId": "C_NFeag7Ke4",
    "shortTitle": "Letter F Song (Lyrics Edition)",
    "originalTitle": "Letter F Song - German ABC Song - German for Kids",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter F",
    "focusLetter": "F"
  },
  {
    "index": 57,
    "videoId": "XMco78GO-xQ",
    "shortTitle": "Letter G Song (Lyrics Edition)",
    "originalTitle": "The G Song - Nursery Rhymes for Kids - Learn the German Alphabet",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter G",
    "focusLetter": "G"
  },
  {
    "index": 58,
    "videoId": "M3nKEZo7k3E",
    "shortTitle": "Letter H Song (Lyrics Edition)",
    "originalTitle": "German H Song - German Nursery Rhymes with Lyrics",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter H",
    "focusLetter": "H"
  },
  {
    "index": 59,
    "videoId": "1VPzVjmNyso",
    "shortTitle": "Letter I Song (Lyrics Edition)",
    "originalTitle": "German for Toddlers - Letter I - Learn German ABC with lyrics",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter I",
    "focusLetter": "I"
  },
  {
    "index": 60,
    "videoId": "mYokRuq4pXE",
    "shortTitle": "Letter L Song (Lyrics Edition)",
    "originalTitle": "The German L-Song - German ABC For Toddlers - Learn The Alphabet With Lyrics",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter L",
    "focusLetter": "L"
  },
  {
    "index": 61,
    "videoId": "_bn9XDQzhUk",
    "shortTitle": "Letter M Song (Lyrics Edition)",
    "originalTitle": "Letter M Song - Learn German ABC - The ABC with Lyrics",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter M",
    "focusLetter": "M"
  },
  {
    "index": 62,
    "videoId": "27Hq8sNlZa0",
    "shortTitle": "Letter N Song (Lyrics Edition)",
    "originalTitle": "Nursery Rhymes For Kids - The German N-Song - Learn And Sing With Lyrics",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter N",
    "focusLetter": "N"
  },
  {
    "index": 63,
    "videoId": "1HZg4B3iD_c",
    "shortTitle": "Letter O Song (Lyrics Edition)",
    "originalTitle": "The Letter O-Song - How To Pronounce The German Alphabet - German For Toddlers",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter O",
    "focusLetter": "O"
  },
  {
    "index": 64,
    "videoId": "8DyMcj3WmP4",
    "shortTitle": "Letter P Song (Lyrics Edition)",
    "originalTitle": "The German P-Song - How To Learn German - The ABC With Lyrics",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter P",
    "focusLetter": "P"
  },
  {
    "index": 65,
    "videoId": "J9mzfDYv2do",
    "shortTitle": "Letter Q Song (Lyrics Edition)",
    "originalTitle": "The German Q Song - Nursery Rhymes For Kids - Learn The ABC",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter Q",
    "focusLetter": "Q"
  },
  {
    "index": 66,
    "videoId": "FsAOWsp_824",
    "shortTitle": "Letter R Song (Lyrics Edition)",
    "originalTitle": "The R-Song - Learn The German Alphabet - Songs With Lyrics",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter R",
    "focusLetter": "R"
  },
  {
    "index": 67,
    "videoId": "-L7QIZs2z9Q",
    "shortTitle": "Letter S Song (Lyrics Edition)",
    "originalTitle": "The German S-Song - How To Pronounce The Letter S - Songs For Kids",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter S",
    "focusLetter": "S"
  },
  {
    "index": 68,
    "videoId": "yKBj-cUheZo",
    "shortTitle": "Letter T Song (Lyrics Edition)",
    "originalTitle": "The T Song - Nursery Rhymes for Kids - Learn the German Alphabet",
    "duration": "2:43",
    "category": "alphabet",
    "topicTag": "Letter T",
    "focusLetter": "T"
  },
  {
    "index": 69,
    "videoId": "jHAbDXv2j4I",
    "shortTitle": "Fruit Basket Song (Früchtekorb)",
    "originalTitle": "Früchtekorb - fruit song for kids - learn fruits song for children",
    "duration": "3:12",
    "category": "songs",
    "topicTag": "Fruits",
    "topicKey": "fruits"
  },
  {
    "index": 70,
    "videoId": "vUVnDqZy6XM",
    "shortTitle": "25-Min German Nursery Rhymes Compilation",
    "originalTitle": "25 Minutes Compilation of the greatest nursery rhymes - Nursery rhymes for children to sing German",
    "duration": "24:18",
    "category": "songs",
    "topicTag": "Compilation",
    "topicKey": "alphabetOverview"
  },
  {
    "index": 71,
    "videoId": "f00o0p8BN0o",
    "shortTitle": "Letter U Song (Lyrics Edition)",
    "originalTitle": "The German U- Song - ABC Songs For Toddlers- Sing And Learn With Lyrics",
    "duration": "2:35",
    "category": "alphabet",
    "topicTag": "Letter U",
    "focusLetter": "U"
  },
  {
    "index": 72,
    "videoId": "L915gHfGTh4",
    "shortTitle": "Letter V Song (Lyrics Edition)",
    "originalTitle": "The German V-Song - Nursery Rhymes For Kids - Sing The ABC With Lyrics",
    "duration": "2:35",
    "category": "alphabet",
    "topicTag": "Letter V",
    "focusLetter": "V"
  },
  {
    "index": 73,
    "videoId": "4ACEmVAvl-w",
    "shortTitle": "Letter W Song (Lyrics Edition)",
    "originalTitle": "Learn The German Alphabet - The W-Song - Let's Sing Togehter The ABC With Lyrics",
    "duration": "2:34",
    "category": "alphabet",
    "topicTag": "Letter W",
    "focusLetter": "W"
  },
  {
    "index": 74,
    "videoId": "Ag6aULwoecI",
    "shortTitle": "Letter X Song (Lyrics Edition)",
    "originalTitle": "Nursery Rhymes For Kids - The German X-Song - Learn And Sing With Lyrics",
    "duration": "2:34",
    "category": "alphabet",
    "topicTag": "Letter X",
    "focusLetter": "X"
  },
  {
    "index": 75,
    "videoId": "8E3z1meTvro",
    "shortTitle": "Letter H Song (Lyrics Edition)",
    "originalTitle": "The German H-Song - German Nursery Rhymes With Lyrics - Learn The German ABC",
    "duration": "2:35",
    "category": "alphabet",
    "topicTag": "Letter H",
    "focusLetter": "H"
  },
  {
    "index": 76,
    "videoId": "ioY5yIO-If4",
    "shortTitle": "Letter Z Song (Lyrics Edition)",
    "originalTitle": "The German Letter Z - Learn And Sing The ABC With Lyrics - ABC for Toddlers",
    "duration": "2:31",
    "category": "alphabet",
    "topicTag": "Letter Z",
    "focusLetter": "Z"
  },
  {
    "index": 77,
    "videoId": "gR_Lcr49EjI",
    "shortTitle": "Full German Alphabet A–Z (52 Min)",
    "originalTitle": "The Whole German Alphabet - German Letters From A to Z With Lyrics - ABC For Kids",
    "duration": "52:38",
    "category": "alphabet",
    "topicTag": "Full A–Z",
    "topicKey": "alphabetOverview"
  },
  {
    "index": 78,
    "videoId": "a-mSGwsT-BA",
    "shortTitle": "33-Min German Songs Compilation",
    "originalTitle": "Nursery Rhymes For Children | German Songs For Beginners | Learning German",
    "duration": "33:20",
    "category": "songs",
    "topicTag": "Compilation",
    "topicKey": "alphabetOverview"
  },
  {
    "index": 79,
    "videoId": "nn8bcBQFr8k",
    "shortTitle": "German ABC Song with Lyrics",
    "originalTitle": "German ABC song for kids | Learn and sing the german alphabet with lyrics | Songs for Toddlers",
    "duration": "2:25",
    "category": "alphabet",
    "topicTag": "Full A–Z",
    "topicKey": "alphabetOverview"
  },
  {
    "index": 80,
    "videoId": "Ke_uxRL9Xtk",
    "shortTitle": "Brush Your Teeth (Good Habits)",
    "originalTitle": "Brush Your Teeth Song | Good Habits | Nursery Rhymes for Children German | how to brush your teeth",
    "duration": "3:32",
    "category": "songs",
    "topicTag": "Daily Habits",
    "topicKey": "habits"
  },
  {
    "index": 81,
    "videoId": "uvAxz9M8Gag",
    "shortTitle": "Animal Alphabet Song (A–Z)",
    "originalTitle": "Animal Alphabet Song | Learn the German Alphabet and Animal Names | ABC Song for Kids and Children",
    "duration": "2:51",
    "category": "alphabet",
    "topicTag": "Animals A–Z",
    "topicKey": "animals"
  },
  {
    "index": 82,
    "videoId": "GE4GISZFOA0",
    "shortTitle": "Letter A Song (Mini Song)",
    "originalTitle": "Letter A Song | Learn the German Alphabet | Alphabet Song for Kids | Nursery Rhymes | ABC Song",
    "duration": "2:00",
    "category": "alphabet",
    "topicTag": "Letter A",
    "focusLetter": "A"
  },
  {
    "index": 83,
    "videoId": "18F_pModTUM",
    "shortTitle": "Letter B Song (Mini Song)",
    "originalTitle": "Letter B Song | Let's Learn the German Alphabet | Learning Videos for Toddlers | Songs for Children",
    "duration": "2:00",
    "category": "alphabet",
    "topicTag": "Letter B",
    "focusLetter": "B"
  },
  {
    "index": 84,
    "videoId": "Mk8Sk8ymNow",
    "shortTitle": "Letter C Song (Mini Song)",
    "originalTitle": "Letter C Song | Learning German Language for Toddlers | Songs for Kids to sing | ABC Song",
    "duration": "2:00",
    "category": "alphabet",
    "topicTag": "Letter C",
    "focusLetter": "C"
  },
  {
    "index": 85,
    "videoId": "B5pbT9lNEZM",
    "shortTitle": "Letter D Song (Mini Song)",
    "originalTitle": "Letter D Song | Learning German Language for Toddlers | Songs for Kids to sing | ABC Song",
    "duration": "1:45",
    "category": "alphabet",
    "topicTag": "Letter D",
    "focusLetter": "D"
  },
  {
    "index": 86,
    "videoId": "LobQH5tQlT8",
    "shortTitle": "Letter G Song (Mini Song)",
    "originalTitle": "learn letter G in german - German alphabet | Der Buchstabe G - Learn german for kids",
    "duration": "1:56",
    "category": "alphabet",
    "topicTag": "Letter G",
    "focusLetter": "G"
  },
  {
    "index": 87,
    "videoId": "hdqn0S6X9ic",
    "shortTitle": "Letter H Song (Mini Song)",
    "originalTitle": "learn letter H in german - Learn german for kids - German alphabet | Der Buchstabe H",
    "duration": "1:56",
    "category": "alphabet",
    "topicTag": "Letter H",
    "focusLetter": "H"
  },
  {
    "index": 88,
    "videoId": "iPXrsCszG_A",
    "shortTitle": "Letter K Song (Mini Song)",
    "originalTitle": "German alphabet | Der Buchstabe K - Learn german lesson 1 - learn letter K in german",
    "duration": "1:56",
    "category": "alphabet",
    "topicTag": "Letter K",
    "focusLetter": "K"
  },
  {
    "index": 89,
    "videoId": "nmGXiXHnUTk",
    "shortTitle": "German Vowels Song (A, E, I, O, U)",
    "originalTitle": "THE VOCALS - german nursery rhymes with lyrics - german language lessons for beginners",
    "duration": "9:41",
    "category": "umlauts",
    "topicTag": "Vowels",
    "topicKey": "vowels"
  }
];
