import type {
  CinemaSubtitleCue,
  SubtitleToken,
  SubtitleWordTone,
} from '../types/youtubeCinema';

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

/**
 * Strictly extracts an 11-character YouTube video ID from a user-supplied URL or bare ID.
 * Returns null for non-YouTube hosts, invalid schemes, or malformed IDs (SSRF-safe).
 */
export function extractYoutubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  let candidateUrl = trimmed;
  if (!/^https?:\/\//i.test(candidateUrl)) {
    if (/^(www\.)?(youtube\.com|m\.youtube\.com|youtu\.be)\//i.test(candidateUrl)) {
      candidateUrl = `https://${candidateUrl}`;
    } else {
      return null;
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(candidateUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
    return null;
  }

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const seg = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    return YOUTUBE_ID_REGEX.test(seg) ? seg : null;
  }

  const vParam = parsed.searchParams.get('v');
  if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
    return vParam;
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  if (
    segments.length >= 2 &&
    (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live' || segments[0] === 'v')
  ) {
    const idSeg = segments[1];
    return YOUTUBE_ID_REGEX.test(idSeg) ? idSeg : null;
  }

  return null;
}

export function formatTimestamp(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function findActiveCueIndex(cues: CinemaSubtitleCue[], currentSec: number): number {
  if (!Array.isArray(cues) || cues.length === 0) return -1;
  const t = Math.max(0, Number.isFinite(currentSec) ? currentSec : 0);

  // Exact match inside [startSec, endSec)
  for (let i = 0; i < cues.length; i++) {
    if (t >= cues[i].startSec && t < cues[i].endSec) {
      return i;
    }
  }

  // If between cues (short silence gap <= 2.5s), hold the most recent cue smoothly
  let lastPassed = -1;
  for (let i = 0; i < cues.length; i++) {
    if (cues[i].startSec <= t) {
      lastPassed = i;
    } else {
      break;
    }
  }

  if (lastPassed >= 0 && t - cues[lastPassed].endSec <= 2.5) {
    return lastPassed;
  }

  return lastPassed >= 0 ? lastPassed : 0;
}

const GERMAN_PRONOUNS = new Set([
  'ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'mich', 'dich', 'ihn', 'uns', 'euch',
  'mir', 'dir', 'ihm', 'ihnen', 'sich', 'man', 'mein', 'meine', 'meinen', 'meinem',
  'dein', 'deine', 'deinen', 'sein', 'seine', 'unser', 'unsere', 'euer', 'eure',
  'das', 'dies', 'diese', 'dieser', 'dieses', 'wer', 'was', 'wen', 'wem',
]);

const COMMON_VERBS = new Set([
  'bin', 'bist', 'ist', 'sind', 'seid', 'war', 'waren', 'sein',
  'habe', 'hast', 'hat', 'haben', 'habt', 'hatte',
  'kann', 'kannst', 'können', 'könnt', 'möchte', 'möchtest', 'möchten',
  'muss', 'musst', 'müssen', 'will', 'willst', 'wollen', 'soll', 'darf',
  'mache', 'machst', 'macht', 'machen', 'gehe', 'gehst', 'geht', 'gehen',
  'komme', 'kommst', 'kommt', 'kommen', 'heiße', 'heißt', 'heißen',
  'spreche', 'sprichst', 'spricht', 'sprechen', 'lerne', 'lernst', 'lernt', 'lernen',
  'wohne', 'wohnst', 'wohnt', 'wohnen', 'arbeite', 'arbeitet', 'arbeiten',
  'sehe', 'siehst', 'sieht', 'sehen', 'helfe', 'hilfst', 'hilft', 'helfen',
  'danke', 'dankst', 'dankt', 'danken', 'gebe', 'gibst', 'gibt', 'geben',
  'nehme', 'nimmst', 'nimmt', 'nehmen', 'trinke', 'trinkst', 'trinkt', 'trinken',
  'esse', 'isst', 'essen', 'kaufe', 'kaufst', 'kauft', 'kaufen', 'koste', 'kostet',
  'warte', 'reiß', 'verstehe', 'verstehst', 'versteht', 'verstehen', 'glaube', 'weiß',
  'frage', 'fragst', 'fragt', 'fragen', 'antworte', 'gefällt', 'gehört', 'brauche', 'suche',
  'finde', 'findest', 'findet', 'finden', 'liebe', 'mag', 'mögen', 'spiele', 'spielt',
]);

const MODIFIERS = new Set([
  'so', 'sehr', 'ganz', 'gut', 'schön', 'süß', 'nervös', 'heute', 'morgen', 'jetzt',
  'immer', 'oft', 'gern', 'gerne', 'hier', 'dort', 'kurz', 'schnell', 'langsam',
  'neu', 'alt', 'groß', 'klein', 'kalt', 'warm', 'heiß', 'lecker', 'nett', 'freundlich',
  'richtig', 'falsch', 'wichtig', 'einfach', 'schwer', 'zusammen', 'bitte', 'auch', 'noch',
  'schon', 'doch', 'nicht', 'kein', 'keine', 'keinen', 'vielleicht', 'wirklich', 'leider',
  'vielen', 'guten', 'gute', 'erstes', 'erste', 'viel', 'viele', 'mehr', 'besser',
]);

function classifyGermanToken(word: string, isSentenceStart: boolean): SubtitleWordTone {
  const lower = word.toLowerCase();
  if (COMMON_VERBS.has(lower)) return 'verb';
  if (GERMAN_PRONOUNS.has(lower)) return 'pronoun';
  if (MODIFIERS.has(lower)) return 'modifier';
  // Mid-sentence capitalized German words are almost always Nouns
  if (!isSentenceStart && /^[A-ZÄÖÜ]/.test(word) && word.length > 1) {
    return 'noun';
  }
  // Infinitive/plural verbs often end in -en / -ieren (lowercase)
  if (!isSentenceStart && lower.length >= 5 && /(ieren|eln|ern)$/.test(lower)) {
    return 'verb';
  }
  return 'default';
}

/**
 * Splits a German subtitle sentence into clickable word tokens + preserved punctuation/spaces
 * so users can tap any word on the subtitle overlay without losing German typography.
 */
export function tokenizeGermanSubtitle(sentence: string): SubtitleToken[] {
  if (!sentence) return [];
  const regex = /([A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*)|([^A-Za-zÄÖÜäöüß]+)/g;
  const tokens: SubtitleToken[] = [];
  let match: RegExpExecArray | null;
  let seenWord = false;
  let afterSentenceBreak = true;

  while ((match = regex.exec(sentence)) !== null) {
    const wordPart = match[1];
    const otherPart = match[2];
    if (wordPart) {
      const tone = classifyGermanToken(wordPart, !seenWord || afterSentenceBreak);
      tokens.push({
        text: wordPart,
        cleanWord: wordPart,
        isWord: true,
        tone,
      });
      seenWord = true;
      afterSentenceBreak = false;
    } else if (otherPart) {
      tokens.push({
        text: otherPart,
        cleanWord: '',
        isWord: false,
        tone: 'default',
      });
      if (/[.!?]/.test(otherPart)) {
        afterSentenceBreak = true;
      }
    }
  }
  return tokens;
}

function parseClockToSeconds(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.');
  const parts = cleaned.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return null;
}

export interface ParsedTranscriptDraft {
  startSec: number;
  endSec: number;
  german: string;
}

/**
 * Parses SRT, WebVTT, YouTube "Show transcript" copy-paste (0:05\nText),
 * inline timestamped lines ([0:12] Text), or plain line-by-line German dialogue.
 */
export function parseRawTranscript(rawText: string): ParsedTranscriptDraft[] {
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return [];

  // 1. Check SRT / WebVTT cue ranges: 00:00:01,000 --> 00:00:04,000
  const srtRegex =
    /(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?)\s*-->\s*(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?)/;
  if (srtRegex.test(normalized)) {
    const blocks = normalized.split(/\n{2,}/);
    const out: ParsedTranscriptDraft[] = [];
    for (const block of blocks) {
      const lines = block
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const timeIdx = lines.findIndex((l) => srtRegex.test(l));
      if (timeIdx === -1) continue;
      const m = lines[timeIdx].match(srtRegex);
      if (!m) continue;
      const startSec = parseClockToSeconds(m[1]);
      const endSec = parseClockToSeconds(m[2]);
      const text = lines
        .slice(timeIdx + 1)
        .join(' ')
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (startSec !== null && endSec !== null && text) {
        out.push({
          startSec,
          endSec: endSec > startSec ? endSec : startSec + 3.5,
          german: text,
        });
      }
    }
    if (out.length > 0) return out;
  }

  // 2. YouTube "Show transcript" format or inline timestamp format
  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const standaloneTimeRe = /^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?$/;
  const inlineTimeRe = /^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s+(.+)$/;

  const timedEntries: { startSec: number; german: string }[] = [];
  for (let i = 0; i < lines.length; i++) {
    const standalone = lines[i].match(standaloneTimeRe);
    if (standalone) {
      const startSec = parseClockToSeconds(standalone[1]);
      const nextLine = lines[i + 1];
      if (startSec !== null && nextLine && !standaloneTimeRe.test(nextLine)) {
        timedEntries.push({ startSec, german: nextLine.replace(/\s+/g, ' ').trim() });
        i++;
      }
      continue;
    }
    const inline = lines[i].match(inlineTimeRe);
    if (inline) {
      const startSec = parseClockToSeconds(inline[1]);
      if (startSec !== null) {
        timedEntries.push({ startSec, german: inline[2].replace(/\s+/g, ' ').trim() });
      }
    }
  }

  if (timedEntries.length > 0) {
    return timedEntries.map((item, idx) => {
      const nextStart = timedEntries[idx + 1]?.startSec;
      const estimatedEnd =
        typeof nextStart === 'number' && nextStart > item.startSec
          ? Math.min(nextStart, item.startSec + 10)
          : item.startSec + 4;
      return {
        startSec: item.startSec,
        endSec: estimatedEnd,
        german: item.german,
      };
    });
  }

  // 3. Fallback: plain un-timestamped lines spaced evenly at 4 seconds each
  return lines.slice(0, 80).map((line, idx) => ({
    startSec: idx * 4,
    endSec: idx * 4 + 4,
    german: line.replace(/\s+/g, ' ').trim(),
  }));
}

export function normalizeCinemaCues(raw: unknown): CinemaSubtitleCue[] {
  if (!Array.isArray(raw)) return [];
  const valid: CinemaSubtitleCue[] = [];

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const german = typeof rec.german === 'string' ? rec.german.replace(/\s+/g, ' ').trim() : '';
    if (!german) continue;
    const english = typeof rec.english === 'string' ? rec.english.replace(/\s+/g, ' ').trim() : '';
    const devanagari =
      typeof rec.devanagari === 'string' ? rec.devanagari.replace(/\s+/g, ' ').trim() : '';
    const speaker =
      typeof rec.speaker === 'string' && rec.speaker.trim()
        ? rec.speaker.trim().slice(0, 32)
        : undefined;

    const rawStart = Number(rec.startSec);
    const startSec = Number.isFinite(rawStart) && rawStart >= 0 ? Math.round(rawStart * 10) / 10 : i * 4;
    const rawEnd = Number(rec.endSec);
    const endSec =
      Number.isFinite(rawEnd) && rawEnd > startSec
        ? Math.round(rawEnd * 10) / 10
        : Math.round((startSec + 4) * 10) / 10;

    valid.push({
      id: `cue-${i + 1}-${Math.round(startSec * 10)}`,
      startSec,
      endSec,
      german: german.slice(0, 260),
      english: english.slice(0, 260),
      devanagari: devanagari.slice(0, 280),
      speaker,
    });
  }

  return valid.sort((a, b) => a.startSec - b.startSec);
}
