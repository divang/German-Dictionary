export interface CinemaSubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  german: string;
  english: string;
  devanagari: string;
  speaker?: string;
}

export interface CinemaVideoSession {
  videoId: string;
  title: string;
  channelName: string;
  level: string;
  topic: string;
  source: 'curated' | 'ai-scan' | 'transcript-import';
  scannedWindowLabel?: string;
  cues: CinemaSubtitleCue[];
}

export interface CinemaWordPart {
  german: string;
  english: string;
  devanagari?: string;
  partOfSpeech: string;
  grammarTags: string[];
}

export interface CinemaWordInspection {
  word: string;
  phrase?: string;
  baseForm: string;
  article?: string;
  partOfSpeech: string;
  grammarTags: string[];
  englishMeaning: string;
  hindiMeaning: string;
  devanagari: string;
  ipa: string;
  pronunciationTip: string;
  contextualNote: string;
  wordParts: CinemaWordPart[];
}

export interface CinemaLineExplanation {
  sentenceGerman: string;
  sentenceEnglish: string;
  devanagariFull: string;
  hindiTranslation: string;
  literalBreakdown: string;
  grammarPoint: string;
  pronunciationFocus: string;
  keyWords: {
    german: string;
    devanagari: string;
    meaning: string;
    role: string;
  }[];
}

export interface SavedCinemaVocabItem {
  id: string;
  german: string;
  devanagari: string;
  english: string;
  hindi: string;
  partOfSpeech?: string;
  videoId: string;
  videoTitle: string;
  timestampSec: number;
  contextSentence?: string;
  savedAt: number;
}

export type SubtitleWordTone = 'verb' | 'noun' | 'pronoun' | 'modifier' | 'default';

export interface SubtitleToken {
  text: string;
  cleanWord: string;
  isWord: boolean;
  tone: SubtitleWordTone;
}
