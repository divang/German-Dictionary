import { ArrowUpRight, Loader2, Table2, Turtle, Volume2 } from 'lucide-react';
import type { VerbPresentConjugation } from '../types/dictionary';
import { SpeakCheckButton } from '../context/PronunciationCheckContext';

interface VerbPresentTableProps {
  conjugation: VerbPresentConjugation;
  searchedWord: string;
  playingKey: string | null;
  isEnrichingAi?: boolean;
  onPlay: (text: string, key: string, slow: boolean) => void;
  onLookupInfinitive?: (infinitive: string) => void;
}

export function VerbPresentTable({
  conjugation,
  searchedWord,
  playingKey,
  isEnrichingAi = false,
  onPlay,
  onLookupInfinitive,
}: VerbPresentTableProps) {
  const showInfinitiveJump =
    Boolean(onLookupInfinitive) &&
    conjugation.infinitive.toLowerCase() !== searchedWord.trim().toLowerCase();

  return (
    <section
      aria-labelledby="present-conjugation-heading"
      data-testid="verb-present-table"
      className="mt-6 scroll-mt-20 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs"
    >
      {/* Header Bar */}
      <div className="px-4 py-4 sm:px-5 bg-slate-50/90 border-b border-slate-200 flex flex-col lg:flex-row lg:items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
            <h2
              id="present-conjugation-heading"
              className="font-display text-lg sm:text-xl font-semibold text-slate-900 leading-tight"
            >
              Present Tense Conjugation (Präsens)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold rounded-md bg-blue-100 text-blue-900 border border-blue-200/80">
              {conjugation.infinitive} · {conjugation.verbTypeLabel}
            </span>
            {isEnrichingAi && conjugation.source === 'deterministic' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <Loader2 className="w-3 h-3 animate-spin text-blue-700" aria-hidden="true" />
                <span>Enriching glosses…</span>
              </span>
            )}
          </div>

          {conjugation.stemNote && (
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              {conjugation.stemNote}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={playingKey !== null}
            onClick={() => onPlay(conjugation.infinitive, `conj-inf-${conjugation.infinitive}`, false)}
            aria-label={`Listen to infinitive ${conjugation.infinitive}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg cursor-pointer transition-colors whitespace-nowrap"
          >
            {playingKey === `conj-inf-${conjugation.infinitive}` ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Infinitive: {conjugation.infinitive}</span>
          </button>
          {showInfinitiveJump && onLookupInfinitive && (
            <button
              type="button"
              onClick={() => onLookupInfinitive(conjugation.infinitive)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer transition-colors whitespace-nowrap"
            >
              <span>Inspect verb</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Desktop & Tablet Semantic Table — 5 balanced columns that never clip at 1280px or 1440px */}
      <div data-testid="verb-table-scroll" className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th scope="col" className="py-2.5 pl-4 pr-2.5">
                Pronoun
              </th>
              <th scope="col" className="py-2.5 px-2.5">
                Present Form
              </th>
              <th scope="col" className="py-2.5 px-2.5">
                Hindi Sound
              </th>
              <th scope="col" className="py-2.5 px-2.5">
                Meaning
              </th>
              <th scope="col" className="py-2.5 pl-2.5 pr-4 text-right">
                Listen &amp; Verify
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {conjugation.rows.map((row) => {
              const normalKey = `conj-n-${row.pronounKey}-${row.spokenGerman}`;
              const slowKey = `conj-s-${row.pronounKey}-${row.spokenGerman}`;
              return (
                <tr
                  key={row.pronounKey}
                  className={
                    row.isCurrent
                      ? 'bg-blue-50/80'
                      : 'hover:bg-slate-50/70 transition-colors'
                  }
                >
                  <th scope="row" className="py-3 pl-4 pr-2.5 font-normal align-middle">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-900 whitespace-nowrap">
                        {row.pronoun}
                      </span>
                      <span className="font-devanagari text-[11px] text-slate-500">
                        ({row.pronounDevanagari})
                      </span>
                      {row.isCurrent && (
                        <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-blue-700 text-white whitespace-nowrap">
                          This word
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {row.pronounEnglish} ·{' '}
                      <span className="font-devanagari">{row.pronounHindi}</span>
                    </div>
                  </th>

                  <td className="py-3 px-2.5 align-middle">
                    <div className="flex flex-col items-start gap-1">
                      <span
                        className={`font-display text-base font-semibold whitespace-nowrap ${
                          row.isIrregular ? 'text-amber-900' : 'text-slate-900'
                        }`}
                      >
                        {row.conjugatedForm}
                      </span>
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono font-medium rounded border whitespace-nowrap ${
                          row.isIrregular
                            ? 'bg-amber-50 text-amber-900 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200/80'
                        }`}
                      >
                        {row.endingCue}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-2.5 align-middle">
                    <span className="font-devanagari text-sm font-semibold text-blue-800 leading-snug block">
                      {row.devanagari}
                    </span>
                  </td>

                  <td className="py-3 px-2.5 align-middle">
                    <div className="text-xs text-slate-700 leading-snug">
                      {row.englishMeaning && (
                        <div className="font-medium text-slate-800">{row.englishMeaning}</div>
                      )}
                      {row.hindiMeaning && (
                        <div className="font-devanagari text-slate-600 mt-0.5">
                          {row.hindiMeaning}
                        </div>
                      )}
                      {!row.englishMeaning && !row.hindiMeaning && (
                        <span className="text-slate-400">—</span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 pl-2.5 pr-4 align-middle whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        disabled={playingKey !== null}
                        onClick={() => onPlay(row.spokenGerman, normalKey, false)}
                        aria-label={`Listen to ${row.spokenGerman}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[30px] text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-md cursor-pointer transition-colors"
                      >
                        {playingKey === normalKey ? (
                          <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>Listen</span>
                      </button>

                      <button
                        type="button"
                        disabled={playingKey !== null}
                        onClick={() => onPlay(row.spokenGerman, slowKey, true)}
                        aria-label={`Listen to ${row.spokenGerman} slowly`}
                        className="inline-flex items-center gap-1 px-2 py-1.5 min-h-[30px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-md cursor-pointer transition-colors"
                      >
                        {playingKey === slowKey ? (
                          <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                        ) : (
                          <Turtle className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>Slow</span>
                      </button>

                      <SpeakCheckButton
                        targetText={row.spokenGerman}
                        devanagari={row.devanagari}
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

      {/* Mobile Stacked Rows (Zero Horizontal Overflow on 390px) */}
      <div className="md:hidden divide-y divide-slate-200">
        {conjugation.rows.map((row) => {
          const normalKey = `conj-m-n-${row.pronounKey}-${row.spokenGerman}`;
          const slowKey = `conj-m-s-${row.pronounKey}-${row.spokenGerman}`;
          return (
            <div
              key={row.pronounKey}
              className={`p-4 space-y-2.5 ${row.isCurrent ? 'bg-blue-50/75' : 'bg-white'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-slate-900">{row.pronoun}</span>
                    <span className="font-display text-base font-bold text-blue-900">
                      {row.conjugatedForm}
                    </span>
                    {row.isCurrent && (
                      <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-blue-700 text-white">
                        This word
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {row.pronounEnglish} ·{' '}
                    <span className="font-devanagari">{row.pronounHindi}</span>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-medium rounded border shrink-0 ${
                    row.isIrregular
                      ? 'bg-amber-50 text-amber-900 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200/80'
                  }`}
                >
                  {row.endingCue}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs">
                <span className="font-devanagari text-sm font-semibold text-blue-800">
                  {row.devanagari}
                </span>
                {(row.englishMeaning || row.hindiMeaning) && (
                  <span className="text-slate-600">
                    {row.englishMeaning}
                    {row.englishMeaning && row.hindiMeaning ? ' · ' : ''}
                    {row.hindiMeaning && (
                      <span className="font-devanagari">{row.hindiMeaning}</span>
                    )}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  disabled={playingKey !== null}
                  onClick={() => onPlay(row.spokenGerman, normalKey, false)}
                  aria-label={`Listen to ${row.spokenGerman}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-md cursor-pointer"
                >
                  {playingKey === normalKey ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Listen</span>
                </button>
                <button
                  type="button"
                  disabled={playingKey !== null}
                  onClick={() => onPlay(row.spokenGerman, slowKey, true)}
                  aria-label={`Listen to ${row.spokenGerman} slowly`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-md cursor-pointer"
                >
                  {playingKey === slowKey ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Turtle className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Slow</span>
                </button>
                <SpeakCheckButton
                  targetText={row.spokenGerman}
                  devanagari={row.devanagari}
                  variant="compact"
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
