import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GitCompareArrows,
  Layers,
  Loader2,
  Search,
  Sparkles,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { ALL_PRONOUNS, PARTS_OF_SPEECH_GUIDES } from '../data/basicsReference';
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
  type GrammarCaseType,
  type GrammarSubTab,
} from '../data/grammarData';
import type { PronounCategory } from '../types/basics';
import { playGermanAudio } from '../utils/audioPlayer';
import { SpeakCheckButton } from '../context/PronunciationCheckContext';

interface GrammarHubViewProps {
  onLookupWordInDictionary: (word: string) => void;
}

const GRAMMAR_SUB_TABS: { id: GrammarSubTab; label: string; german: string }[] = [
  { id: 'nouns', label: 'Nouns', german: 'Nomen' },
  { id: 'pronouns', label: 'Pronouns', german: 'Pronomen' },
  { id: 'verbs', label: 'Verbs & Cases', german: 'Verben & Kasus' },
  { id: 'pos', label: 'Parts of Speech', german: 'Wortarten' },
];

const PRONOUN_FILTER_TABS: { id: PronounCategory | 'all'; label: string; hint: string }[] = [
  {
    id: 'nominative',
    label: 'Nominative (Subject)',
    hint: 'The doer of the action — answers "Who?" (Wer?). Example: Ich lerne Deutsch.',
  },
  {
    id: 'accusative',
    label: 'Accusative (Direct Object)',
    hint: 'Receives the direct action — answers "Whom?" (Wen?). Example: Er sieht mich.',
  },
  {
    id: 'dative',
    label: 'Dative (Indirect Object)',
    hint: 'Recipient of the action — answers "To whom?" (Wem?). Example: Kannst du mir helfen?',
  },
  {
    id: 'possessive',
    label: 'Possessive (My / Your)',
    hint: 'Shows ownership. Add -e before feminine or plural nouns (mein Buch, meine Tasche).',
  },
  {
    id: 'other',
    label: 'Reflexive & Indefinite',
    hint: 'Essential everyday pronouns like sich (oneself), man (people), jemand, niemand, alles.',
  },
  {
    id: 'all',
    label: 'All Pronouns',
    hint: 'Complete deck of all German pronouns with Hindi sound, small examples, Listen & Verify.',
  },
];

const CASE_BADGE_STYLES: Record<GrammarCaseType, string> = {
  nominative: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  accusative: 'bg-blue-50 text-blue-800 border-blue-200',
  dative: 'bg-amber-50 text-amber-800 border-amber-200',
  'dative-accusative': 'bg-violet-50 text-violet-800 border-violet-200',
};

