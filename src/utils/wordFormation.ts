import type {
  WordFormation,
  WordFormationBaseForm,
  WordFormationPart,
  WordFormationRelatedForm,
  WordFormationStep,
  WordFormationType,
} from '../types/dictionary';
import { stripArticleAndPunctuation } from './sentenceTranslator';
import { normalizePresentConjugation } from './verbConjugation';

const VALID_ARTICLES = new Set(['der', 'die', 'das']);

const VALID_FORMATION_TYPES = new Set<WordFormationType>([
  'compound',
  'verb-conjugation',
  'derived',
  'inflection',
  'separable-verb',
  'base-word',
]);

export function normalizeArticle(raw: unknown): 'der' | 'die' | 'das' | '' {
  const cleaned = String(raw ?? '')
    .trim()
    .toLowerCase();
  if (VALID_ARTICLES.has(cleaned)) {
    return cleaned as 'der' | 'die' | 'das';
  }
  return '';
}

export function articleToGenderLabel(article: 'der' | 'die' | 'das' | ''): string {
  if (article === 'der') return 'masculine';
  if (article === 'die') return 'feminine';
  if (article === 'das') return 'neuter';
  return '';
}

export function formationTypeToLabel(type: WordFormationType): string {
  switch (type) {
    case 'compound':
      return 'Compound Word';
    case 'verb-conjugation':
      return 'Verb Conjugation';
    case 'derived':
      return 'Prefix / Suffix Derivation';
    case 'inflection':
      return 'Plural / Case Inflection';
    case 'separable-verb':
      return 'Separable Verb';
    case 'base-word':
    default:
      return 'Base Root / Loanword';
  }
}

/**
 * Generates ordered German dictionary lemma candidates for an inflected German word
 * (e.g. "Naschst" -> ["naschen", "naschn"], "biologisches" -> ["biologisch"],
 * "fährst" -> ["fahren"], "genascht" -> ["naschen"], "Häuser" -> ["Haus"]).
 */
export function generateGermanLemmaCandidates(word: string): string[] {
  const clean = word.trim();
  if (!clean || clean.includes(' ') || clean.length < 4) return [];

  const lower = clean.toLowerCase();
  const seen = new Set<string>();
  const candidates: string[] = [];

  const pushCandidate = (candidate: string) => {
    const trimmed = candidate.trim();
    if (trimmed.length < 3) return;
    const key = trimmed.toLowerCase();
    if (key === lower || seen.has(key)) return;
    seen.add(key);
    candidates.push(trimmed);
  };

  const unUmlautVariants = (stem: string): string[] => {
    const variants: string[] = [];
    if (/[äöü]/i.test(stem)) {
      const replaced = stem
        .replace(/ä/g, 'a')
        .replace(/ö/g, 'o')
        .replace(/ü/g, 'u')
        .replace(/Ä/g, 'A')
        .replace(/Ö/g, 'O')
        .replace(/Ü/g, 'U');
      if (replaced !== stem) variants.push(replaced);
    }
    return variants;
  };

  // 1. Verb past participles: ge- + stem + -t / -et / -en (e.g. genascht -> naschen, gearbeitet -> arbeiten)
  if (lower.startsWith('ge') && lower.length >= 6) {
    const afterGe = clean.slice(2);
    const afterGeLower = afterGe.toLowerCase();
    for (const suf of ['et', 't', 'en']) {
      if (afterGeLower.endsWith(suf) && afterGe.length - suf.length >= 3) {
        const stem = afterGe.slice(0, afterGe.length - suf.length);
        pushCandidate(`${stem}en`);
        pushCandidate(`${stem}n`);
        for (const v of unUmlautVariants(stem)) {
          pushCandidate(`${v}en`);
        }
      }
    }
    if (afterGeLower.endsWith('en')) {
      pushCandidate(afterGe);
    }
  }

  // 2. Verb conjugation endings first when strongly verbal (-st, -est, -test, -tet, -te, -ten, -et, -t, -e)
  //    (e.g. Naschst -> nasch + en = naschen, fährst -> fahr + en = fahren, arbeitest -> arbeit + en = arbeiten)
  const verbSuffixes = ['test', 'est', 'tet', 'ten', 'te', 'st', 'et', 't', 'e'];
  for (const suf of verbSuffixes) {
    if (lower.endsWith(suf) && clean.length - suf.length >= 3) {
      const stem = clean.slice(0, clean.length - suf.length);
      pushCandidate(`${stem}en`);
      pushCandidate(`${stem}n`);
      for (const v of unUmlautVariants(stem)) {
        pushCandidate(`${v}en`);
        pushCandidate(`${v}n`);
      }
    }
  }

  // 3. Bare stem stripping for adjective/noun declensions & plurals (e.g. biologisches -> biologisch, Häuser -> Haus)
  const bareSuffixes = ['es', 'er', 'en', 'em', 'e', 's', 'st', 't', 'te', 'ten'];
  for (const suf of bareSuffixes) {
    if (lower.endsWith(suf) && clean.length - suf.length >= 3) {
      const stem = clean.slice(0, clean.length - suf.length);
      pushCandidate(stem);
      for (const v of unUmlautVariants(stem)) {
        pushCandidate(v);
      }
    }
  }

  return candidates;
}

