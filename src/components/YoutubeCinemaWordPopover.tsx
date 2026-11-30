import { useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Headphones,
  Loader2,
  Play,
  Sparkles,
  Turtle,
  X,
} from 'lucide-react';
import { SpeakCheckButton } from '../context/PronunciationCheckContext';
import type { CinemaWordInspection } from '../types/youtubeCinema';
import { playGermanAudio } from '../utils/audioPlayer';

interface YoutubeCinemaWordPopoverProps {
  clickedWord: string;
  inspection: CinemaWordInspection | null;
  isLoading: boolean;
  error: string | null;
  isSaved: boolean;
  onToggleSave: (inspection: CinemaWordInspection) => void;
  onClose: () => void;
  onResumeVideo: () => void;
  onOpenDictionary: (word: string) => void;
}

const TAG_COLORS = [
  'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-blue-50 text-blue-700 border-blue-200',
  'bg-slate-100 text-slate-700 border-slate-200',
];

export function YoutubeCinemaWordPopover({
  clickedWord,
  inspection,
  isLoading,
  error,
  isSaved,
  onToggleSave,
  onClose,
  onResumeVideo,
  onOpenDictionary,
}: YoutubeCinemaWordPopoverProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [playingMode, setPlayingMode] = useState<'normal' | 'slow' | null>(null);

  const primaryGerman = inspection?.phrase?.trim() || inspection?.word || clickedWord;
  const displayTarget =
    inspection?.article && !primaryGerman.toLowerCase().startsWith(`${inspection.article.toLowerCase()} `)
      ? `${inspection.article} ${primaryGerman}`
      : primaryGerman;

  const handleListen = async (slow: boolean) => {
    setPlayingMode(slow ? 'slow' : 'normal');
    try {
      await playGermanAudio(displayTarget, { slow });
    } finally {
      setPlayingMode(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-label={`Word breakdown for ${clickedWord}`}
      className="w-full max-w-[390px] max-h-full flex flex-col bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
    >
      {/* Top Header: Warm Orange Meaning + Close (inspired by Lingopie popup) */}
      <div className="shrink-0 px-3.5 pt-3 pb-2 border-b border-slate-100 flex items-start justify-between gap-2">
        <div className="min-w-0">
          {isLoading ? (
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-orange-600 shrink-0" aria-hidden="true" />
              <span>Analyzing &ldquo;{clickedWord}&rdquo;…</span>
            </div>
          ) : error ? (
            <p className="text-sm font-medium text-rose-700">{error}</p>
          ) : (
            <>
              <p className="text-base sm:text-lg font-bold text-orange-600 leading-snug break-words">
                {inspection?.englishMeaning || clickedWord}
              </p>
              {inspection?.hindiMeaning && (
                <p className="font-devanagari text-xs font-medium text-slate-600 mt-0.5">
                  {inspection.hindiMeaning}
                </p>
              )}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close word popup"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Main Word, Pronunciation & Action Row */}
      {!isLoading && !error && inspection && (
        <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-2.5 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-tight break-words">
                {displayTarget}
              </h3>
              <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
                <span className="font-devanagari text-sm font-semibold text-blue-700">
                  {inspection.devanagari}
                </span>
                {inspection.ipa && (
                  <span className="text-xs font-mono text-slate-500">{inspection.ipa}</span>
                )}
              </div>
            </div>

            {/* Action Icon Cluster: Listen, Slow, Verify Speaking, Save */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => void handleListen(false)}
                aria-label={`Listen to ${displayTarget}`}
                title="Listen (Normal)"
                className="p-2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg bg-slate-100 text-slate-800 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
              >
                {playingMode === 'normal' ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Headphones className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => void handleListen(true)}
                aria-label={`Listen slowly to ${displayTarget}`}
                title="Listen Slowly"
                className="p-2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
              >
                {playingMode === 'slow' ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Turtle className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <SpeakCheckButton
                targetText={displayTarget}
                devanagari={inspection.devanagari}
                ipa={inspection.ipa}
                variant="icon"
              />
              <button
                type="button"
                onClick={() => onToggleSave(inspection)}
                aria-label={isSaved ? `Remove ${displayTarget} from My Vocab` : `Save ${displayTarget} to My Vocab`}
                title={isSaved ? 'Saved in My Vocab' : 'Save to My Vocab'}
                className={`p-2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg border cursor-pointer ${
                  isSaved
                    ? 'bg-orange-50 text-orange-700 border-orange-200'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {isSaved ? (
                  <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Part-of-Speech badge + Details toggle */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {inspection.partOfSpeech}
              </span>
              {inspection.baseForm &&
                inspection.baseForm.toLowerCase() !== inspection.word.toLowerCase() && (
                  <span className="text-[11px] text-slate-500">
                    base: <strong className="text-slate-700">{inspection.baseForm}</strong>
                  </span>
                )}
            </div>
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <span>{showDetails ? 'hide details' : 'show details'}</span>
              {showDetails ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Detailed Word Parts & Pronunciation Tip */}
          {showDetails && (
            <div className="space-y-2.5 pt-1 border-t border-slate-100 max-h-[210px] overflow-y-auto pr-0.5">
              {inspection.wordParts.length > 0 && (
                <div className="space-y-2">
                  {inspection.wordParts.map((part, idx) => (
                    <div key={`${part.german}-${idx}`} className="space-y-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
                        <span className="font-semibold text-slate-900">DE: {part.german}</span>
                        {part.devanagari && (
                          <span className="font-devanagari text-xs text-blue-700">
                            ({part.devanagari})
                          </span>
                        )}
                        <span className="text-slate-400">→</span>
                        <span className="text-slate-700">{part.english}</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {part.grammarTags.slice(0, 4).map((tag, tIdx) => (
                          <span
                            key={`${tag}-${tIdx}`}
                            className={`px-2 py-0.5 text-[10px] font-medium rounded-full border ${
                              TAG_COLORS[tIdx % TAG_COLORS.length]
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {inspection.pronunciationTip && (
                <div className="bg-blue-50/70 border border-blue-100 rounded-lg px-2.5 py-2 text-xs text-slate-700 flex items-start gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{inspection.pronunciationTip}</span>
                </div>
              )}

              {inspection.contextualNote && (
                <p className="text-xs text-slate-600 leading-relaxed">{inspection.contextualNote}</p>
              )}
            </div>
          )}

          {/* Bottom Bar: Verify Speaking CTA + Resume Video + Open Dictionary */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <SpeakCheckButton
                targetText={displayTarget}
                devanagari={inspection.devanagari}
                ipa={inspection.ipa}
                variant="compact"
              />
              <button
                type="button"
                onClick={() => onOpenDictionary(inspection.baseForm || inspection.word)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] text-xs font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <span>Dictionary</span>
                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={onResumeVideo}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" aria-hidden="true" />
              <span>Resume</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
