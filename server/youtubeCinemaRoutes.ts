import type { Express } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { germanLexicon } from './lexiconIndex';
import {
  extractYoutubeVideoId,
  formatTimestamp,
  normalizeCinemaCues,
  parseRawTranscript,
} from '../src/utils/youtubeCinema';
import type {
  CinemaLineExplanation,
  CinemaSubtitleCue,
  CinemaWordInspection,
} from '../src/types/youtubeCinema';

interface OEmbedMeta {
  title: string;
  channelName: string;
}

const scanCache = new Map<string, { title: string; channelName: string; cues: CinemaSubtitleCue[] }>();
const wordCache = new Map<string, CinemaWordInspection>();
const explainCache = new Map<string, CinemaLineExplanation>();

function setBoundedCache<K, V>(map: Map<K, V>, key: K, val: V, maxSize: number): void {
  if (map.size >= maxSize) {
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) map.delete(oldestKey);
  }
  map.set(key, val);
}

/**
 * Fetches official video title & channel via YouTube's public oEmbed API.
 * Only ever receives a strictly validated 11-character YouTube video ID.
 */
async function fetchYoutubeOEmbed(videoId: string): Promise<OEmbedMeta> {
  const fallback: OEmbedMeta = {
    title: `German YouTube Video (${videoId})`,
    channelName: 'YouTube',
  };
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      `https://www.youtube.com/watch?v=${videoId}`,
    )}&format=json`;
    const res = await fetch(oembedUrl, {
      signal: AbortSignal.timeout(4500),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as { title?: unknown; author_name?: unknown };
    return {
      title: typeof data.title === 'string' && data.title.trim() ? data.title.trim().slice(0, 160) : fallback.title,
      channelName:
        typeof data.author_name === 'string' && data.author_name.trim()
          ? data.author_name.trim().slice(0, 100)
          : fallback.channelName,
    };
  } catch {
    return fallback;
  }
}

const SCAN_SUBTITLES_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    cues: {
      type: Type.ARRAY,
      description: 'Ordered timestamped subtitle cues for spoken dialogue in the requested video window.',
      items: {
        type: Type.OBJECT,
        properties: {
          startSec: {
            type: Type.NUMBER,
            description: 'Start timestamp in seconds relative to the full video timeline (e.g. 12.5).',
          },
          endSec: {
            type: Type.NUMBER,
            description: 'End timestamp in seconds relative to the full video timeline (must be > startSec).',
          },
          german: {
            type: Type.STRING,
            description: 'Exact spoken German subtitle sentence with proper capitalization and umlauts (ä, ö, ü, ß).',
          },
          english: {
            type: Type.STRING,
            description: 'Natural, concise English translation of the German line.',
          },
          devanagari: {
            type: Type.STRING,
            description: 'Approximate German pronunciation written in Devanagari for Hindi speakers.',
          },
          speaker: {
            type: Type.STRING,
            description: 'Optional short speaker label (e.g. "Speaker 1", "Teacher", "Host") or empty string.',
          },
        },
        required: ['startSec', 'endSec', 'german', 'english', 'devanagari'],
      },
    },
  },
  required: ['cues'],
};

const INSPECT_WORD_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    word: { type: Type.STRING, description: 'The clicked German word in clean spelling.' },
    phrase: {
      type: Type.STRING,
      description: 'If the word is part of a multi-word expression/separable verb in this sentence (e.g. "Reiß dich zusammen"), provide that phrase; otherwise empty string.',
    },
    baseForm: { type: Type.STRING, description: 'Dictionary lemma / infinitive (e.g. "reißen", "süß", "Tisch").' },
    article: { type: Type.STRING, description: 'Noun article ("der", "die", "das") if a noun, else empty string.' },
    partOfSpeech: { type: Type.STRING, description: 'Short label like "verb", "verb phrase", "noun", "adjective", "pronoun", "adverb", "preposition".' },
    grammarTags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Up to 4 concise grammar tags like ["verb", "imperative", "2nd sg."] or ["noun", "masculine", "accusative"].',
    },
    englishMeaning: { type: Type.STRING, description: 'Crisp English meaning in this sentence context.' },
    hindiMeaning: { type: Type.STRING, description: 'Natural Hindi meaning in Devanagari.' },
    devanagari: { type: Type.STRING, description: 'Accurate German pronunciation of the word/phrase in Devanagari with hyphens and nuqta (ज़, ख़, फ़).' },
    ipa: { type: Type.STRING, description: 'Standard German IPA enclosed in slashes, e.g. /zyːs/.' },
    pronunciationTip: { type: Type.STRING, description: 'One concise sound coaching tip for Hindi speakers.' },
    contextualNote: { type: Type.STRING, description: 'One short sentence explaining grammar/usage in this subtitle line.' },
    wordParts: {
      type: Type.ARRAY,
      description: 'If phrase has 2+ words (or compound noun), break each component down; otherwise 1 item for the word.',
      items: {
        type: Type.OBJECT,
        properties: {
          german: { type: Type.STRING },
          english: { type: Type.STRING },
          devanagari: { type: Type.STRING },
          partOfSpeech: { type: Type.STRING },
          grammarTags: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['german', 'english', 'partOfSpeech', 'grammarTags'],
      },
    },
  },
  required: [
    'word',
    'baseForm',
    'partOfSpeech',
    'grammarTags',
    'englishMeaning',
    'hindiMeaning',
    'devanagari',
    'ipa',
    'pronunciationTip',
    'contextualNote',
    'wordParts',
  ],
};

const EXPLAIN_LINE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    sentenceGerman: { type: Type.STRING },
    sentenceEnglish: { type: Type.STRING },
    devanagariFull: { type: Type.STRING, description: 'Full Devanagari pronunciation of the German sentence.' },
    hindiTranslation: { type: Type.STRING, description: 'Natural Hindi meaning of the sentence.' },
    literalBreakdown: { type: Type.STRING, description: 'Word-for-word literal mapping showing German sentence order.' },
    grammarPoint: { type: Type.STRING, description: 'Clear 1-2 sentence explanation of the key grammar/case/verb rule in this line.' },
    pronunciationFocus: { type: Type.STRING, description: '1 short tip on the trickiest German sound(s) in this line for Hindi speakers.' },
    keyWords: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          german: { type: Type.STRING },
          devanagari: { type: Type.STRING },
          meaning: { type: Type.STRING },
          role: { type: Type.STRING },
        },
        required: ['german', 'devanagari', 'meaning', 'role'],
      },
    },
  },
  required: [
    'sentenceGerman',
    'sentenceEnglish',
    'devanagariFull',
    'hindiTranslation',
    'literalBreakdown',
    'grammarPoint',
    'pronunciationFocus',
    'keyWords',
  ],
};

export function registerYoutubeCinemaRoutes(
  app: Express,
  createGeminiClient: () => GoogleGenAI | null,
): void {
  // 1. Scan any public free German YouTube video & generate synced DE + EN + Hindi subtitles
  app.post('/api/youtube-cinema/scan', async (req, res) => {
    const rawInput = typeof req.body?.videoInput === 'string' ? req.body.videoInput.trim() : '';
    const videoId = extractYoutubeVideoId(rawInput);

    if (!videoId) {
      res.status(400).json({
        error: 'Please paste a valid YouTube video URL (youtube.com/watch?v=... or youtu.be/...) or 11-character video ID.',
      });
      return;
    }

    const rawStart = Number(req.body?.startSec);
    const startSec = Number.isFinite(rawStart) ? Math.max(0, Math.min(7200, Math.floor(rawStart))) : 0;
    const rawWindow = Number(req.body?.windowSec);
    const windowSec = Number.isFinite(rawWindow) ? Math.max(60, Math.min(360, Math.floor(rawWindow))) : 240;
    const endSec = startSec + windowSec;

    const cacheKey = `${videoId}:${startSec}:${windowSec}`;
    const cached = scanCache.get(cacheKey);
    if (cached) {
      res.json({
        videoId,
        title: cached.title,
        channelName: cached.channelName,
        scannedWindowLabel: `${formatTimestamp(startSec)} – ${formatTimestamp(endSec)}`,
        cues: cached.cues,
        source: 'ai-scan',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }

    const meta = await fetchYoutubeOEmbed(videoId);
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

    const promptText = [
      `Watch and listen to this German YouTube video ("${meta.title}" by ${meta.channelName}) from ${formatTimestamp(startSec)} to ${formatTimestamp(endSec)}.`,
      'Transcribe every spoken German line in chronological order as crisp dual subtitles for a Hindi-speaking German learner.',
      'Rules:',
      `- Output timestamps (startSec, endSec) in seconds relative to the FULL video timeline starting around ${startSec}s.`,
      '- Keep each subtitle cue 1 short natural sentence or clause (typically 2 to 7 seconds long) so subtitles are easy to read while watching.',
      '- If the speaker speaks English to explain a German phrase, put the German phrase/sentence being taught in `german` and the English meaning in `english`.',
      '- Always provide accurate Devanagari German pronunciation in `devanagari` (using ज़ for voiced s, त्स for z, ख़/श्य for ch, फ़ for f/v).',
      '- Output between 8 and 45 clean subtitle cues covering the spoken dialogue in this segment.',
      '- Return strictly valid JSON matching the schema.',
    ].join('\n');

    const attempts: { model: string; useThinking: boolean }[] = [
      { model: 'gemini-4-hydrogen', useThinking: true },
      { model: 'gemini-3.1-flash-lite', useThinking: false },
    ];

    let lastErr: unknown = null;
    for (const attempt of attempts) {
      try {
        const config = attempt.useThinking
          ? {
              responseMimeType: 'application/json',
              responseSchema: SCAN_SUBTITLES_SCHEMA,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            }
          : {
              responseMimeType: 'application/json',
              responseSchema: SCAN_SUBTITLES_SCHEMA,
            };

        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: [
            {
              fileData: {
                fileUri: watchUrl,
              },
              videoMetadata: {
                startOffset: `${startSec}s`,
                endOffset: `${endSec}s`,
              },
            } as unknown as Record<string, unknown>,
            { text: promptText },
          ] as unknown as string,
          config,
        });

        const rawText = (response.text ?? '').trim();
        if (!rawText) continue;
        const parsed = JSON.parse(rawText) as { cues?: unknown };
        const cues = normalizeCinemaCues(parsed.cues);

        if (cues.length > 0) {
          setBoundedCache(scanCache, cacheKey, { title: meta.title, channelName: meta.channelName, cues }, 40);
          res.json({
            videoId,
            title: meta.title,
            channelName: meta.channelName,
            scannedWindowLabel: `${formatTimestamp(startSec)} – ${formatTimestamp(endSec)}`,
            cues,
            source: 'ai-scan',
          });
          return;
        }
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err ?? '');
        if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
          break;
        }
      }
    }

    const errMsg = lastErr instanceof Error ? lastErr.message : String(lastErr ?? '');
    console.error('[api/youtube-cinema/scan] Error:', errMsg);

    if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'Video scanner is temporarily rate-limited. Wait a few seconds or use "Paste Transcript / SRT" right now.',
      });
      return;
    }

    res.status(422).json({
      error:
        'Could not auto-scan audio from this YouTube video (it may be private, age-restricted, or unavailable for direct scanning). You can still watch it here with dual subtitles using "Paste Transcript / SRT"!',
      videoId,
      title: meta.title,
      channelName: meta.channelName,
    });
  });

  // 2. Import & translate user-pasted YouTube transcript / SRT / VTT
  app.post('/api/youtube-cinema/import-transcript', async (req, res) => {
    const rawInput = typeof req.body?.videoInput === 'string' ? req.body.videoInput.trim() : '';
    const rawTranscript =
      typeof req.body?.rawTranscript === 'string' ? req.body.rawTranscript.slice(0, 25000) : '';

    const videoId = extractYoutubeVideoId(rawInput);
    if (!videoId) {
      res.status(400).json({ error: 'Please enter a valid YouTube video URL or 11-character video ID.' });
      return;
    }

    const drafts = parseRawTranscript(rawTranscript).slice(0, 60);
    if (drafts.length === 0) {
      res.status(400).json({ error: 'Please paste at least one line of German transcript or SRT subtitles.' });
      return;
    }

    const meta = await fetchYoutubeOEmbed(videoId);
    const ai = createGeminiClient();
    if (!ai) {
      const basicCues = normalizeCinemaCues(
        drafts.map((d) => ({ ...d, english: '', devanagari: '' })),
      );
      res.json({
        videoId,
        title: meta.title,
        channelName: meta.channelName,
        cues: basicCues,
        source: 'transcript-import',
      });
      return;
    }

    const numbered = drafts
      .map((d, idx) => `${idx + 1}. [${d.startSec}s - ${d.endSec}s] ${d.german}`)
      .join('\n');

    const promptText = [
      'Translate these timestamped German video transcript lines into natural English AND provide accurate Devanagari German pronunciation for native Hindi speakers.',
      'Keep the EXACT startSec and endSec numbers and clean German spelling for every line.',
      '',
      numbered,
    ].join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          responseMimeType: 'application/json',
          responseSchema: SCAN_SUBTITLES_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim()) as { cues?: unknown };
      const cues = normalizeCinemaCues(parsed.cues);
      if (cues.length > 0) {
        res.json({
          videoId,
          title: meta.title,
          channelName: meta.channelName,
          cues,
          source: 'transcript-import',
        });
        return;
      }
    } catch (err) {
      console.error('[api/youtube-cinema/import-transcript] Error:', err instanceof Error ? err.message : String(err));
    }

    // Fallback: return parsed German cues even if translation call failed
    res.json({
      videoId,
      title: meta.title,
      channelName: meta.channelName,
      cues: normalizeCinemaCues(drafts.map((d) => ({ ...d, english: '', devanagari: '' }))),
      source: 'transcript-import',
    });
  });

  // 3. Click-a-word instant pronunciation, meaning, grammar tags & phrase breakdown
  app.post('/api/youtube-cinema/inspect-word', async (req, res) => {
    const word = typeof req.body?.word === 'string' ? req.body.word.trim().slice(0, 80) : '';
    const sentenceGerman =
      typeof req.body?.sentenceGerman === 'string' ? req.body.sentenceGerman.trim().slice(0, 280) : '';
    const sentenceEnglish =
      typeof req.body?.sentenceEnglish === 'string' ? req.body.sentenceEnglish.trim().slice(0, 280) : '';

    if (!word) {
      res.status(400).json({ error: 'Missing German word to inspect.' });
      return;
    }

    const cacheKey = `${word.toLowerCase()}::${sentenceGerman.toLowerCase()}`;
    const cached = wordCache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    await germanLexicon.ensureLoaded();
    const localMatch = germanLexicon.lookupWord(word);
    const localHint = localMatch
      ? `Local dictionary hint: ${localMatch.article ? `${localMatch.article} ` : ''}${localMatch.word} (${localMatch.partOfSpeech}) = ${localMatch.englishMeaning}.`
      : '';

    const ai = createGeminiClient();
    if (ai) {
      const prompt = [
        `A Hindi-speaking learner paused a German YouTube video and clicked the word "${word}".`,
        sentenceGerman ? `Full German subtitle line: "${sentenceGerman}"` : '',
        sentenceEnglish ? `English subtitle line: "${sentenceEnglish}"` : '',
        localHint,
        '',
        'Provide a crisp interactive word-popup analysis:',
        '- If the clicked word is part of a recognizable German idiom or separable verb in this sentence (like "Reiß dich zusammen" or "aufstehen"), set `phrase` to that full expression and populate `wordParts` with each word broken down (German, English, Devanagari, partOfSpeech, grammarTags).',
        '- Otherwise leave `phrase` as empty string and put 1 concise entry in `wordParts`.',
        '- Give accurate Devanagari German pronunciation (using ज़, ख़, फ़, श्य accurately) and natural Hindi meaning.',
        '- Return strictly valid JSON matching the schema.',
      ]
        .filter(Boolean)
        .join('\n');

      for (const attempt of [
        { model: 'gemini-3.1-flash-lite', useThinking: false, waitMs: 0 },
        { model: 'gemini-4-hydrogen', useThinking: true, waitMs: 300 },
      ]) {
        try {
          if (attempt.waitMs > 0) {
            await new Promise((resolve) => setTimeout(resolve, attempt.waitMs));
          }
          const config = attempt.useThinking
            ? {
                responseMimeType: 'application/json',
                responseSchema: INSPECT_WORD_SCHEMA,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : {
                responseMimeType: 'application/json',
                responseSchema: INSPECT_WORD_SCHEMA,
              };

          const response = await ai.models.generateContent({
            model: attempt.model,
            contents: prompt,
            config,
          });
          const rawText = (response.text ?? '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
          if (!rawText) continue;
          const parsed = JSON.parse(rawText) as CinemaWordInspection;
          if (parsed && parsed.englishMeaning && parsed.devanagari) {
            parsed.wordParts = Array.isArray(parsed.wordParts) ? parsed.wordParts : [];
            parsed.grammarTags = Array.isArray(parsed.grammarTags) ? parsed.grammarTags : [];
            setBoundedCache(wordCache, cacheKey, parsed, 250);
            res.json(parsed);
            return;
          }
        } catch (err) {
          console.error('[api/youtube-cinema/inspect-word] Error:', err instanceof Error ? err.message : String(err));
        }
      }
    }

    // Local lexicon fallback when AI is temporarily unreachable
    if (localMatch) {
      const fallbackResult: CinemaWordInspection = {
        word: localMatch.word,
        phrase: '',
        baseForm: localMatch.word,
        article: localMatch.article || '',
        partOfSpeech: localMatch.partOfSpeech || 'word',
        grammarTags: [localMatch.partOfSpeech || 'German', localMatch.cefr || 'A1'].filter(Boolean),
        englishMeaning: localMatch.englishMeaning,
        hindiMeaning: localMatch.hindiMeaning || '',
        devanagari: localMatch.devanagariFull || localMatch.word,
        ipa: localMatch.ipa || '',
        pronunciationTip:
          localMatch.originNote ||
          'Tap Listen to hear standard German pronunciation, then Verify your speaking.',
        contextualNote: sentenceGerman ? `Appears in: "${sentenceGerman}"` : '',
        wordParts: [
          {
            german: localMatch.word,
            english: localMatch.englishMeaning,
            devanagari: localMatch.devanagariFull || '',
            partOfSpeech: localMatch.partOfSpeech || 'word',
            grammarTags: [localMatch.partOfSpeech || 'German'].filter(Boolean),
          },
        ],
      };
      setBoundedCache(wordCache, cacheKey, fallbackResult, 250);
      res.json(fallbackResult);
      return;
    }

    res.status(502).json({
      error: 'Could not inspect this word right now. Please try clicking it again in a moment.',
    });
  });

  // 4. Explain full subtitle line (grammar, literal word order, Hindi phonetics)
  app.post('/api/youtube-cinema/explain-line', async (req, res) => {
    const sentenceGerman =
      typeof req.body?.sentenceGerman === 'string' ? req.body.sentenceGerman.trim().slice(0, 280) : '';
    const sentenceEnglish =
      typeof req.body?.sentenceEnglish === 'string' ? req.body.sentenceEnglish.trim().slice(0, 280) : '';

    if (!sentenceGerman) {
      res.status(400).json({ error: 'Missing German sentence to explain.' });
      return;
    }

    const cacheKey = sentenceGerman.toLowerCase();
    const cached = explainCache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const ai = createGeminiClient();
    if (ai) {
      const prompt = [
        `Explain this German video subtitle line clearly for a Hindi-speaking A1/A2 learner:`,
        `German: "${sentenceGerman}"`,
        sentenceEnglish ? `English: "${sentenceEnglish}"` : '',
        'Cover: Devanagari phonetic pronunciation, natural Hindi translation, literal word-by-word order, the main grammar point (verb position / Nominative / Accusative / Dative / separable verb), one pronunciation focus tip, and 2–5 key words.',
      ]
        .filter(Boolean)
        .join('\n');

      for (const attempt of [
        { model: 'gemini-3.1-flash-lite', useThinking: false, waitMs: 0 },
        { model: 'gemini-4-hydrogen', useThinking: true, waitMs: 300 },
      ]) {
        try {
          if (attempt.waitMs > 0) {
            await new Promise((resolve) => setTimeout(resolve, attempt.waitMs));
          }
          const config = attempt.useThinking
            ? {
                responseMimeType: 'application/json',
                responseSchema: EXPLAIN_LINE_SCHEMA,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : {
                responseMimeType: 'application/json',
                responseSchema: EXPLAIN_LINE_SCHEMA,
              };

          const response = await ai.models.generateContent({
            model: attempt.model,
            contents: prompt,
            config,
          });
          const rawText = (response.text ?? '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
          if (!rawText) continue;
          const parsed = JSON.parse(rawText) as CinemaLineExplanation;
          if (parsed && parsed.grammarPoint) {
            parsed.sentenceGerman = parsed.sentenceGerman || sentenceGerman;
            parsed.sentenceEnglish = parsed.sentenceEnglish || sentenceEnglish;
            parsed.keyWords = Array.isArray(parsed.keyWords) ? parsed.keyWords : [];
            setBoundedCache(explainCache, cacheKey, parsed, 150);
            res.json(parsed);
            return;
          }
        } catch (err) {
          console.error('[api/youtube-cinema/explain-line] Error:', err instanceof Error ? err.message : String(err));
        }
      }
    }

    // Resilient local lexicon breakdown fallback if AI is temporarily rate-limited
    await germanLexicon.ensureLoaded();
    const rawWords = sentenceGerman.match(/[A-Za-zÄÖÜäöüß]+/g) ?? [];
    const seen = new Set<string>();
    const keyWords: CinemaLineExplanation['keyWords'] = [];
    const devanagariParts: string[] = [];

    for (const token of rawWords) {
      const entry = germanLexicon.lookupWord(token);
      if (entry?.devanagariFull) {
        devanagariParts.push(entry.devanagariFull);
      } else {
        devanagariParts.push(token);
      }
      const lower = token.toLowerCase();
      if (entry && !seen.has(lower) && keyWords.length < 5) {
        seen.add(lower);
        keyWords.push({
          german: entry.article ? `${entry.article} ${entry.word}` : entry.word,
          devanagari: entry.devanagariFull || entry.word,
          meaning: entry.englishMeaning,
          role: entry.partOfSpeech || 'word',
        });
      }
    }

    const fallbackExplanation: CinemaLineExplanation = {
      sentenceGerman,
      sentenceEnglish: sentenceEnglish || 'German spoken line',
      devanagariFull: devanagariParts.join(' '),
      hindiTranslation: sentenceEnglish
        ? `अर्थ: ${sentenceEnglish}`
        : 'जर्मन वाक्य का अभ्यास करें।',
      literalBreakdown: keyWords.length
        ? keyWords.map((k) => `${k.german} (${k.meaning})`).join(' + ')
        : sentenceGerman,
      grammarPoint:
        'Notice the German verb position and capitalized nouns. Click any individual word in the subtitle to inspect its exact case, base form, and pronunciation.',
      pronunciationFocus:
        'Listen to the sentence once at normal speed, then tap Verify to practice each syllable clearly.',
      keyWords,
    };
    setBoundedCache(explainCache, cacheKey, fallbackExplanation, 150);
    res.json(fallbackExplanation);
  });
}