/**
 * Formats a concise human-readable word formation equation such as:
 * "Wasser (water) + Flasche (bottle, feminine)"
 * or "nasch- (verb stem of naschen) + -st (2nd person singular 'du' ending)"
 */
export function buildFormationFormula(parts: WordFormationPart[]): string {
  return parts
    .map((part) => {
      const detailPieces: string[] = [];
      if (part.meaning) detailPieces.push(part.meaning);
      if (part.genderLabel) detailPieces.push(part.genderLabel);
      const detail = detailPieces.length > 0 ? ` (${detailPieces.join(', ')})` : '';
      return `${part.german}${detail}`;
    })
    .join(' + ');
}

function normalizeBaseForm(raw: unknown): WordFormationBaseForm | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const rawGerman = String(obj.german ?? '').trim();
  if (!rawGerman) return undefined;

  const cleanGerman = (stripArticleAndPunctuation(rawGerman) || rawGerman).slice(0, 80);
  if (!cleanGerman) return undefined;

  const article = normalizeArticle(obj.article);
  const partOfSpeech = String(obj.partOfSpeech ?? '').trim().slice(0, 60);
  const meaning = String(obj.meaning ?? '').trim().slice(0, 140);
  const hindiMeaning = String(obj.hindiMeaning ?? '').trim().slice(0, 140);
  const devanagari = String(obj.devanagari ?? '').trim().slice(0, 100);

  return {
    german: cleanGerman,
    article,
    partOfSpeech: partOfSpeech || undefined,
    meaning,
    hindiMeaning: hindiMeaning || undefined,
    devanagari: devanagari || undefined,
  };
}

function normalizeSteps(raw: unknown): WordFormationStep[] {
  if (!Array.isArray(raw)) return [];
  const steps: WordFormationStep[] = [];

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const title = String(obj.title ?? '').trim().slice(0, 100);
    const detail = String(obj.detail ?? '').trim().slice(0, 320);
    const result = String(obj.result ?? '').trim().slice(0, 120);
    if (!title && !detail) continue;

    steps.push({
      stepNumber: steps.length + 1,
      title: title || `Step ${steps.length + 1}`,
      detail: detail || title,
      result: result || undefined,
    });

    if (steps.length >= 5) break;
  }

  return steps;
}