function renderHighlightedSentence(sentence: string, token: string) {
  if (!token) return sentence;
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(\\b${escaped}\\b)`, 'i');
  const parts = sentence.split(regex);
  if (parts.length === 1) return sentence;
  return parts.map((part, idx) =>
    part.toLowerCase() === token.toLowerCase() ? (
      <mark
        key={idx}
        className="bg-amber-100 text-slate-900 font-semibold px-1 py-0.5 rounded"
      >
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

export function GrammarHubView({ onLookupWordInDictionary }: GrammarHubViewProps) {
  const [activeTab, setActiveTab] = useState<GrammarSubTab>('nouns');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  // Pronouns state
  const [pronounCategory, setPronounCategory] = useState<PronounCategory | 'all'>('nominative');

  // Verbs & Cases state
  const [selectedSpotlightPronounId, setSelectedSpotlightPronounId] = useState<string>('er');
  const [verbCaseFilter, setVerbCaseFilter] = useState<'all' | GrammarCaseType>('all');
  const [verbSearch, setVerbSearch] = useState<string>('');

  // Parts of speech state
  const [selectedPosId, setSelectedPosId] = useState<string>('all');

  const handleSpeak = async (id: string, text: string, slow = false) => {
    const spoken = cleanGrammarSpokenText(text);
    if (!spoken) return;
    setAudioNotice(null);
    setPlayingId(id);
    try {
      const result = await playGermanAudio(spoken, { slow });
      if (result.error) {
        setAudioNotice(result.error);
      }
    } finally {
      setPlayingId((curr) => (curr === id ? null : curr));
    }
  };

  const filteredPronouns = useMemo(() => {
    if (pronounCategory === 'all') return ALL_PRONOUNS;
    return ALL_PRONOUNS.filter((p) => p.category === pronounCategory);
  }, [pronounCategory]);

  const activePronounHint = useMemo(
    () => PRONOUN_FILTER_TABS.find((t) => t.id === pronounCategory)?.hint ?? '',
    [pronounCategory],
  );

  const spotlightPronounRow = useMemo(
    () => findPronounMatrixRow(PRONOUN_CASE_MATRIX, selectedSpotlightPronounId),
    [selectedSpotlightPronounId],
  );

  const caseCounts = useMemo(() => getCaseCounts(VERB_CASE_COMPARISON_ROWS), []);

  const filteredVerbRows = useMemo(
    () => filterVerbCaseRows(VERB_CASE_COMPARISON_ROWS, verbCaseFilter, verbSearch),
    [verbCaseFilter, verbSearch],
  );

  const filteredPosGuides = useMemo(() => {
    if (selectedPosId === 'all') return PARTS_OF_SPEECH_GUIDES;
    return PARTS_OF_SPEECH_GUIDES.filter((g) => g.id === selectedPosId);
  }, [selectedPosId]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              German Grammar · व्याकरण और केस तुलना
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
              Nouns, Pronouns, Verbs &amp; Parts of Speech
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl">
              Master German nouns, all common pronouns with Devanagari Hindi sounds, infinitive
              verbs, and how <span className="font-medium text-slate-800">Nominative</span>,{' '}
              <span className="font-medium text-slate-800">Accusative</span>, and{' '}
              <span className="font-medium text-slate-800">Dative</span> transform articles and
              pronouns — with Listen &amp; Verify on every word and example.
            </p>
          </div>
        </div>

        {/* Sub-tab Switcher */}
        <div
          role="tablist"
          aria-label="German Grammar Sections"
          className="mt-5 flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100"
        >
          {GRAMMAR_SUB_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 min-h-[40px] text-sm font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`ml-1.5 text-xs ${
                    isActive ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {tab.german}
                </span>
              </button>
            );
          })}
        </div>

        {audioNotice && (
          <div
            role="status"
            className="mt-3 px-3.5 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-2"
          >
            <span>{audioNotice}</span>
            <button
              type="button"
              onClick={() => setAudioNotice(null)}
              aria-label="Dismiss audio notice"
              className="p-1 text-amber-800 hover:text-amber-950 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* 1. NOUNS (NOMEN)                                                  */}
      {/* ================================================================= */}
      {activeTab === 'nouns' && (
        <section aria-label="German Nouns and Article Cases" className="space-y-6">
          {/* Gender Rules Grid */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-700" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-slate-900">
                German Noun Rules &amp; Gender Shortcuts (der · die · das)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {NOUN_GENDER_RULES.map((rule) => {
                const exKey = `noun-rule-${rule.id}`;
                return (
                  <article
                    key={rule.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center justify-center min-w-[44px] px-2.5 py-1 rounded-lg bg-slate-900 text-white font-display text-base font-semibold">
                            {rule.article}
                          </span>
                          <div>
                            <h3 className="font-display text-lg font-semibold text-slate-900">
                              {rule.title}
                            </h3>
                            <p className="text-xs font-devanagari text-blue-700 font-medium">
                              {rule.devanagari} · {rule.hindiLabel}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {rule.endings.map((ending) => (
                          <span
                            key={ending}
                            className="px-2 py-0.5 text-xs font-medium rounded-md bg-slate-100 text-slate-700 border border-slate-200/80"
                          >
                            {ending}
                          </span>
                        ))}
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{rule.memoryTip}</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/90 rounded-lg p-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {rule.exampleGerman}{' '}
                          <span className="font-normal text-xs text-slate-500">
                            ({rule.exampleEnglish})
                          </span>
                        </p>
                        <p className="font-devanagari text-xs text-blue-700 font-medium">
                          {rule.exampleDevanagari}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleSpeak(exKey, rule.exampleGerman, false)}
                          aria-label={`Listen to ${rule.exampleGerman}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg bg-white border border-slate-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
                        >
                          {playingId === exKey ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>Listen</span>
                        </button>
                        <SpeakCheckButton
                          targetText={rule.exampleGerman}
                          devanagari={rule.exampleDevanagari}
                          variant="icon"
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Noun Article Case Table: Nominative vs Accusative vs Dative */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 space-y-1">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Noun Articles Across Cases (Nominative → Accusative → Dative)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Quick memory trick: in <span className="font-semibold text-blue-700">Accusative</span>,
                ONLY masculine changes (<span className="font-semibold">der → den</span>,{' '}
                <span className="font-semibold">ein → einen</span>). In{' '}
                <span className="font-semibold text-amber-800">Dative</span>, all four shift!
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <th className="py-3 px-4">Gender</th>
                    <th className="py-3 px-4">Nominative (Subject)</th>
                    <th className="py-3 px-4">Accusative (Direct Object)</th>
                    <th className="py-3 px-4">Dative (Indirect Object)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {NOUN_CASE_ARTICLE_TABLE.map((row) => {
                    const nomKey = `noun-tbl-nom-${row.id}`;
                    const accKey = `noun-tbl-acc-${row.id}`;
                    const datKey = `noun-tbl-dat-${row.id}`;
                    return (
                      <tr key={row.id} className="align-top hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-display font-semibold text-slate-900">
                            {row.genderLabel}
                          </div>
                          <div className="text-xs font-devanagari text-slate-500">
                            {row.hindiGender}
                          </div>
                        </td>

                        {/* Nominative cell */}
                        <td className="py-3.5 px-4 space-y-1.5">
                          <div className="flex items-baseline gap-2">
                            <span className="font-display text-base font-semibold text-emerald-800">
                              {row.nominativeDef} / {row.nominativeIndef}
                            </span>
                            <span className="font-devanagari text-xs text-blue-700">
                              {row.nominativeDevanagari}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-800">
                            {row.nominativeExample}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {row.nominativeExampleEnglish}
                          </p>
                          <div className="flex items-center gap-1 pt-0.5">
                            <button
                              type="button"
                              onClick={() => void handleSpeak(nomKey, row.nominativeExample, false)}
                              aria-label={`Listen to ${row.nominativeExample}`}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-slate-100 text-blue-700 hover:bg-blue-50 cursor-pointer"
                            >
                              {playingId === nomKey ? (
                                <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                              ) : (
                                <Volume2 className="w-3 h-3" aria-hidden="true" />
                              )}
                              <span>Listen</span>
                            </button>
                            <SpeakCheckButton
                              targetText={row.nominativeExample}
                              variant="icon"
                            />
                          </div>
                        </td>

                        {/* Accusative cell */}
                        <td
                          className={`py-3.5 px-4 space-y-1.5 ${
                            row.accusativeChanged ? 'bg-blue-50/40' : ''
                          }`}
                        >
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span
                              className={`font-display text-base font-semibold ${
                                row.accusativeChanged ? 'text-blue-800' : 'text-slate-800'
                              }`}
                            >
                              {row.accusativeDef} / {row.accusativeIndef}
                            </span>
                            {row.accusativeChanged && (
                              <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded bg-blue-100 text-blue-800">
                                Changes!
                              </span>
                            )}
                          </div>
                          <p className="font-devanagari text-xs text-blue-700">
                            {row.accusativeDevanagari}
                          </p>
                          <p className="text-xs font-medium text-slate-800">
                            {row.accusativeExample}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {row.accusativeExampleEnglish}
                          </p>
                          <div className="flex items-center gap-1 pt-0.5">
                            <button
                              type="button"
                              onClick={() => void handleSpeak(accKey, row.accusativeExample, false)}
                              aria-label={`Listen to ${row.accusativeExample}`}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-white border border-slate-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
                            >
                              {playingId === accKey ? (
                                <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                              ) : (
                                <Volume2 className="w-3 h-3" aria-hidden="true" />
                              )}
                              <span>Listen</span>
                            </button>
                            <SpeakCheckButton
                              targetText={row.accusativeExample}
                              variant="icon"
                            />
                          </div>
                        </td>

                        {/* Dative cell */}
                        <td className="py-3.5 px-4 space-y-1.5 bg-amber-50/35">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-display text-base font-semibold text-amber-900">
                              {row.dativeDef} / {row.dativeIndef}
                            </span>
                            <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded bg-amber-100 text-amber-900">
                              Shifts
                            </span>
                          </div>
                          <p className="font-devanagari text-xs text-blue-700">
                            {row.dativeDevanagari}
                          </p>
                          <p className="text-xs font-medium text-slate-800">
                            {row.dativeExample}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {row.dativeExampleEnglish}
                          </p>
                          <div className="flex items-center gap-1 pt-0.5">
                            <button
                              type="button"
                              onClick={() => void handleSpeak(datKey, row.dativeExample, false)}
                              aria-label={`Listen to ${row.dativeExample}`}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-white border border-slate-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
                            >
                              {playingId === datKey ? (
                                <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                              ) : (
                                <Volume2 className="w-3 h-3" aria-hidden="true" />
                              )}
                              <span>Listen</span>
                            </button>
                            <SpeakCheckButton
                              targetText={row.dativeExample}
                              variant="icon"
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Everyday Noun Practice Cards */}
          <div className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Everyday Nouns — Singular, Plural &amp; Speaking Drill
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {NOUN_PRACTICE_WORDS.map((noun) => {
                const wKey = `noun-w-${noun.id}`;
                const sKey = `noun-s-${noun.id}`;
                const fullNoun = `${noun.article} ${noun.singular}`;
                return (
                  <article
                    key={noun.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-xs font-semibold text-slate-500">
                              {noun.article}
                            </span>
                            <h3 className="font-display text-xl font-semibold text-slate-900">
                              {noun.singular}
                            </h3>
                          </div>
                          <p className="text-xs text-slate-500">Plural: {noun.plural}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleSpeak(wKey, fullNoun, false)}
                            aria-label={`Listen to ${fullNoun}`}
                            className="p-1.5 min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                          >
                            {playingId === wKey ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <SpeakCheckButton
                            targetText={fullNoun}
                            devanagari={noun.devanagari}
                            variant="icon"
                          />
                        </div>
                      </div>

                      <p className="font-devanagari text-sm font-semibold text-blue-700">
                        {noun.devanagari}
                      </p>
                      <p className="text-xs text-slate-700">
                        {noun.english} · <span className="font-devanagari">{noun.hindi}</span>
                      </p>
                      <p className="text-[11px] text-slate-500">{noun.ruleCue}</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium text-slate-900 leading-snug">
                          {noun.sentenceGerman}
                        </p>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleSpeak(sKey, noun.sentenceGerman, false)}
                            aria-label={`Listen to sentence for ${noun.singular}`}
                            className="p-1 min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded bg-white border border-slate-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
                          >
                            {playingId === sKey ? (
                              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-3 h-3" aria-hidden="true" />
                            )}
                          </button>
                          <SpeakCheckButton
                            targetText={noun.sentenceGerman}
                            devanagari={noun.sentenceDevanagari}
                            variant="icon"
                          />
                        </div>
                      </div>
                      <p className="font-devanagari text-[11px] text-blue-700">
                        {noun.sentenceDevanagari}
                      </p>
                      <p className="text-[11px] text-slate-600">{noun.sentenceEnglish}</p>
                      <p className="font-devanagari text-[11px] text-slate-500">
                        {noun.sentenceHindi}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onLookupWordInDictionary(noun.singular)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer self-start"
                    >
                      <span>Open in Dictionary</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 2. PRONOUNS (PRONOMEN)                                            */}
      {/* ================================================================= */}
      {activeTab === 'pronouns' && (
        <section aria-label="German Pronouns with Hindi Sound and Case Comparison" className="space-y-6">
          {/* Master Pronoun Comparison Table across Nominative, Accusative, Dative */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-700" aria-hidden="true" />
                  <h2 className="font-display text-xl font-semibold text-slate-900">
                    All 9 Common Pronouns — Hindi Sound &amp; Case Chart
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-600">
                  Compare <span className="font-semibold text-slate-800">ich, du, er, sie, es, wir, ihr, sie, Sie</span>{' '}
                  across Nominative, Accusative, and Dative with Devanagari pronunciation, short
                  examples, Listen, and Verify.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[920px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <th className="py-3 px-4 w-[140px]">Person</th>
                    <th className="py-3 px-4">Nominative (Subject · Wer?)</th>
                    <th className="py-3 px-4">Accusative (Direct · Wen?)</th>
                    <th className="py-3 px-4">Dative (Indirect · Wem?)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {PRONOUN_CASE_MATRIX.map((row) => {
                    const cells = [
                      {
                        key: 'nom',
                        cell: row.nominative,
                        bg: '',
                        accent: 'text-emerald-800',
                      },
                      {
                        key: 'acc',
                        cell: row.accusative,
                        bg: row.accusative.changedFromNominative ? 'bg-blue-50/35' : '',
                        accent: row.accusative.changedFromNominative
                          ? 'text-blue-800'
                          : 'text-slate-900',
                      },
                      {
                        key: 'dat',
                        cell: row.dative,
                        bg: row.dative.changedFromNominative ? 'bg-amber-50/35' : '',
                        accent: 'text-amber-900',
                      },
                    ];

                    return (
                      <tr key={row.id} className="align-top hover:bg-slate-50/40">
                        <td className="py-3.5 px-4">
                          <div className="text-xs font-semibold text-slate-800">
                            {row.personLabel}
                          </div>
                          <div className="mt-1 text-[11px] text-slate-500">
                            Possessive:{' '}
                            <span className="font-medium text-slate-700">{row.possessiveBase}</span>
                          </div>
                          <div className="font-devanagari text-[11px] text-blue-700">
                            {row.possessiveDevanagari}
                          </div>
                        </td>

                        {cells.map(({ key, cell, bg, accent }) => {
                          const wKey = `pm-w-${row.id}-${key}`;
                          const exKey = `pm-ex-${row.id}-${key}`;
                          return (
                            <td key={key} className={`py-3.5 px-4 space-y-2 ${bg}`}>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex items-baseline gap-2">
                                    <span className={`font-display text-lg font-semibold ${accent}`}>
                                      {cell.form}
                                    </span>
                                    <span className="font-devanagari text-sm font-semibold text-blue-700">
                                      {cell.devanagari}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600">
                                    {cell.english} ·{' '}
                                    <span className="font-devanagari">{cell.hindi}</span>
                                  </p>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => void handleSpeak(wKey, cell.spokenText, false)}
                                    aria-label={`Listen to pronoun ${cell.form}`}
                                    className="p-1.5 min-w-[30px] min-h-[30px] inline-flex items-center justify-center rounded-md bg-white border border-slate-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
                                  >
                                    {playingId === wKey ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                    ) : (
                                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    )}
                                  </button>
                                  <SpeakCheckButton
                                    targetText={cell.spokenText}
                                    displayLabel={cell.form}
                                    devanagari={cell.devanagari}
                                    variant="icon"
                                  />
                                </div>
                              </div>

                              <div className="bg-white/90 border border-slate-200/80 rounded-lg p-2.5 space-y-1">
                                <div className="flex items-start justify-between gap-1.5">
                                  <p className="text-xs font-medium text-slate-900 leading-snug">
                                    {cell.exampleGerman}
                                  </p>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleSpeak(exKey, cell.exampleGerman, false)
                                      }
                                      aria-label={`Listen to example ${cell.exampleGerman}`}
                                      className="p-1 min-w-[26px] min-h-[26px] inline-flex items-center justify-center rounded bg-slate-50 text-blue-700 hover:bg-blue-50 cursor-pointer"
                                    >
                                      {playingId === exKey ? (
                                        <Loader2
                                          className="w-3 h-3 animate-spin"
                                          aria-hidden="true"
                                        />
                                      ) : (
                                        <Volume2 className="w-3 h-3" aria-hidden="true" />
                                      )}
                                    </button>
                                    <SpeakCheckButton
                                      targetText={cell.exampleGerman}
                                      devanagari={cell.exampleDevanagari}
                                      variant="icon"
                                    />
                                  </div>
                                </div>
                                <p className="font-devanagari text-[11px] text-blue-700">
                                  {cell.exampleDevanagari}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {cell.exampleEnglish} ·{' '}
                                  <span className="font-devanagari">{cell.exampleHindi}</span>
                                </p>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Filterable Pronoun Practice Cards (including Possessive & Reflexive/Indefinite) */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Pronoun Practice Cards — Listen, Slow &amp; Verify
                </h3>
                <span className="text-xs text-slate-500">
                  Showing {filteredPronouns.length} pronouns
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {PRONOUN_FILTER_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPronounCategory(t.id)}
                    className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      pronounCategory === t.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="text-xs sm:text-sm text-slate-600">{activePronounHint}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPronouns.map((p, idx) => {
                const wKey = `gr-pro-w-${p.category}-${p.german}-${idx}`;
                const sKey = `gr-pro-s-${p.category}-${p.german}-${idx}`;
                const sSlowKey = `gr-pro-slow-${p.category}-${p.german}-${idx}`;
                return (
                  <article
                    key={`${p.category}-${p.german}-${idx}`}
                    className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            {p.category}
                          </span>
                          <h4 className="font-display text-2xl font-semibold text-slate-900">
                            {p.german}
                          </h4>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleSpeak(wKey, p.german, false)}
                            aria-label={`Listen to ${p.german}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                          >
                            {playingId === wKey ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>Listen</span>
                          </button>
                          <SpeakCheckButton
                            targetText={p.german}
                            devanagari={p.devanagari}
                            variant="compact"
                          />
                        </div>
                      </div>
                      <p className="font-devanagari text-base font-semibold text-blue-700">
                        {p.devanagari}
                      </p>
                      <p className="text-sm text-slate-700">
                        {p.english} · <span className="font-devanagari">{p.hindi}</span>
                      </p>
                      <p className="text-xs text-slate-500">{p.note}</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium text-slate-900 leading-snug">
                          {p.sentenceGerman}
                        </p>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleSpeak(sKey, p.sentenceGerman, false)}
                            aria-label={`Listen to example for ${p.german}`}
                            className="p-1.5 min-w-[30px] min-h-[30px] inline-flex items-center justify-center rounded-md bg-white border border-slate-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
                          >
                            {playingId === sKey ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleSpeak(sSlowKey, p.sentenceGerman, true)}
                            aria-label={`Listen slowly to example for ${p.german}`}
                            className="px-2 py-1 min-h-[30px] text-[11px] font-medium rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            Slow
                          </button>
                          <SpeakCheckButton targetText={p.sentenceGerman} variant="icon" />
                        </div>
                      </div>
                      <p className="text-xs text-slate-600">{p.sentenceEnglish}</p>
                      <p className="text-xs font-devanagari text-slate-500">{p.sentenceHindi}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 3. VERBS & CASES (INFINITIVE, NOMINATIVE, ACCUSATIVE, DATIVE)     */}
      {/* ================================================================= */}
      {activeTab === 'verbs' && (
        <section
          aria-label="German Verbs, Infinitive Forms, and Case Impact on Pronouns"
          className="space-y-6"
        >
          {/* Interactive Pronoun-Shift Spotlight across Nominative, Accusative, Dative */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-start gap-2">
                  <GitCompareArrows
                    className="w-5 h-5 text-blue-700 mt-1 shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="font-display text-xl font-semibold text-slate-900 leading-snug">
                    See How Verb Cases Change a Pronoun Side-by-Side
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-600">
                  Pick any pronoun below to compare how Nominative, Accusative, and Dative verbs
                  transform it in real sentences.
                </p>
              </div>
            </div>

            {/* Pronoun Selector Pills */}
            <div
              role="group"
              aria-label="Select pronoun to compare across cases"
              className="flex flex-wrap gap-2"
            >
              {PRONOUN_CASE_MATRIX.map((pRow) => {
                const isSelected = pRow.id === spotlightPronounRow.id;
                return (
                  <button
                    key={pRow.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSpotlightPronounId(pRow.id)}
                    className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border cursor-pointer ${
                      isSelected
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className="font-semibold">{pRow.nominative.form}</span>
                    <span className={`ml-1.5 font-devanagari ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                      ({pRow.nominative.devanagari})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 3-Column Comparison Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  id: 'nom',
                  badge: 'Nominative (Subject)',
                  badgeClass: CASE_BADGE_STYLES.nominative,
                  cue: 'Doer of the verb (sein, lernen, kommen)',
                  cell: spotlightPronounRow.nominative,
                },
                {
                  id: 'acc',
                  badge: 'Accusative (Direct Object)',
                  badgeClass: CASE_BADGE_STYLES.accusative,
                  cue: 'After Accusative verbs (sehen, kennen, hören, fragen)',
                  cell: spotlightPronounRow.accusative,
                },
                {
                  id: 'dat',
                  badge: 'Dative (Indirect Object)',
                  badgeClass: CASE_BADGE_STYLES.dative,
                  cue: 'After Dative verbs (helfen, danken, gefallen, geben)',
                  cell: spotlightPronounRow.dative,
                },
              ].map((col) => {
                const sKey = `spot-${spotlightPronounRow.id}-${col.id}`;
                return (
                  <div
                    key={col.id}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border ${col.badgeClass}`}
                      >
                        {col.badge}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-2xl font-semibold text-slate-900">
                          {col.cell.form}
                        </span>
                        <span className="font-devanagari text-sm font-semibold text-blue-700">
                          {col.cell.devanagari}
                        </span>
                        <span className="text-xs text-slate-500">
                          ({col.cell.english})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">{col.cue}</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1.5">
                      <p className="text-sm font-semibold text-slate-900">
                        {col.cell.exampleGerman}
                      </p>
                      <p className="font-devanagari text-xs text-blue-700">
                        {col.cell.exampleDevanagari}
                      </p>
                      <p className="text-xs text-slate-600">{col.cell.exampleEnglish}</p>
                      <p className="font-devanagari text-xs text-slate-500">
                        {col.cell.exampleHindi}
                      </p>
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleSpeak(sKey, col.cell.exampleGerman, false)}
                          aria-label={`Listen to ${col.cell.exampleGerman}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] text-xs font-medium rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                        >
                          {playingId === sKey ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>Listen</span>
                        </button>
                        <SpeakCheckButton
                          targetText={col.cell.exampleGerman}
                          devanagari={col.cell.exampleDevanagari}
                          variant="compact"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Main Tabular Comparison: Infinitive Verb | Case & Pronoun Impact | Conjugation | Example + Listen & Verify */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">
                    Verb Case &amp; Pronoun Impact Comparison Table
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    Compare Infinitive verbs by case (Nominative, Accusative, Dative, and Two-Object
                    Verbs) to see the exact pronoun &amp; article shift with Listen and Verify.
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-72 shrink-0">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={verbSearch}
                    onChange={(e) => setVerbSearch(e.target.value)}
                    placeholder="Search verb or pronoun (helfen, dir)..."
                    aria-label="Filter verbs by infinitive, meaning, or pronoun"
                    className="w-full pl-9 pr-3 py-2 min-h-[38px] text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Case Filter Buttons */}
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter verbs by grammatical case">
                {(
                  [
                    { id: 'all', label: `All Cases (${caseCounts.all})` },
                    { id: 'nominative', label: `Nominative (${caseCounts.nominative})` },
                    { id: 'accusative', label: `Accusative (${caseCounts.accusative})` },
                    { id: 'dative', label: `Dative (${caseCounts.dative})` },
                    {
                      id: 'dative-accusative',
                      label: `Dative + Accusative (${caseCounts['dative-accusative']})`,
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={verbCaseFilter === item.id}
                    onClick={() => setVerbCaseFilter(item.id)}
                    className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      verbCaseFilter === item.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredVerbRows.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <p className="text-sm font-medium text-slate-700">
                  No verbs match &ldquo;{verbSearch}&rdquo; in this case filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setVerbCaseFilter('all');
                    setVerbSearch('');
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[960px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <th className="py-3 px-4 w-[180px]">Infinitive Verb</th>
                      <th className="py-3 px-4 w-[240px]">Case &amp; Pronoun Impact</th>
                      <th className="py-3 px-4 w-[200px]">Present Conjugation</th>
                      <th className="py-3 px-4">Example Sentence · Listen &amp; Verify</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredVerbRows.map((row) => {
                      const infKey = `verb-inf-${row.id}`;
                      const exKey = `verb-ex-${row.id}`;
                      const exSlowKey = `verb-ex-slow-${row.id}`;
                      return (
                        <tr key={row.id} className="align-top hover:bg-slate-50/50">
                          {/* Infinitive Column */}
                          <td className="py-4 px-4 space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="font-display text-lg font-semibold text-slate-900">
                                  {row.infinitive}
                                </div>
                                <div className="font-devanagari text-xs font-semibold text-blue-700">
                                  {row.infinitiveDevanagari}
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => void handleSpeak(infKey, row.infinitive, false)}
                                  aria-label={`Listen to verb ${row.infinitive}`}
                                  className="p-1.5 min-w-[30px] min-h-[30px] inline-flex items-center justify-center rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                                >
                                  {playingId === infKey ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                  ) : (
                                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  )}
                                </button>
                                <SpeakCheckButton
                                  targetText={row.infinitive}
                                  devanagari={row.infinitiveDevanagari}
                                  variant="icon"
                                />
                              </div>
                            </div>
                            <div className="text-xs text-slate-700">{row.english}</div>
                            <div className="font-devanagari text-xs text-slate-500">
                              {row.hindi}
                            </div>
                          </td>

                          {/* Case & Pronoun Impact Column */}
                          <td className="py-4 px-4 space-y-2">
                            <span
                              className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border ${CASE_BADGE_STYLES[row.caseType]}`}
                            >
                              {row.caseLabel}
                            </span>
                            <div className="text-xs font-semibold text-slate-900">
                              {row.pronounShift}
                            </div>
                            <div className="text-[11px] text-slate-600">
                              Article: <span className="font-medium text-slate-800">{row.articleShift}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-relaxed">
                              {row.pronounImpactNote}
                            </p>
                          </td>

                          {/* Conjugation Preview */}
                          <td className="py-4 px-4 space-y-1.5">
                            <p className="text-xs font-medium text-slate-800 leading-relaxed">
                              {row.conjugationShort}
                            </p>
                            <button
                              type="button"
                              onClick={() => onLookupWordInDictionary(row.infinitive)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                            >
                              <span>Dictionary</span>
                              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </td>

                          {/* Example & Practice Column */}
                          <td className="py-4 px-4 space-y-2">
                            <div className="space-y-1">
                              <p className="text-sm font-medium text-slate-900 leading-snug">
                                {renderHighlightedSentence(row.exampleGerman, row.highlightedToken)}
                              </p>
                              <p className="font-devanagari text-xs text-blue-700 font-medium">
                                {row.exampleDevanagari}
                              </p>
                              <p className="text-xs text-slate-600">{row.exampleEnglish}</p>
                              <p className="font-devanagari text-xs text-slate-500">
                                {row.exampleHindi}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              <button
                                type="button"
                                onClick={() => void handleSpeak(exKey, row.exampleGerman, false)}
                                aria-label={`Listen to example for ${row.infinitive}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] text-xs font-medium rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                              >
                                {playingId === exKey ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                                <span>Listen</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleSpeak(exSlowKey, row.exampleGerman, true)}
                                aria-label={`Listen slowly to example for ${row.infinitive}`}
                                className="px-2.5 py-1.5 min-h-[32px] text-xs font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                              >
                                Slow
                              </button>
                              <SpeakCheckButton
                                targetText={row.exampleGerman}
                                devanagari={row.exampleDevanagari}
                                variant="compact"
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Infinitive Form & Present-Tense Conjugation Formula */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 space-y-1">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Infinitive Form &amp; Present-Tense Conjugation Formula (lernen → lern- + ending)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Almost every German infinitive ends in <span className="font-semibold">-en</span>{' '}
                (e.g. <em>lernen</em>, <em>machen</em>, <em>helfen</em>). Drop <code>-en</code> to
                get the stem, then attach the pronoun ending below. Notice that{' '}
                <span className="font-semibold">wir</span> and{' '}
                <span className="font-semibold">sie / Sie</span> always keep the full Infinitive!
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <th className="py-2.5 px-4">Pronoun</th>
                    <th className="py-2.5 px-4">Ending</th>
                    <th className="py-2.5 px-4">Conjugated (lernen)</th>
                    <th className="py-2.5 px-4">Mini Example</th>
                    <th className="py-2.5 px-4 text-right">Listen &amp; Verify</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {VERB_INFINITIVE_PATTERN_ROWS.map((item) => {
                    const rowKey = `inf-pat-${item.pronoun}`;
                    return (
                      <tr key={item.pronoun} className="hover:bg-slate-50/50">
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-900">{item.pronoun}</span>{' '}
                          <span className="font-devanagari text-xs text-blue-700">
                            ({item.pronounDevanagari})
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-100 text-slate-800 border border-slate-200">
                            {item.ending}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-display font-semibold text-slate-900">
                            {item.conjugatedForm}
                          </span>{' '}
                          <span className="font-devanagari text-xs text-blue-700">
                            {item.conjugatedDevanagari}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs font-medium text-slate-900">
                            {item.exampleGerman}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.exampleEnglish} ·{' '}
                            <span className="font-devanagari">{item.exampleHindi}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleSpeak(rowKey, item.exampleGerman, false)}
                              aria-label={`Listen to ${item.exampleGerman}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] text-xs font-medium rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                            >
                              {playingId === rowKey ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>Listen</span>
                            </button>
                            <SpeakCheckButton targetText={item.exampleGerman} variant="icon" />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700">
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                  <span>V2 Rule (Position 2)</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  In statements, the conjugated verb is ALWAYS #2: <em>Heute <strong>lerne</strong> ich Deutsch.</em>
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                  <span>Modal Verbs + Infinitive at End</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  With <em>möchten / können / müssen</em>, the main verb stays in Infinitive at the very end: <em>Ich möchte Deutsch <strong>lernen</strong>.</em>
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                  <span>Separable Verbs</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Prefix splits to the end in present tense: <em>aufstehen → Ich <strong>stehe</strong> um 7 Uhr <strong>auf</strong>.</em>
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 4. PARTS OF SPEECH (WORTARTEN — MOVED FROM BASICS)                */}
      {/* ================================================================= */}
      {activeTab === 'pos' && (
        <section aria-label="German Parts of Speech Techniques" className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-700" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Parts of Speech Techniques (Wortarten)
              </h2>
            </div>
            <p className="text-sm text-slate-600">
              Practical shortcuts for German Nouns, Verbs, Adjectives, Adverbs, Articles,
              Prepositions, and Conjunctions so you can build accurate sentences quickly.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedPosId('all')}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  selectedPosId === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                All {PARTS_OF_SPEECH_GUIDES.length} Parts of Speech
              </button>
              {PARTS_OF_SPEECH_GUIDES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedPosId(g.id)}
                  className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    selectedPosId === g.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {g.nameEnglish}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            {filteredPosGuides.map((guide) => (
              <article
                key={guide.id}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-slate-900">
                      {guide.nameEnglish}{' '}
                      <span className="text-slate-400 font-normal">· {guide.nameGerman}</span>
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">{guide.summary}</p>
                  </div>
                  <span className="font-devanagari text-sm font-semibold text-blue-700">
                    {guide.devanagari}
                  </span>
                </div>

                {/* Techniques */}
                <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-blue-800">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Key Techniques &amp; Memory Rules</span>
                  </div>
                  <ul className="space-y-2 text-sm text-slate-800 list-disc pl-5">
                    {guide.keyTechniques.map((tip, i) => (
                      <li key={i} className="leading-relaxed">
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Examples */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {guide.examples.map((ex, i) => {
                    const wKey = `gr-pos-w-${guide.id}-${i}`;
                    const sKey = `gr-pos-s-${guide.id}-${i}`;
                    return (
                      <div
                        key={`${guide.id}-${ex.german}-${i}`}
                        className="bg-slate-50 border border-slate-200/90 rounded-lg p-3.5 flex flex-col justify-between gap-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-baseline gap-1.5">
                              {ex.article && (
                                <span className="text-xs text-slate-400">{ex.article}</span>
                              )}
                              <span className="font-display text-base font-semibold text-slate-900">
                                {ex.german}
                              </span>
                            </div>
                            <p className="font-devanagari text-xs text-blue-700 font-medium">
                              {ex.devanagari}
                            </p>
                            <p className="text-xs text-slate-600 mt-0.5">
                              {ex.english} · <span className="font-devanagari">{ex.hindi}</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleSpeak(wKey, ex.german, false)}
                              aria-label={`Listen to ${ex.german}`}
                              className="p-1.5 min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-md bg-white border border-slate-200 text-blue-700 hover:bg-blue-50 shrink-0 cursor-pointer"
                            >
                              {playingId === wKey ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                            <SpeakCheckButton
                              targetText={ex.german}
                              devanagari={ex.devanagari}
                              variant="icon"
                            />
                          </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-md p-2.5 flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-medium text-slate-900 leading-snug">
                              {ex.sentenceGerman}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {ex.sentenceEnglish}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleSpeak(sKey, ex.sentenceGerman, false)}
                              aria-label={`Listen to example sentence for ${ex.german}`}
                              className="p-1 min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded bg-slate-50 text-blue-700 hover:bg-blue-50 shrink-0 cursor-pointer"
                            >
                              {playingId === sKey ? (
                                <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                              ) : (
                                <Volume2 className="w-3 h-3" aria-hidden="true" />
                              )}
                            </button>
                            <SpeakCheckButton targetText={ex.sentenceGerman} variant="icon" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