function normalizeRelatedForms(raw: unknown, fallbackWord: string): WordFormationRelatedForm[] {
  if (!Array.isArray(raw)) return [];
  const forms: WordFormationRelatedForm[] = [];
  const seen = new Set<string>();
  const targetLower = fallbackWord.trim().toLowerCase();

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const label = String(obj.label ?? '').trim().slice(0, 50);
    const german = String(obj.german ?? '').trim().slice(0, 80);
    if (!german) continue;

    const dedupeKey = `${label.toLowerCase()}::${german.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const devanagari = String(obj.devanagari ?? '').trim().slice(0, 90);
    const meaning = String(obj.meaning ?? '').trim().slice(0, 120);

    const wordsInForm = german.toLowerCase().split(/\s+/);
    const matchesTarget =
      german.toLowerCase() === targetLower || wordsInForm.includes(targetLower);
    const isCurrent = typeof obj.isCurrent === 'boolean' ? obj.isCurrent || matchesTarget : matchesTarget;

    forms.push({
      label: label || 'Form',
      german,
      devanagari: devanagari || undefined,
      meaning: meaning || undefined,
      isCurrent,
    });

    if (forms.length >= 8) break;
  }

  return forms;
}

export function normalizeWordFormation(
  raw: Partial<WordFormation> | null | undefined,
  fallbackWord: string,
): WordFormation {
  const rawParts = Array.isArray(raw?.parts) ? raw.parts : [];
  const parts: WordFormationPart[] = [];

  for (const item of rawParts) {
    if (!item || typeof item !== 'object') continue;
    const rawGerman = String(item.german ?? '').trim();
    if (!rawGerman) continue;

    // Preserve prefix/suffix/stem hyphen markers like "ent-", "nasch-", or "-st" when bound,
    // while stripping leading der/die/das from standalone words so audio never speaks articles.
    const isBoundAffix = rawGerman.startsWith('-') || rawGerman.endsWith('-');
    const cleanGerman = isBoundAffix
      ? rawGerman.slice(0, 40)
      : (stripArticleAndPunctuation(rawGerman) || rawGerman).slice(0, 60);
    if (!cleanGerman) continue;

    const rawLookup = String(item.lookupWord ?? '').trim();
    const lookupWord = rawLookup
      ? (stripArticleAndPunctuation(rawLookup) || rawLookup).slice(0, 60)
      : !isBoundAffix
        ? cleanGerman
        : '';

    const article = isBoundAffix ? '' : normalizeArticle(item.article);
    const rawGender = String(item.genderLabel ?? '')
      .trim()
      .toLowerCase();
    const genderLabel =
      rawGender === 'masculine' || rawGender === 'feminine' || rawGender === 'neuter'
        ? rawGender
        : articleToGenderLabel(article);

    const meaning = String(item.meaning ?? '')
      .trim()
      .slice(0, 140);
    const hindiMeaning = String(item.hindiMeaning ?? '')
      .trim()
      .slice(0, 140);
    const devanagari = String(item.devanagari ?? '')
      .trim()
      .slice(0, 90);
    const role = String(item.role ?? '')
      .trim()
      .slice(0, 50);

    // Pure linking letters like "-s-" or "-n-" or short inflection endings like "-st" aren't standalone spoken words
    // unless a full canonical lookupWord (like "naschen" for stem "nasch-") is explicitly provided.
    const isLinkingElement =
      /^-?[a-zäöüß]{1,2}-$/i.test(rawGerman) || role.toLowerCase().includes('linking');
    const isEndingOrPrefix =
      rawGerman.startsWith('-') ||
      role.toLowerCase().includes('ending') ||
      role.toLowerCase().includes('suffix') ||
      role.toLowerCase().includes('prefix');

    const hasSpeakableTarget = Boolean(lookupWord) && !isEndingOrPrefix && !isLinkingElement;
    const speakable =
      typeof item.speakable === 'boolean'
        ? item.speakable && !isLinkingElement && !isEndingOrPrefix && Boolean(lookupWord || !isBoundAffix)
        : hasSpeakableTarget;

    parts.push({
      german: cleanGerman,
      lookupWord: lookupWord && !isEndingOrPrefix && !isLinkingElement ? lookupWord : undefined,
      article,
      genderLabel,
      meaning,
      hindiMeaning: hindiMeaning || undefined,
      devanagari: devanagari || undefined,
      role: role || undefined,
      speakable,
    });
  }

  const boundedParts = parts.slice(0, 6);
  const baseForm = normalizeBaseForm(raw?.baseForm);
  const steps = normalizeSteps(raw?.steps);
  const relatedForms = normalizeRelatedForms(raw?.relatedForms, fallbackWord);
  const presentConjugation = normalizePresentConjugation(raw?.presentConjugation, fallbackWord);

  const rawType = String(raw?.formationType ?? '').trim().toLowerCase() as WordFormationType;
  const formationType: WordFormationType = VALID_FORMATION_TYPES.has(rawType)
    ? rawType
    : boundedParts.length >= 2
      ? 'compound'
      : 'base-word';

  const formationLabel =
    String(raw?.formationLabel ?? '').trim().slice(0, 60) || formationTypeToLabel(formationType);

  const formulaText =
    String(raw?.formulaText ?? '').trim().slice(0, 280) ||
    (boundedParts.length > 0 ? buildFormationFormula(boundedParts) : fallbackWord);

  const explanation =
    String(raw?.explanation ?? '').trim().slice(0, 480) ||
    (boundedParts.length > 1
      ? `${fallbackWord} is formed by combining ${boundedParts.map((p) => p.german).join(' + ')}.`
      : `${fallbackWord} is a base German word rather than a multi-word compound.`);

  const grammarRule = String(raw?.grammarRule ?? '').trim().slice(0, 360) || undefined;

  const isCompoundOrDerived =
    typeof raw?.isCompoundOrDerived === 'boolean'
      ? raw.isCompoundOrDerived
      : boundedParts.length >= 2 || formationType !== 'base-word';

  return {
    isCompoundOrDerived,
    formationType,
    formationLabel,
    baseForm,
    formulaText,
    explanation,
    grammarRule,
    parts: boundedParts,
    steps: steps.length > 0 ? steps : undefined,
    relatedForms: relatedForms.length > 0 ? relatedForms : undefined,
    presentConjugation,
  };
}
