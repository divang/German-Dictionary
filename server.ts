import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { germanLexicon } from './server/lexiconIndex';
import { buildGermanTtsAttempts } from './server/ttsHelper';
import { registerYoutubeCinemaRoutes } from './server/youtubeCinemaRoutes';
import {
  getEvaluationModelPlan,
  normalizeCheckMode,
  normalizePronunciationFeedback,
  sanitizeAudioMimeType,
} from './src/utils/pronunciationCheck';
import { normalizeGeneratedExercises } from './src/utils/youtubeCourse';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const PRONOUNCE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    word: { type: Type.STRING, description: 'Canonical German word or short phrase with correct capitalization and umlauts.' },
    article: { type: Type.STRING, description: 'German noun gender article: der, die, das, or empty string if not a noun.' },
    partOfSpeech: { type: Type.STRING, description: 'e.g. Masculine noun, Verb, Adjective, Expression' },
    cefr: { type: Type.STRING, description: 'CEFR level: A1, A2, B1, B2, or C1' },
    englishMeaning: { type: Type.STRING, description: 'Concise English translation(s).' },
    hindiMeaning: { type: Type.STRING, description: 'Natural Hindi meaning in Devanagari script.' },
    devanagariFull: { type: Type.STRING, description: 'Full approximate German pronunciation written in Devanagari with hyphens between syllables, using nuqta (ज़, ख़, ग़, फ़) accurately.' },
    romanizedFull: { type: Type.STRING, description: 'Hyphenated Romanized pronunciation with UPPERCASE stressed syllable, e.g. fri-ZÖ-ah.' },
    ipa: { type: Type.STRING, description: 'Standard German IPA transcription enclosed in slashes, e.g. /fʁiˈzøːɐ̯/.' },
    stressSummary: { type: Type.STRING, description: 'Short phrase stating which syllable carries primary stress.' },
    originNote: { type: Type.STRING, description: '1-2 sentences explaining spelling vs. pronunciation quirks, loanword origin, or compound structure.' },
    categories: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '1 to 3 matching tags from: umlauts, ch-r, loanwords, everyday',
    },
    syllables: {
      type: Type.ARRAY,
      description: 'Ordered sound-by-sound or syllable-by-syllable breakdown tailored specifically for native Hindi speakers.',
      items: {
        type: Type.OBJECT,
        properties: {
          segment: { type: Type.STRING, description: 'The German spelling chunk, e.g. Fri-, -s-, -eu-, -r.' },
          devanagari: { type: Type.STRING, description: 'Devanagari guide for this chunk, e.g. फ़्री, ज़, यॉ / ओ, अ.' },
          romanized: { type: Type.STRING, description: 'Short Romanized cue for this chunk.' },
          ipa: { type: Type.STRING, description: 'IPA for this chunk enclosed in slashes.' },
          stressed: { type: Type.BOOLEAN, description: 'True if this chunk belongs to the primary stressed syllable.' },
          difficulty: {
            type: Type.STRING,
            description: 'One of: hindi-match, subtle-shift, new-sound',
          },
          explanation: {
            type: Type.STRING,
            description: 'Clear 1-2 sentence coaching specifically for Hindi native speakers referencing familiar Hindi/Urdu words (e.g. ज़मीन, ख़ुश, एक, ओ) or English anchors.',
          },
          mouthSteps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Optional 2-step lip & tongue physical instructions when the sound does not exist in Hindi (like ö, ü, ich-Laut /ç/). Empty array if straightforward.',
          },
          quickShortcut: {
            type: Type.STRING,
            description: 'Optional forgiving shortcut for Hindi speakers if the exact sound feels unnatural at first.',
          },
          articulation: {
            type: Type.OBJECT,
            properties: {
              lipShape: {
                type: Type.STRING,
                description: 'One of: tight-circle, rounded, spread, neutral, open',
              },
              lipLabel: { type: Type.STRING, description: 'Short label describing lip posture.' },
              tonguePosition: {
                type: Type.STRING,
                description: 'One of: front-high, front-mid, central, back-throat, alveolar-buzz, teeth-lip',
              },
              tongueLabel: { type: Type.STRING, description: 'Short label describing tongue/airflow position.' },
              hindiAnchor: { type: Type.STRING, description: 'Compact Hindi phonetic anchor, e.g. Lips of ओ + tongue of ए.' },
              targetIpa: { type: Type.STRING, description: 'IPA symbol for the key phoneme.' },
            },
            required: ['lipShape', 'lipLabel', 'tonguePosition', 'tongueLabel', 'hindiAnchor', 'targetIpa'],
          },
        },
        required: ['segment', 'devanagari', 'romanized', 'ipa', 'stressed', 'difficulty', 'explanation', 'articulation'],
      },
    },
    example: {
      type: Type.OBJECT,
      properties: {
        german: { type: Type.STRING, description: 'A practical, natural German sentence using the word.' },
        devanagari: { type: Type.STRING, description: 'Full Devanagari pronunciation of the German sentence.' },
        english: { type: Type.STRING, description: 'Natural English translation.' },
        hindi: { type: Type.STRING, description: 'Natural Hindi translation in Devanagari.' },
      },
      required: ['german', 'devanagari', 'english', 'hindi'],
    },
  },
  required: [
    'word',
    'article',
    'partOfSpeech',
    'cefr',
    'englishMeaning',
    'hindiMeaning',
    'devanagariFull',
    'romanizedFull',
    'ipa',
    'stressSummary',
    'originNote',
    'categories',
    'syllables',
    'example',
  ],
};

const PRONOUNCE_SYSTEM_INSTRUCTION = `You are a German phonetics coach writing a crystal-clear pronunciation dictionary entry specifically for native Hindi speakers.

Follow this exact linguistic coaching style:
- Write accurate Devanagari approximations using proper nuqta dots where helpful: ज़ (/z/ as in ज़मीन), ख़ (/x/ as in ख़बर), ग़ (soft uvular /ʁ/), फ़ (/f/ as in फ़ोन).
- Never confuse German s before a vowel (/z/ -> ज़) with German z (/ts/ -> त्स).
- Clearly distinguish German ich-Laut (/ç/, soft front breathy ह्य/श्य after i, e, ä, ö, ü, ei, eu, r, l, n) from ach-Laut (/x/, exact Hindi/Urdu throat ख़ after a, o, u, au).
- Explain vocalized final -r (/ɐ̯/ -> soft अ) vs. initial/prevocalic uvular r (/ʁ/ -> very soft ख़/ग़ in the back of the throat, not rolled Hindi र).
- For vowels that do not exist in Hindi like ö (/øː/, /œ/) and ü (/yː/, /ʏ/), always include clear 2-step mouthSteps (e.g., lips shaped like ओ/ऊ + tongue saying ए/ई) and a reassuring quickShortcut.
- If the user types an English or Hindi word (like "hospital" or "धन्यवाद"), translate it to the standard German equivalent first and break down that German word.
- If the user types a German word without umlauts (like "Munchen" or "Entschuldigung"), normalize to the proper German spelling ("München", "Entschuldigung").
- Keep explanations crisp, warm, human, and free of filler.`;

const ttsCache = new Map<string, string>();
const MAX_TTS_CACHE = 60;

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('DEADLINE_EXCEEDED')
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generatePronunciationWithFailover(
  ai: GoogleGenAI,
  rawQuery: string,
): Promise<string> {
  const attempts: { model: string; useThinking: boolean; waitBeforeMs: number }[] = [
    { model: 'gemini-4-hydrogen', useThinking: true, waitBeforeMs: 0 },
    { model: 'gemini-4-hydrogen', useThinking: true, waitBeforeMs: 700 },
    { model: 'gemini-3.1-flash-lite', useThinking: false, waitBeforeMs: 250 },
    { model: 'gemini-3.1-flash-lite', useThinking: false, waitBeforeMs: 900 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.waitBeforeMs > 0) {
      await delay(attempt.waitBeforeMs);
    }
    try {
      const config = attempt.useThinking
        ? {
            systemInstruction: PRONOUNCE_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: PRONOUNCE_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          }
        : {
            systemInstruction: PRONOUNCE_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: PRONOUNCE_SCHEMA,
          };

      const response = await ai.models.generateContent({
        model: attempt.model,
        contents: `Provide a complete German pronunciation dictionary entry for native Hindi speakers for the query: "${rawQuery}".`,
        config,
      });

      const rawText = (response.text ?? '').trim();
      if (rawText) {
        return rawText;
      }
      lastError = new Error(`Empty response from ${attempt.model}`);
    } catch (err) {
      lastError = err;
      if (!isTransientError(err)) {
        // Still allow failover from gemini-4-hydrogen to gemini-3.1-flash-lite once
        if (attempt.model === 'gemini-3.1-flash-lite') {
          throw err;
        }
      }
    }
  }
  throw lastError ?? new Error('Unable to generate pronunciation breakdown.');
}

let ttsGlobalRateLimitUntil = 0;

async function generateTtsWithRetry(
  ai: GoogleGenAI,
  text: string,
  slow: boolean,
  ipa?: string,
): Promise<string | undefined> {
  const attempts = buildGermanTtsAttempts({ text, slow, ipa });
  const rateLimitedModels = new Set<string>();

  let lastError: unknown;
  for (const attempt of attempts) {
    if (rateLimitedModels.has(attempt.model)) {
      continue;
    }
    if (attempt.waitBeforeMs > 0) {
      await delay(attempt.waitBeforeMs);
    }
    try {
      const speechConfig: {
        languageCode?: string;
        voiceConfig: { prebuiltVoiceConfig: { voiceName: string } };
      } = {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      };
      if (attempt.languageCode) {
        speechConfig.languageCode = attempt.languageCode;
      }

      const response = await ai.models.generateContent({
        model: attempt.model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: attempt.text,
                speechMetadata: { style: attempt.style },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig,
        },
      });
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) return base64Audio;
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      const errStatus =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : undefined;

      // Stop early on hard auth/permission errors
      if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('PERMISSION_DENIED')) {
        throw err;
      }
      // If a model is rate-limited (429), skip remaining retries on that exact same model
      // and move directly to the backup TTS model so mobile/iPad gestures stay fresh.
      if (errStatus === 429 || errMsg.includes('RESOURCE_EXHAUSTED')) {
        rateLimitedModels.add(attempt.model);
      }
    }
  }
  if (lastError) throw lastError;
  return undefined;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // Pre-warm the 382k-word in-repo German dictionary asynchronously
  void germanLexicon.ensureLoaded();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, dictionaryEntries: germanLexicon.totalEntries });
  });

  app.get('/api/dictionary/stats', async (_req, res) => {
    await germanLexicon.ensureLoaded();
    res.json({
      totalEntries: germanLexicon.totalEntries,
      ready: germanLexicon.isReady,
    });
  });

  app.get('/api/suggest', async (req, res) => {
    await germanLexicon.ensureLoaded();
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const rawLimit = Number(req.query.limit);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 20) : 10;
    if (!q) {
      res.json({ suggestions: [], totalEntries: germanLexicon.totalEntries });
      return;
    }
    const suggestions = germanLexicon.suggest(q, limit);
    res.json({ suggestions, totalEntries: germanLexicon.totalEntries });
  });

  app.get('/api/lookup', async (req, res) => {
    await germanLexicon.ensureLoaded();
    const word = typeof req.query.word === 'string' ? req.query.word.trim() : '';
    if (!word) {
      res.status(400).json({ error: 'Please provide a German word to look up.' });
      return;
    }
    if (word.length > 80) {
      res.status(400).json({ error: 'Word or phrase must be under 80 characters.' });
      return;
    }
    const entry = germanLexicon.lookupWord(word);
    if (!entry) {
      res.status(404).json({ error: 'No entry found.' });
      return;
    }
    res.json({ entry });
  });

  const MEANING_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      englishMeaning: {
        type: Type.STRING,
        description: 'Concise, clear English translation(s) of the German word (1 to 4 short senses separated by commas, under 120 characters).',
      },
      hindiMeaning: {
        type: Type.STRING,
        description: 'Accurate, everyday Hindi meaning in Devanagari script (1 to 3 natural Hindi equivalents separated by commas, under 120 characters).',
      },
      exampleHindi: {
        type: Type.STRING,
        description: 'Natural Hindi translation in Devanagari of the supplied German example sentence, or empty string if none supplied.',
      },
    },
    required: ['englishMeaning', 'hindiMeaning', 'exampleHindi'],
  };

  const meaningCache = new Map<
    string,
    { englishMeaning: string; hindiMeaning: string; exampleHindi: string }
  >();
  const MAX_MEANING_CACHE = 400;

  app.post('/api/translate-meaning', async (req, res) => {
    const word = typeof req.body?.word === 'string' ? req.body.word.trim().slice(0, 100) : '';
    const article = typeof req.body?.article === 'string' ? req.body.article.trim().slice(0, 10) : '';
    const partOfSpeech =
      typeof req.body?.partOfSpeech === 'string' ? req.body.partOfSpeech.trim().slice(0, 60) : '';
    const englishHint =
      typeof req.body?.englishHint === 'string' ? req.body.englishHint.trim().slice(0, 200) : '';
    const exampleGerman =
      typeof req.body?.exampleGerman === 'string' ? req.body.exampleGerman.trim().slice(0, 220) : '';

    if (!word) {
      res.status(400).json({ error: 'Please provide a German word to translate.' });
      return;
    }

    const cacheKey = `${word.toLowerCase()}::${partOfSpeech.toLowerCase()}::${exampleGerman.toLowerCase()}`;
    const cached = meaningCache.get(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Translation service is unavailable because the Gemini API key is not configured.',
      });
      return;
    }

    const hasUsableHint =
      englishHint.length > 0 && !englishHint.toLowerCase().includes('looked up via phonetic breakdown');

    const promptLines = [
      `Translate the German word "${article ? `${article} ` : ''}${word}"${partOfSpeech ? ` (${partOfSpeech})` : ''} for a native Hindi speaker learning German.`,
      hasUsableHint ? `Dictionary English gloss hint: "${englishHint}". Keep or refine this concise English meaning.` : 'Provide a concise, accurate English meaning.',
      'Provide the most natural everyday Hindi meaning in Devanagari script (e.g., for "Krankenhaus" -> "अस्पताल"; for "biologisch" -> "जैविक, प्राकृतिक"; for "Entschuldigung" -> "माफ़ कीजिए, क्षमा").',
      exampleGerman
        ? `Also translate this German example sentence into natural Devanagari Hindi: "${exampleGerman}"`
        : 'Leave exampleHindi as an empty string.',
    ].join('\n');

    const attempts: { model: string; waitBeforeMs: number }[] = [
      { model: 'gemini-3.1-flash-lite', waitBeforeMs: 0 },
      { model: 'gemini-4-hydrogen', waitBeforeMs: 250 },
    ];

    let lastErr: unknown;
    for (const attempt of attempts) {
      if (attempt.waitBeforeMs > 0) await delay(attempt.waitBeforeMs);
      try {
        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: promptLines,
          config: {
            systemInstruction:
              'You are a precise German–English–Hindi lexicographer. Return concise, accurate English and Devanagari Hindi meanings with zero filler.',
            responseMimeType: 'application/json',
            responseSchema: MEANING_SCHEMA,
          },
        });

        const rawText = (response.text ?? '').trim();
        if (rawText) {
          const parsed = JSON.parse(rawText) as {
            englishMeaning?: string;
            hindiMeaning?: string;
            exampleHindi?: string;
          };
          const englishMeaning = String(parsed.englishMeaning ?? (hasUsableHint ? englishHint : ''))
            .trim()
            .slice(0, 240);
          const hindiMeaning = String(parsed.hindiMeaning ?? '').trim().slice(0, 240);
          const exampleHindi = String(parsed.exampleHindi ?? '').trim().slice(0, 280);

          if (englishMeaning || hindiMeaning) {
            if (meaningCache.size >= MAX_MEANING_CACHE) {
              const oldest = meaningCache.keys().next().value;
              if (oldest) meaningCache.delete(oldest);
            }
            const value = { englishMeaning, hindiMeaning, exampleHindi };
            meaningCache.set(cacheKey, value);
            res.json({ ...value, cached: false });
            return;
          }
        }
      } catch (err) {
        lastErr = err;
      }
    }

    console.error('[api/translate-meaning] Error:', lastErr instanceof Error ? lastErr.message : String(lastErr));
    res.status(502).json({ error: 'Could not translate meaning right now.' });
  });

  const SENTENCE_TRANSLATION_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      germanSentence: {
        type: Type.STRING,
        description: 'Natural, simple everyday German translation (CEFR A1/A2 level, short and clear).',
      },
      devanagariSentence: {
        type: Type.STRING,
        description: 'Full German pronunciation written in Hindi Devanagari with hyphens between syllables and accurate nuqta dots (ज़, ख़, ग़, फ़).',
      },
      hindiSentence: {
        type: Type.STRING,
        description: 'Natural everyday Hindi translation of the full sentence in Devanagari script.',
      },
      cefr: {
        type: Type.STRING,
        description: 'CEFR difficulty of the simple German sentence: either A1 or A2.',
      },
      grammarTip: {
        type: Type.STRING,
        description: '1 to 2 concise sentences explaining the simple German word order or structure for an English/Hindi speaker.',
      },
      words: {
        type: Type.ARRAY,
        description: 'Exact ordered word-by-word breakdown of every word in germanSentence (excluding standalone punctuation).',
        items: {
          type: Type.OBJECT,
          properties: {
            german: { type: Type.STRING, description: 'Exact word as it appears in the German sentence (without trailing punctuation).' },
            baseForm: { type: Type.STRING, description: 'Dictionary base form without der/die/das (e.g. infinitive for verbs, singular noun without article).' },
            article: { type: Type.STRING, description: 'For German nouns only: der, die, or das. Empty string for non-nouns.' },
            devanagari: { type: Type.STRING, description: 'Hindi Devanagari pronunciation for this word.' },
            english: { type: Type.STRING, description: 'Concise English meaning of this word in the sentence.' },
            hindi: { type: Type.STRING, description: 'Concise Hindi meaning in Devanagari for this word.' },
            role: { type: Type.STRING, description: 'Short learner-friendly grammar role (e.g. Verb, Masculine noun, Pronoun, Preposition, Article).' },
          },
          required: ['german', 'baseForm', 'article', 'devanagari', 'english', 'hindi', 'role'],
        },
      },
    },
    required: ['germanSentence', 'devanagariSentence', 'hindiSentence', 'cefr', 'grammarTip', 'words'],
  };

  const sentenceCache = new Map<string, Record<string, unknown>>();
  const MAX_SENTENCE_CACHE = 200;

  app.post('/api/translate-sentence', async (req, res) => {
    const english = typeof req.body?.english === 'string' ? req.body.english.trim() : '';
    const tone = req.body?.tone === 'casual' ? 'casual' : 'polite';

    if (!english || english.length < 2) {
      res.status(400).json({ error: 'Please enter an English sentence (at least 2 characters).' });
      return;
    }
    if (english.length > 260) {
      res.status(400).json({ error: 'Please keep the English sentence under 260 characters.' });
      return;
    }

    const cacheKey = `${tone}::${english.toLowerCase()}`;
    const cached = sentenceCache.get(cacheKey);
    if (cached) {
      res.json({ translation: cached, cached: true });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Sentence translator is unavailable right now because the Gemini API key is not configured.',
      });
      return;
    }

    const toneInstruction =
      tone === 'casual'
        ? 'Use simple, friendly informal German ("du" form if addressing someone).'
        : 'Use simple, polite everyday German ("Sie" form if addressing someone, ideal for Goethe A1/A2).';

    const promptContent = [
      `Convert this English sentence into a simple, natural everyday German sentence (A1/A2 level): "${english}"`,
      toneInstruction,
      'Provide:',
      '1. The simple German sentence.',
      '2. Full Devanagari pronunciation for Hindi native speakers (use nuqta dots ज़, ख़, ग़, फ़ accurately).',
      '3. Natural Hindi sentence meaning in Devanagari.',
      '4. A complete ordered word-by-word breakdown covering EVERY word in the German sentence with its dictionary baseForm, noun gender article (der/die/das or ""), Devanagari pronunciation, English meaning, Hindi meaning, and short grammar role.',
      '5. A 1-2 sentence beginner-friendly grammar tip explaining the German word order.',
    ].join('\n');

    const attempts: { model: string; useThinking: boolean; waitBeforeMs: number }[] = [
      { model: 'gemini-3.1-flash-lite', useThinking: false, waitBeforeMs: 0 },
      { model: 'gemini-4-hydrogen', useThinking: true, waitBeforeMs: 250 },
    ];

    let lastErr: unknown;
    for (const attempt of attempts) {
      if (attempt.waitBeforeMs > 0) await delay(attempt.waitBeforeMs);
      try {
        const config = attempt.useThinking
          ? {
              systemInstruction:
                'You are a friendly German A1/A2 teacher coaching native Hindi speakers. Produce simple, natural, grammatically accurate German sentences with exact word-by-word English & Devanagari Hindi meanings and accurate Devanagari pronunciation.',
              responseMimeType: 'application/json',
              responseSchema: SENTENCE_TRANSLATION_SCHEMA,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            }
          : {
              systemInstruction:
                'You are a friendly German A1/A2 teacher coaching native Hindi speakers. Produce simple, natural, grammatically accurate German sentences with exact word-by-word English & Devanagari Hindi meanings and accurate Devanagari pronunciation.',
              responseMimeType: 'application/json',
              responseSchema: SENTENCE_TRANSLATION_SCHEMA,
            };

        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: promptContent,
          config,
        });

        const rawText = (response.text ?? '').trim();
        if (rawText) {
          const parsed = JSON.parse(rawText) as Record<string, unknown>;
          if (typeof parsed.germanSentence === 'string' && parsed.germanSentence.trim()) {
            if (sentenceCache.size >= MAX_SENTENCE_CACHE) {
              const oldest = sentenceCache.keys().next().value;
              if (oldest) sentenceCache.delete(oldest);
            }
            sentenceCache.set(cacheKey, parsed);
            res.json({ translation: parsed, cached: false });
            return;
          }
        }
      } catch (err) {
        lastErr = err;
      }
    }

    console.error(
      '[api/translate-sentence] Error:',
      lastErr instanceof Error ? lastErr.message : String(lastErr),
    );
    res.status(502).json({
      error: 'Could not translate your sentence right now. Please try again in a moment.',
    });
  });

  const NEARBY_WORD_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      detectedAs: {
        type: Type.STRING,
        description: 'Short description of how the input was interpreted (e.g. "Phonetic English spelling", "Hindi Devanagari pronunciation", "Approximate German spelling").',
      },
      candidates: {
        type: Type.ARRAY,
        description: '3 to 5 most probable real German words ranked from highest to lowest likelihood.',
        items: {
          type: Type.OBJECT,
          properties: {
            germanWord: { type: Type.STRING, description: 'Exact canonical German word WITHOUT der/die/das article.' },
            article: { type: Type.STRING, description: 'Noun gender article: der, die, das, or empty string if not a noun.' },
            partOfSpeech: { type: Type.STRING, description: 'e.g. Masculine noun, Feminine noun, Neuter noun, Verb, Adjective' },
            confidence: { type: Type.STRING, description: 'One of: high, medium, possible' },
            devanagari: { type: Type.STRING, description: 'Accurate Devanagari pronunciation using nuqta dots (ज़, ख़, ग़, फ़).' },
            ipa: { type: Type.STRING, description: 'Standard German IPA enclosed in slashes.' },
            englishMeaning: { type: Type.STRING, description: 'Concise English meaning.' },
            hindiMeaning: { type: Type.STRING, description: 'Natural everyday Hindi meaning in Devanagari.' },
            matchReason: { type: Type.STRING, description: '1 concise sentence explaining why this German word sounds like or resembles the user input.' },
            exampleGerman: { type: Type.STRING, description: 'Short natural A1/A2 German sentence using this word.' },
            exampleEnglish: { type: Type.STRING, description: 'Natural English translation of exampleGerman.' },
          },
          required: [
            'germanWord',
            'article',
            'partOfSpeech',
            'confidence',
            'devanagari',
            'ipa',
            'englishMeaning',
            'hindiMeaning',
            'matchReason',
            'exampleGerman',
            'exampleEnglish',
          ],
        },
      },
    },
    required: ['detectedAs', 'candidates'],
  };

  const NEARBY_SENTENCE_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      detectedAs: {
        type: Type.STRING,
        description: 'Short description of how the rough sentence input was interpreted.',
      },
      candidates: {
        type: Type.ARRAY,
        description: '2 to 3 most probable real everyday German sentences matching the user rough spelling or spoken sounds, ranked best first.',
        items: {
          type: Type.OBJECT,
          properties: {
            germanSentence: { type: Type.STRING, description: 'Natural, grammatically correct everyday German sentence.' },
            confidence: { type: Type.STRING, description: 'One of: high, medium, possible' },
            devanagariSentence: { type: Type.STRING, description: 'Full German pronunciation written in Hindi Devanagari with accurate nuqta dots.' },
            englishMeaning: { type: Type.STRING, description: 'Clear English meaning of the German sentence.' },
            hindiMeaning: { type: Type.STRING, description: 'Natural Hindi meaning in Devanagari.' },
            matchReason: { type: Type.STRING, description: '1 concise sentence explaining how the rough input maps to the real German words.' },
            words: {
              type: Type.ARRAY,
              description: 'Ordered word-by-word breakdown of every word in germanSentence (omitting standalone punctuation).',
              items: {
                type: Type.OBJECT,
                properties: {
                  german: { type: Type.STRING },
                  baseForm: { type: Type.STRING },
                  article: { type: Type.STRING },
                  devanagari: { type: Type.STRING },
                  english: { type: Type.STRING },
                  hindi: { type: Type.STRING },
                  role: { type: Type.STRING },
                },
                required: ['german', 'baseForm', 'article', 'devanagari', 'english', 'hindi', 'role'],
              },
            },
          },
          required: [
            'germanSentence',
            'confidence',
            'devanagariSentence',
            'englishMeaning',
            'hindiMeaning',
            'matchReason',
            'words',
          ],
        },
      },
    },
    required: ['detectedAs', 'candidates'],
  };

  const nearbyCache = new Map<string, Record<string, unknown>>();
  const MAX_NEARBY_CACHE = 250;

  app.post('/api/nearby-german', async (req, res) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const mode = req.body?.mode === 'sentence' ? 'sentence' : 'word';
    const maxLen = mode === 'word' ? 80 : 240;

    if (!query || query.length < 2) {
      res.status(400).json({ error: 'Please speak or type at least 2 characters.' });
      return;
    }
    if (query.length > maxLen) {
      res.status(400).json({ error: `Input must be under ${maxLen} characters.` });
      return;
    }

    const cacheKey = `${mode}::${query.toLowerCase()}`;
    const cached = nearbyCache.get(cacheKey);
    if (cached) {
      res.json({ result: cached, cached: true });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Nearby German finder is unavailable right now because the Gemini API key is not configured.',
      });
      return;
    }

    // For word mode, check local 382k FreeDict corpus for close orthographic candidates as extra hints
    let corpusHints = '';
    if (mode === 'word') {
      try {
        await germanLexicon.ensureLoaded();
        const suggestions = germanLexicon.suggest(query, 6);
        if (suggestions.length > 0) {
          corpusHints = `Close spelling hints from our local German dictionary (only use if phonetically plausible): ${suggestions
            .map((s) => `${s.article ? `${s.article} ` : ''}${s.word} (${s.english})`)
            .join('; ')}.`;
        }
      } catch {
        // Ignore lexicon hint errors
      }
    }

    const promptContent =
      mode === 'word'
        ? [
            `A native Hindi speaker heard or tried to speak a German word and wrote/spoke this rough approximation: "${query}".`,
            'The input may be:',
            '- Phonetic English spelling (e.g. "ent shul di gung" -> Entschuldigung, "free zeur" -> Friseur, "kranken hows" -> Krankenhaus)',
            '- Misspelled German without umlauts or with swapped letters (e.g. "broet shen" -> Brötchen, "tsahn artst" -> Zahnarzt)',
            '- Hindi Devanagari phonetic transcription of a German sound (e.g. "आपो-टेके" -> Apotheke, "बानहोफ़" -> Bahnhof)',
            corpusHints,
            'ALWAYS return at least 3 (and up to 5) distinct real German words ranked from most likely to least likely: put the strongest phonetic match first, followed by 2 to 4 phonetically similar, compound-related, or commonly confused nearby German words so the learner can compare. Include exact German spelling (no der/die/das inside germanWord), gender article, Devanagari pronunciation, IPA, English meaning, Devanagari Hindi meaning, and a clear 1-sentence matchReason.',
          ]
            .filter(Boolean)
            .join('\n')
        : [
            `A native Hindi speaker heard or tried to speak a German sentence and wrote/spoke this rough approximation: "${query}".`,
            'The input may be rough phonetic English spelling (e.g. "ish moeshte ain kaffe bitte", "wo ist de bahn hof", "vee feel kostet das"), broken/misspelled German, or Hindi Devanagari phonetic script.',
            'ALWAYS reconstruct 2 to 3 distinct, natural everyday German sentences that sound like or closely match this input (put the closest match first, followed by 1 to 2 close everyday variations or similar-sounding alternatives).',
            'For each candidate provide: exact germanSentence, confidence (high/medium/possible), Devanagari pronunciation, English meaning, Devanagari Hindi meaning, concise matchReason, and an exact ordered word-by-word breakdown (words array).',
          ].join('\n');

    const schema = mode === 'word' ? NEARBY_WORD_SCHEMA : NEARBY_SENTENCE_SCHEMA;
    const attempts: { model: string; useThinking: boolean; waitBeforeMs: number }[] = [
      { model: 'gemini-3.1-flash-lite', useThinking: false, waitBeforeMs: 0 },
      { model: 'gemini-4-hydrogen', useThinking: true, waitBeforeMs: 250 },
    ];

    let lastErr: unknown;
    for (const attempt of attempts) {
      if (attempt.waitBeforeMs > 0) await delay(attempt.waitBeforeMs);
      try {
        const config = attempt.useThinking
          ? {
              systemInstruction:
                'You are an expert German phonetics & speech-decoding coach for native Hindi speakers. Decode approximate spoken or phonetically-spelled German words and sentences into the most probable real German spelling with crisp Devanagari pronunciation, English & Hindi meanings.',
              responseMimeType: 'application/json',
              responseSchema: schema,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            }
          : {
              systemInstruction:
                'You are an expert German phonetics & speech-decoding coach for native Hindi speakers. Decode approximate spoken or phonetically-spelled German words and sentences into the most probable real German spelling with crisp Devanagari pronunciation, English & Hindi meanings.',
              responseMimeType: 'application/json',
              responseSchema: schema,
            };

        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: promptContent,
          config,
        });

        const rawText = (response.text ?? '').trim();
        if (rawText) {
          const parsed = JSON.parse(rawText) as Record<string, unknown>;
          if (Array.isArray(parsed.candidates) && parsed.candidates.length > 0) {
            if (nearbyCache.size >= MAX_NEARBY_CACHE) {
              const oldest = nearbyCache.keys().next().value;
              if (oldest) nearbyCache.delete(oldest);
            }
            nearbyCache.set(cacheKey, parsed);
            res.json({ result: parsed, cached: false });
            return;
          }
        }
      } catch (err) {
        lastErr = err;
      }
    }

    console.error(
      '[api/nearby-german] Error:',
      lastErr instanceof Error ? lastErr.message : String(lastErr),
    );
    res.status(502).json({
      error: 'Could not find probable German matches right now. Please try again in a moment.',
    });
  });

  app.post('/api/transcribe-audio', async (req, res) => {
    const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().slice(0, 60) : 'audio/webm';
    const mode = req.body?.mode === 'sentence' ? 'sentence' : 'word';

    if (!audioBase64) {
      res.status(400).json({ error: 'Missing recorded audio data.' });
      return;
    }
    if (audioBase64.length > 5_500_000) {
      res.status(400).json({ error: 'Audio clip is too long. Please record a short word or sentence.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Audio transcription is unavailable right now because the Gemini API key is not configured.',
      });
      return;
    }

    try {
      const promptText =
        mode === 'word'
          ? 'Transcribe the spoken German word (or rough German pronunciation spoken by a learner) accurately as plain text with no commentary.'
          : 'Transcribe the spoken German sentence (or rough German phrase spoken by a learner) accurately as plain text with no commentary.';

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || 'audio/webm',
                data: audioBase64,
              },
            },
            { text: promptText },
          ],
        },
      });

      const transcript = (response.text ?? '').trim().replace(/^["'“„]+|["'”]+$/g, '');
      if (!transcript) {
        res.status(422).json({ error: 'Could not hear clear speech. Please try speaking again.' });
        return;
      }
      res.json({ transcript });
    } catch (err) {
      console.error(
        '[api/transcribe-audio] Error:',
        err instanceof Error ? err.message : String(err),
      );
      res.status(502).json({
        error: 'Could not transcribe voice recording right now. You can type the rough spelling instead.',
      });
    }
  });

  // =========================================================================
  // PRONUNCIATION ACCURACY EVALUATION (POST /api/evaluate-pronunciation)
  // =========================================================================
  const PRONUNCIATION_EVAL_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      accuracyScore: {
        type: Type.INTEGER,
        description:
          'Calibrated, honest German pronunciation accuracy score from 0 to 100 based strictly on the recorded audio. 0-30 ONLY if silent, noise-only, English/Hindi instead of German, or completely wrong word. 35-49 if the target word is barely recognizable. 50-69 if the target word is recognizable and some syllables/chunks are clear while 1-2 specific sounds (like ö/ü/r/ch/eu) need fixing. 70-84 if clearly understandable German with minor accent/vowel polish needed. 85-100 if clear, accurate Standard German.',
      },
      heardText: {
        type: Type.STRING,
        description:
          'What the speaker actually sounded like in German/Latin script (or "No clear speech detected" if silent).',
      },
      heardDevanagari: {
        type: Type.STRING,
        description:
          'Phonetic Devanagari transcription of how the speaker actually pronounced it (so a Hindi speaker can compare what they said vs. the target).',
      },
      summaryEnglish: {
        type: Type.STRING,
        description:
          '1 to 2 warm, specific human-teacher sentences explaining what worked and what exact part needs focus.',
      },
      summaryHindi: {
        type: Type.STRING,
        description:
          '1 to 2 natural Hindi sentences (in Devanagari) like an encouraging personal German tutor.',
      },
      strengths: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: '1 to 3 specific sounds, syllables, or chunks the learner got right.',
      },
      wordBreakdown: {
        type: Type.ARRAY,
        description:
          'Ordered sound-by-sound breakdown of the target German word into prefix, infix, root, or suffix chunks (or individual words for a multi-word sentence) so the learner sees EXACTLY which piece was right vs. which piece failed.',
        items: {
          type: Type.OBJECT,
          properties: {
            chunk: {
              type: Type.STRING,
              description:
                'The exact piece with hyphens showing position, e.g. "Fri-", "-s-", "-eu-", "-r" or "ent-", "-schul-", "-di-", "-gung".',
            },
            speakText: {
              type: Type.STRING,
              description:
                'Clean pronounceable German text for practicing this piece aloud (e.g. "Fri", "sö", "Friseur").',
            },
            role: {
              type: Type.STRING,
              description:
                'Must be one of: "prefix", "root", "infix", "suffix", "syllable", or "word".',
            },
            status: {
              type: Type.STRING,
              description:
                'Must be one of: "correct" (score >= 78), "close" (score 55-77), or "needs-work" (score < 55).',
            },
            score: {
              type: Type.INTEGER,
              description: 'Accuracy score 0-100 for this specific prefix/infix/suffix chunk.',
            },
            targetDevanagari: {
              type: Type.STRING,
              description: 'Target sound of this chunk in Devanagari (e.g. "फ़्री", "ज़", "यॉ / ओ", "अ").',
            },
            heardAs: {
              type: Type.STRING,
              description: 'What this specific chunk sounded like in the user audio (e.g. "oo / उ" or "clear").',
            },
            teacherHint: {
              type: Type.STRING,
              description: 'Short, concrete lip/tongue/airflow coaching cue for this exact chunk.',
            },
            hindiCoachCue: {
              type: Type.STRING,
              description: 'Practical Hindi mouth/sound coaching cue for this chunk.',
            },
            spellOutCue: {
              type: Type.STRING,
              description:
                'If the learner cannot pick up this sound, an ultra-simple phonetic spell-out trick (e.g. "Make lips like ओ, freeze them, and say ए -> zö / ज़्यो").',
            },
          },
          required: [
            'chunk',
            'speakText',
            'role',
            'status',
            'score',
            'targetDevanagari',
            'heardAs',
            'teacherHint',
            'hindiCoachCue',
            'spellOutCue',
          ],
        },
      },
      teacherGuidance: {
        type: Type.OBJECT,
        description:
          'Human-teacher coaching decision: tells the learner whether to pause the full word and drill a single tricky prefix/infix/suffix step-by-step, with an explicit spell-sound breakdown.',
        properties: {
          shouldBreakDown: {
            type: Type.BOOLEAN,
            description:
              'True when accuracyScore < 75 or the learner is retrying and should drill one specific chunk first.',
          },
          teacherMessage: {
            type: Type.STRING,
            description:
              'Warm, human-teacher guidance acknowledging attempt count/progress and telling them the exact single chunk to focus on next.',
          },
          teacherMessageHindi: {
            type: Type.STRING,
            description: 'Same warm teacher direction in natural Hindi (Devanagari).',
          },
          recommendedChunkIndex: {
            type: Type.INTEGER,
            description:
              '0-based index into wordBreakdown pointing to the SINGLE trickiest prefix/infix/suffix to drill first.',
          },
          spellingPrompt: {
            type: Type.STRING,
            description:
              'Explicit phonetic spell-sound formula showing how to say each prefix/infix/suffix in sequence (e.g. "Fri (फ़्री) + s (ज़) + eu (यॉ/ओ) + r (अ)").',
          },
        },
        required: [
          'shouldBreakDown',
          'teacherMessage',
          'teacherMessageHindi',
          'recommendedChunkIndex',
          'spellingPrompt',
        ],
      },
      corrections: {
        type: Type.ARRAY,
        description:
          'Up to 3 specific sound-by-sound corrections for mistakes heard in the audio (empty array only if accuracyScore >= 92).',
        items: {
          type: Type.OBJECT,
          properties: {
            segment: {
              type: Type.STRING,
              description:
                'The German prefix, infix, suffix, or letter segment to improve (e.g. "Infix -eu- (ö)", "Suffix -r", "Prefix Fri-").',
            },
            issue: {
              type: Type.STRING,
              description: 'What was heard in the user recording vs. standard German.',
            },
            howToFix: {
              type: Type.STRING,
              description: 'Concrete lip, tongue, or airflow instruction to fix the sound.',
            },
            hindiTip: {
              type: Type.STRING,
              description: 'Short practical tip in Hindi (Devanagari) using familiar Hindi sound anchors.',
            },
          },
          required: ['segment', 'issue', 'howToFix', 'hindiTip'],
        },
      },
      retryTip: {
        type: Type.STRING,
        description: 'One crisp focus cue for the learner to try on their very next recording.',
      },
    },
    required: [
      'accuracyScore',
      'heardText',
      'heardDevanagari',
      'summaryEnglish',
      'summaryHindi',
      'strengths',
      'wordBreakdown',
      'teacherGuidance',
      'corrections',
      'retryTip',
    ],
  };

  app.post('/api/evaluate-pronunciation', async (req, res) => {
    const targetText =
      typeof req.body?.targetText === 'string' ? req.body.targetText.trim().slice(0, 220) : '';
    const audioBase64 =
      typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
    const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().slice(0, 80) : '';
    const devanagariHint =
      typeof req.body?.devanagariHint === 'string' ? req.body.devanagariHint.trim().slice(0, 220) : '';
    const ipaHint =
      typeof req.body?.ipaHint === 'string' ? req.body.ipaHint.trim().slice(0, 120) : '';
    const attemptNumber =
      typeof req.body?.attemptNumber === 'number' && Number.isFinite(req.body.attemptNumber)
        ? Math.max(1, Math.min(20, Math.floor(req.body.attemptNumber)))
        : 1;
    const previousScores: number[] = Array.isArray(req.body?.previousScores)
      ? req.body.previousScores
          .filter((n: unknown): n is number => typeof n === 'number' && Number.isFinite(n))
          .slice(0, 6)
      : [];
    const previousWeakSegments: string[] = Array.isArray(req.body?.previousWeakSegments)
      ? req.body.previousWeakSegments
          .filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s: string) => s.trim().slice(0, 40))
          .slice(0, 5)
      : [];
    const focusChunk =
      typeof req.body?.focusChunk === 'string' ? req.body.focusChunk.trim().slice(0, 60) : '';
    const parentTarget =
      typeof req.body?.parentTarget === 'string' ? req.body.parentTarget.trim().slice(0, 220) : '';
    const chunkRole =
      typeof req.body?.chunkRole === 'string' ? req.body.chunkRole.trim().slice(0, 30) : '';
    const checkMode = normalizeCheckMode(req.body?.mode);

    if (!targetText) {
      res.status(400).json({ error: 'Missing target German word or sentence to check.' });
      return;
    }
    if (!audioBase64) {
      res.status(400).json({ error: 'Missing recorded voice clip. Please record your voice first.' });
      return;
    }
    if (audioBase64.length > 5_500_000) {
      res.status(400).json({
        error: 'Recording is too large. Please keep your German pronunciation clip under 12 seconds.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Voice pronunciation analysis is unavailable right now because the Gemini API key is not configured.',
      });
      return;
    }

    const mimeType = sanitizeAudioMimeType(rawMime);
    const isChunkDrill = Boolean(focusChunk);

    const modeGuidance =
      checkMode === 'advanced'
        ? 'DEEP PHONETIC ACCURACY MODE: Inspect subtle Standard German acoustics carefully — lip rounding on ö/ü/eu, ich-Laut (/ç/) vs ach-Laut (/x/), voiced initial/medial s (/z/) vs sharp s/ß, final devoicing (b/d/g -> p/t/k), vocalized -r (/ɐ̯/), and primary word stress. Give detailed mouth-position coaching.'
        : 'FAST CHECK MODE: Give an honest, accurate score and keep every text field crisp and concise (1 short sentence per field) for snappy everyday drills.';

    const evalPrompt = [
      'You are a patient, attentive, human Standard German (Hochdeutsch) phonetics teacher coaching a native Hindi speaker.',
      modeGuidance,
      isChunkDrill
        ? `STEP-BY-STEP DRILL MODE: The learner is practicing ONLY the isolated ${chunkRole || 'sound'} chunk "${focusChunk}" (target audio/text: "${targetText}") from the full German word "${parentTarget || targetText}".`
        : `FULL WORD / PHRASE MODE — Target German to pronounce: "${targetText}"`,
      devanagariHint ? `Reference Devanagari guide: ${devanagariHint}` : '',
      ipaHint ? `Reference IPA: ${ipaHint}` : '',
      attemptNumber > 1
        ? `Attempt context: This is Try #${attemptNumber}. Previous scores: [${previousScores.join('%, ')}%]. Earlier tricky parts: [${previousWeakSegments.join(', ') || 'none'}].`
        : '',
      '',
      'Evaluation rules (be honest AND fair like a real human teacher):',
      '1. NEVER collapse an understandable beginner attempt to a flat 30%! Give genuine partial credit for each syllable/chunk that IS recognizable: if the start is clear and only 1 vowel/ending is off, score 55-74% (not 30%). Reserve 0-30% strictly for silence, background noise, English/Hindi speech, or a completely different word.',
      isChunkDrill
        ? `2. Because the learner is drilling ONLY the single chunk "${focusChunk}" (inside "${parentTarget || targetText}"), evaluate ONLY whether they produced that target chunk sound clearly (or said the short syllable cleanly). Do NOT penalize them for not saying the rest of "${parentTarget || targetText}"! If they hit the sound well enough to move on, score 75-95% and congratulate them.`
        : '2. Break the target into 2 to 5 clear ordered chunks in `wordBreakdown` (prefix, infix, root, suffix — or individual words for a sentence). For example, for "Friseur" break into ["Fri-" (prefix), "-s-" (infix), "-eu-" (infix), "-r" (suffix)] and score EACH chunk individually so the learner immediately sees which exact letter/infix/suffix is green vs. amber vs. red!',
      '3. For every chunk, write a super-practical `spellOutCue` so if the learner cannot pick up the sound by ear, they can literally spell/sound it out using Hindi mouth anchors (e.g. lips of ओ + tongue of ए for ö/eu in Friseur).',
      attemptNumber >= 2
        ? '4. The learner has tried multiple times! In `teacherGuidance`, acknowledge their persistence warmly, vary your coaching (do not repeat a robotic generic line), set `shouldBreakDown: true` if score < 78, point `recommendedChunkIndex` to the ONE single prefix/infix/suffix holding their score back, and give an explicit syllable-by-syllable `spellingPrompt`.'
        : '4. In `teacherGuidance`, if score < 75 set `shouldBreakDown: true`, point `recommendedChunkIndex` to the single hardest prefix/infix/suffix, and provide a crystal-clear `spellingPrompt` combining all chunks with Devanagari.',
      '- Return ONLY valid JSON matching the schema.',
    ]
      .filter(Boolean)
      .join('\n');

    const modelPlan = getEvaluationModelPlan(checkMode);

    let lastErr: unknown = null;
    for (const attempt of modelPlan) {
      try {
        const mappedThinking =
          attempt.thinkingLevel === 'MINIMAL' ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW;
        const config: Record<string, unknown> = {
          responseMimeType: 'application/json',
          responseSchema: PRONUNCIATION_EVAL_SCHEMA,
          thinkingConfig: { thinkingLevel: mappedThinking },
        };

        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: audioBase64,
                },
              },
              { text: evalPrompt },
            ],
          },
          config,
        });

        const rawText = (response.text ?? '').trim();
        if (rawText) {
          const parsed = JSON.parse(rawText) as Record<string, unknown>;
          const feedback = normalizePronunciationFeedback(
            parsed,
            targetText,
            focusChunk || undefined,
            checkMode,
          );
          res.json({ feedback, mode: checkMode });
          return;
        }
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
          break;
        }
      }
    }

    console.error(
      '[api/evaluate-pronunciation] Error:',
      lastErr instanceof Error ? lastErr.message : String(lastErr),
    );
    res.status(502).json({
      error: 'Could not analyze your voice recording right now. Please try recording again.',
    });
  });

  // =========================================================================
  // 1. WORD FORMATION / DETAILED MORPHOLOGY DECOMPOSITION (POST /api/word-formation)
  // =========================================================================
  const WORD_FORMATION_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      isCompoundOrDerived: {
        type: Type.BOOLEAN,
        description:
          'True if the German word is formed by compounding (Wasserflasche), prefix/suffix derivation (Entschuldigung), verb conjugation/inflection (naschst = nasch- + -st), separable prefix (aufstehst), or plural/case inflection (Häuser). False only for simple indivisible root/loan words.',
      },
      formationType: {
        type: Type.STRING,
        description:
          'Exact category slug: one of "verb-conjugation", "compound", "derived", "separable-verb", "inflection", or "base-word".',
      },
      formationLabel: {
        type: Type.STRING,
        description:
          'Clear learner-facing badge label, e.g. "Verb Conjugation (du · Present)", "Compound Noun", "Prefix + Root + Suffix", "Separable Verb", "Plural / Adjective Inflection", or "Loanword / Base Root".',
      },
      baseForm: {
        type: Type.OBJECT,
        description:
          'The canonical base dictionary lemma (e.g. infinitive "naschen" for "Naschst", singular "Haus" for "Häuser", base adjective "biologisch" for "biologisches", or the word itself if already in base form).',
        properties: {
          german: {
            type: Type.STRING,
            description: 'Base German dictionary word WITHOUT der/die/das article (e.g. "naschen", "Haus", "Wasserflasche").',
          },
          article: {
            type: Type.STRING,
            description: 'der, die, das for nouns, or empty string for verbs/adjectives.',
          },
          partOfSpeech: {
            type: Type.STRING,
            description: 'Short grammatical category of the base word, e.g. "Regular Verb (Infinitive)", "Feminine Noun", "Adjective".',
          },
          meaning: {
            type: Type.STRING,
            description: 'Clear English meaning of the base dictionary word (e.g. "to snack on sweets, to nibble").',
          },
          hindiMeaning: {
            type: Type.STRING,
            description: 'Natural Hindi meaning in Devanagari script (e.g. "मीठा चखना / चुपके से खाना").',
          },
          devanagari: {
            type: Type.STRING,
            description: 'Accurate Devanagari pronunciation of the base German word (e.g. "ना-शन").',
          },
        },
        required: ['german', 'article', 'partOfSpeech', 'meaning', 'hindiMeaning', 'devanagari'],
      },
      formulaText: {
        type: Type.STRING,
        description:
          'Concise visual formation equation, e.g. "naschen (infinitive) → nasch- (verb stem) + -st (du present ending) = naschst" or "Wasser (water) + Flasche (bottle, feminine) = die Wasserflasche".',
      },
      explanation: {
        type: Type.STRING,
        description:
          '2 crisp sentences explaining clearly how this exact word form is built, its grammatical function (person/tense/case/gender), and any sound or spelling shift.',
      },
      grammarRule: {
        type: Type.STRING,
        description:
          '1 reusable German grammar or spelling rule for a Hindi learner so they can form similar words themselves (e.g. "Regular German verb rule for du: drop -en from the infinitive and add -st → machen → machst, spielen → spielst, naschen → naschst.").',
      },
      parts: {
        type: Type.ARRAY,
        description:
          'Ordered morpheme/word building blocks (2 to 5 items for conjugated verbs, compounds, derived, or inflected words — e.g. stem "nasch-" + ending "-st" for "Naschst"; or 1 root item for indivisible base words).',
        items: {
          type: Type.OBJECT,
          properties: {
            german: {
              type: Type.STRING,
              description:
                'Exact morpheme or building-block word WITHOUT der/die/das article (e.g. "nasch-", "-st", "Wasser", "Flasche", "ent-", "Schuld", "-igung").',
            },
            lookupWord: {
              type: Type.STRING,
              description:
                'Full canonical German dictionary word to speak/open if this part is a stem or standalone word (e.g. "naschen" for stem "nasch-", "schlafen" for "Schlaf-", "Wasser" for "Wasser"); empty string for pure inflection endings/prefixes/linking letters like "-st", "-s-", "ent-".',
            },
            article: {
              type: Type.STRING,
              description: 'Gender article for standalone nouns: der, die, das, or empty string for stems/verbs/adjectives/affixes.',
            },
            genderLabel: {
              type: Type.STRING,
              description: 'For nouns: masculine, feminine, or neuter. Empty string otherwise.',
            },
            meaning: {
              type: Type.STRING,
              description:
                'Concise English meaning or grammatical function (e.g. "verb stem from naschen: snack / nibble" or "2nd person singular (du) present tense ending").',
            },
            hindiMeaning: {
              type: Type.STRING,
              description: 'Natural Hindi meaning or explanation in Devanagari script (e.g. "मीठा खाना / चखना" or "तुम (du) के लिए वर्तमान प्रत्यय").',
            },
            devanagari: {
              type: Type.STRING,
              description: 'Accurate Devanagari pronunciation of this part (e.g. "नाश" or "स्ट").',
            },
            role: {
              type: Type.STRING,
              description:
                'Short grammatical role: "verb stem", "verb ending", "noun", "verb", "adjective", "prefix", "suffix", "plural ending", "case ending", or "linking letter".',
            },
            speakable: {
              type: Type.BOOLEAN,
              description:
                'True if lookupWord or german is a standalone German word/infinitive that TTS can pronounce clearly; false for pure endings/prefixes/linking letters like "-st", "-en", "ent-", "-s-".',
            },
          },
          required: [
            'german',
            'lookupWord',
            'article',
            'genderLabel',
            'meaning',
            'hindiMeaning',
            'devanagari',
            'role',
            'speakable',
          ],
        },
      },
      steps: {
        type: Type.ARRAY,
        description:
          '2 to 4 clear, numbered step-by-step instructions showing exactly how the final German word is formed from its base/root.',
        items: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: 'Short 3-6 word step title (e.g. "Start with the infinitive", "Drop -en to get the stem", "Add -st for du (present)").',
            },
            detail: {
              type: Type.STRING,
              description: 'Clear 1-sentence explanation of what happens in this step.',
            },
            result: {
              type: Type.STRING,
              description: 'The intermediate or final German form produced after this step (e.g. "naschen", "nasch-", "du naschst").',
            },
          },
          required: ['title', 'detail', 'result'],
        },
      },
      relatedForms: {
        type: Type.ARRAY,
        description:
          '4 to 7 helpful related forms so the learner sees the full pattern: for verbs include Perfekt, Präteritum, Imperativ, and related noun/word-family forms (since present-tense pronouns go in presentConjugation); for nouns include plural + 2-3 related compounds/word-family words; for adjectives include comparative/superlative/declined examples.',
        items: {
          type: Type.OBJECT,
          properties: {
            label: {
              type: Type.STRING,
              description: 'Short label, e.g. "Perfekt", "Präteritum", "Imperativ", "Plural", "Verb form", or "Related compound".',
            },
            german: {
              type: Type.STRING,
              description: 'German form (e.g. "hat genascht", "naschte", "die Nascherei", "die Wasserflaschen").',
            },
            devanagari: {
              type: Type.STRING,
              description: 'Devanagari pronunciation of this German form (e.g. "हाट गे-नाश्ट").',
            },
            meaning: {
              type: Type.STRING,
              description: 'Short English meaning (e.g. "has snacked / nibbled").',
            },
            isCurrent: {
              type: Type.BOOLEAN,
              description: 'True ONLY for the item matching the exact word the user searched.',
            },
          },
          required: ['label', 'german', 'devanagari', 'meaning', 'isCurrent'],
        },
      },
      presentConjugation: {
        type: Type.OBJECT,
        description:
          'When the searched word is ANY German verb (infinitive, conjugated form, modal, auxiliary, reflexive, or separable verb), set isVerb=true and return the complete Present Tense (Präsens) conjugation table for ALL 6 German pronoun slots in exact order: ich, du, er / sie / es, wir, ihr, sie / Sie. For non-verbs (nouns, adjectives, adverbs, interjections, numbers), set isVerb=false, infinitive="", verbTypeLabel="", stemNote="", rows=[].',
        properties: {
          isVerb: {
            type: Type.BOOLEAN,
            description: 'True ONLY if the searched word is a German verb or conjugated verb form; false for nouns/adjectives/other parts of speech.',
          },
          infinitive: {
            type: Type.STRING,
            description: 'Lowercase German infinitive verb (e.g. "naschen", "sprechen", "aufstehen", "sein"), or empty string if isVerb=false.',
          },
          verbTypeLabel: {
            type: Type.STRING,
            description: 'Short verb pattern badge (e.g. "Regular Verb", "Stem-Changing Verb (e → i)", "Modal Verb", "Irregular Verb", "Separable Verb (auf | stehen)"), or empty string if isVerb=false.',
          },
          stemNote: {
            type: Type.STRING,
            description: '1 short sentence noting the stem, vowel shift, or separable prefix rule in present tense, or empty string if isVerb=false.',
          },
          rows: {
            type: Type.ARRAY,
            description: 'Exactly 6 rows when isVerb=true in exact order: ich, du, er / sie / es, wir, ihr, sie / Sie. Empty array when isVerb=false.',
            items: {
              type: Type.OBJECT,
              properties: {
                pronoun: {
                  type: Type.STRING,
                  description: 'Must be one of: "ich", "du", "er / sie / es", "wir", "ihr", "sie / Sie".',
                },
                conjugatedForm: {
                  type: Type.STRING,
                  description: 'Present tense conjugated verb form (for separable verbs show split form like "stehe … auf").',
                },
                spokenGerman: {
                  type: Type.STRING,
                  description: 'Clean speakable German phrase for TTS without slashes or ellipses (e.g. "ich nasche", "du naschst", "er nascht", "wir naschen", "ihr nascht", "Sie naschen", or "ich stehe auf").',
                },
                endingCue: {
                  type: Type.STRING,
                  description: 'Short ending or shift label (e.g. "-e", "-st", "e → i + -st", "-t", "-en", "irregular", "-e + auf").',
                },
                devanagari: {
                  type: Type.STRING,
                  description: 'Accurate Devanagari Hindi pronunciation of spokenGerman (e.g. "इश्य ना-शे", "डू नाश्स्ट").',
                },
                englishMeaning: {
                  type: Type.STRING,
                  description: 'Short English meaning for this pronoun (e.g. "I snack", "you snack", "he/she/it snacks").',
                },
                hindiMeaning: {
                  type: Type.STRING,
                  description: 'Natural everyday Hindi meaning in Devanagari for this pronoun (e.g. "मैं चखता हूँ", "तुम चखते हो", "वह चखता है").',
                },
                isCurrent: {
                  type: Type.BOOLEAN,
                  description: 'True ONLY if this conjugated form matches the exact conjugated word the user searched (false when the user searched the base infinitive).',
                },
                isIrregular: {
                  type: Type.BOOLEAN,
                  description: 'True if this specific row has an irregular stem vowel change or irregular form (e.g. du sprichst, ich bin, ich kann).',
                },
              },
              required: [
                'pronoun',
                'conjugatedForm',
                'spokenGerman',
                'endingCue',
                'devanagari',
                'englishMeaning',
                'hindiMeaning',
                'isCurrent',
                'isIrregular',
              ],
            },
          },
        },
        required: ['isVerb', 'infinitive', 'verbTypeLabel', 'stemNote', 'rows'],
      },
    },
    required: [
      'isCompoundOrDerived',
      'formationType',
      'formationLabel',
      'baseForm',
      'formulaText',
      'explanation',
      'grammarRule',
      'parts',
      'steps',
      'relatedForms',
      'presentConjugation',
    ],
  };

  const wordFormationCache = new Map<string, Record<string, unknown>>();
  const MAX_FORMATION_CACHE = 400;

  app.post('/api/word-formation', async (req, res) => {
    const word = typeof req.body?.word === 'string' ? req.body.word.trim().slice(0, 100) : '';
    const article = typeof req.body?.article === 'string' ? req.body.article.trim().slice(0, 10) : '';
    const partOfSpeech =
      typeof req.body?.partOfSpeech === 'string' ? req.body.partOfSpeech.trim().slice(0, 60) : '';
    const englishMeaning =
      typeof req.body?.englishMeaning === 'string' ? req.body.englishMeaning.trim().slice(0, 160) : '';

    if (!word) {
      res.status(400).json({ error: 'Please provide a German word to explain.' });
      return;
    }

    const cacheKey = `v3::${article.toLowerCase()}::${word.toLowerCase()}`;
    const cached = wordFormationCache.get(cacheKey);
    if (cached) {
      res.json({ formation: cached, cached: true });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Word formation breakdown requires a configured Gemini API key.',
      });
      return;
    }

    const prompt = [
      `Give a detailed, learner-friendly morphological breakdown of how the German word "${article ? `${article} ` : ''}${word}"${partOfSpeech ? ` [${partOfSpeech}]` : ''}${englishMeaning && !englishMeaning.toLowerCase().includes('looked up via phonetic') ? ` (${englishMeaning})` : ''} is formed, written for a native Hindi speaker learning German.`,
      '',
      'Follow these exact patterns depending on what kind of German word it is:',
      '1) VERB (INFINITIVE OR CONJUGATED, e.g. "naschen", "Naschst", "spielst", "sprechen", "sprichst", "sein", "gehen", "arbeiten", "aufstehen"):',
      '   - ALWAYS populate presentConjugation with isVerb=true and ALL 6 German present-tense pronoun rows in exact order: "ich", "du", "er / sie / es", "wir", "ihr", "sie / Sie".',
      '   - Include natural spokenGerman (e.g. "er spricht", "Sie sprechen", "ich stehe auf"), accurate Devanagari pronunciation, English meaning, and natural Devanagari Hindi meaning for every pronoun row.',
      '   - For conjugated forms like "Naschst" or "sprichst": formationType: "verb-conjugation", isCompoundOrDerived: true, mark the matching pronoun row with isCurrent=true, and set baseForm to the infinitive.',
      '   - For base infinitives like "gehen" or "naschen": set isCurrent=false on all rows and show the stem + "-en" breakdown.',
      '   - In relatedForms for verbs, provide extra non-present forms like Perfekt, Präteritum, Imperativ, and related nouns/compounds.',
      '2) COMPOUND WORD (e.g. "Wasserflasche", "Schlafzimmer", "Krankenhaus"):',
      '   - presentConjugation.isVerb = false (rows = []).',
      '   - formationType: "compound", isCompoundOrDerived: true.',
      '   - parts: each building-block word with canonical lookupWord, gender article/label, Hindi meaning, Devanagari sound, plus any linking letter (-s-/-n-) if present.',
      '   - steps: show each component, any linking letter, and why the LAST noun determines the gender article (die Wasserflasche).',
      '   - relatedForms: Plural + 3-4 related compounds sharing the same components.',
      '3) PREFIX / SUFFIX DERIVATION (e.g. "Entschuldigung", "Freundlichkeit", "Brötchen"):',
      '   - presentConjugation.isVerb = false (unless it is a derived verb).',
      '   - formationType: "derived", isCompoundOrDerived: true.',
      '   - parts: prefix + root + suffix clearly separated (e.g. "ent-" + "Schuld" + "-igung", or "Brot" + "-chen" with umlaut shift o → ö).',
      '   - steps: show prefix meaning, root word, suffix rule (e.g. -ung nouns are ALWAYS feminine "die", -chen nouns are ALWAYS neuter "das").',
      '   - relatedForms: word family (verb, noun, adjective, plural).',
      '4) SEPARABLE VERB (e.g. "aufstehen", "stehst auf", "einkaufen"):',
      '   - ALWAYS populate presentConjugation with isVerb=true and split forms like "stehe … auf" (spokenGerman: "ich stehe auf").',
      '   - formationType: "separable-verb", isCompoundOrDerived: true.',
      '   - Show separable prefix + base verb, how it splits in present tense sentences, and Perfekt/related forms.',
      '5) PLURAL / CASE / ADJECTIVE INFLECTION (e.g. "Häuser", "biologisches", "Kindern"):',
      '   - presentConjugation.isVerb = false (rows = []).',
      '   - formationType: "inflection", isCompoundOrDerived: true.',
      '   - Show baseForm (Haus / biologisch / Kind), stem + umlaut/ending change, step-by-step rule, and related declension/plural forms.',
      '6) BASE ROOT / LOANWORD (e.g. "Friseur", "Apfel", "Haus"):',
      '   - presentConjugation.isVerb = false (rows = []).',
      '   - formationType: "base-word", isCompoundOrDerived: false.',
      '   - Explain its root/etymology (e.g. French loanword friser + -eur), step-by-step origin/gender clue, and 4-5 common word-family / plural / compound forms.',
      '',
      'CRITICAL RULES:',
      '- Never put der/die/das inside any `german` field of `parts` or `baseForm` (put der/die/das in the separate `article` field).',
      '- Always provide accurate Devanagari pronunciations and natural Hindi meanings.',
      '- Keep every step crisp, accurate, and genuinely educational — never give generic filler.',
    ].join('\n');

    const attempts: { model: string; thinking?: boolean; waitBeforeMs: number }[] = [
      { model: 'gemini-4-hydrogen', thinking: true, waitBeforeMs: 0 },
      { model: 'gemini-3.1-flash-lite', thinking: false, waitBeforeMs: 250 },
    ];

    let lastErr: unknown;
    for (const attempt of attempts) {
      if (attempt.waitBeforeMs > 0) await delay(attempt.waitBeforeMs);
      try {
        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: prompt,
          config: {
            ...(attempt.thinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
            systemInstruction:
              'You are an expert German morphology, verb conjugation, and etymology teacher for Hindi speakers. Explain precisely how every searched German word is formed — whether it is a conjugated verb, compound noun, prefixed/suffixed derivation, separable verb, inflected form, or loanword — with clear morpheme parts, step-by-step formation, grammar rules, Hindi explanations, and related forms.',
            responseMimeType: 'application/json',
            responseSchema: WORD_FORMATION_SCHEMA,
          },
        });
        const rawText = (response.text ?? '').trim();
        if (rawText) {
          const parsed = JSON.parse(rawText) as Record<string, unknown>;
          if (wordFormationCache.size >= MAX_FORMATION_CACHE) {
            const oldest = wordFormationCache.keys().next().value;
            if (oldest) wordFormationCache.delete(oldest);
          }
          wordFormationCache.set(cacheKey, parsed);
          res.json({ formation: parsed, cached: false });
          return;
        }
      } catch (err) {
        lastErr = err;
      }
    }

    console.error(
      '[api/word-formation] Error:',
      lastErr instanceof Error ? lastErr.message : String(lastErr),
    );
    res.status(502).json({ error: 'Could not explain word formation right now.' });
  });

  // =========================================================================
  // 2. ENGLISH -> GERMAN DICTIONARY (GET /api/en-to-de/suggest & POST /api/en-to-de)
  // =========================================================================
  const EN_TO_DE_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      hindiGloss: {
        type: Type.STRING,
        description: 'Natural everyday Hindi meaning of the queried English word in Devanagari script.',
      },
      matches: {
        type: Type.ARRAY,
        description: '3 to 6 most useful, natural German translations ranked from most common everyday usage first.',
        items: {
          type: Type.OBJECT,
          properties: {
            germanWord: {
              type: Type.STRING,
              description: 'Exact canonical German word WITHOUT der/die/das article.',
            },
            article: {
              type: Type.STRING,
              description: 'German noun gender article: der, die, das, or empty string if verb/adjective/phrase.',
            },
            partOfSpeech: {
              type: Type.STRING,
              description: 'e.g. Masculine noun, Feminine noun, Neuter noun, Verb, Adjective, Everyday phrase.',
            },
            cefr: {
              type: Type.STRING,
              description: 'CEFR level: A1, A2, B1, B2, or C1.',
            },
            devanagari: {
              type: Type.STRING,
              description: 'Accurate German pronunciation written in Hindi Devanagari with hyphens and nuqta dots (ज़, ख़, ग़, फ़).',
            },
            ipa: {
              type: Type.STRING,
              description: 'Standard German IPA transcription enclosed in slashes.',
            },
            nuance: {
              type: Type.STRING,
              description: 'Short, practical explanation of when to use this German word (and if it is a compound, hint its parts).',
            },
            hindiMeaning: {
              type: Type.STRING,
              description: 'Natural Hindi equivalent in Devanagari script.',
            },
            exampleGerman: {
              type: Type.STRING,
              description: 'Short natural A1/A2 German sentence using this word.',
            },
            exampleEnglish: {
              type: Type.STRING,
              description: 'Natural English translation of exampleGerman.',
            },
          },
          required: [
            'germanWord',
            'article',
            'partOfSpeech',
            'cefr',
            'devanagari',
            'ipa',
            'nuance',
            'hindiMeaning',
            'exampleGerman',
            'exampleEnglish',
          ],
        },
      },
    },
    required: ['hindiGloss', 'matches'],
  };

  const enToDeCache = new Map<string, Record<string, unknown>>();
  const MAX_EN_TO_DE_CACHE = 300;

  app.get('/api/en-to-de/suggest', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 8));
    await germanLexicon.ensureLoaded();
    const suggestions = germanLexicon.suggestEnglish(q, limit);
    res.json({ suggestions });
  });

  app.get('/api/basics/alphabet-words', async (req, res) => {
    const letter = typeof req.query.letter === 'string' ? req.query.letter.trim().slice(0, 2) : '';
    const offset = Math.max(0, Number(req.query.offset) || 0);
    const limit = Math.min(10, Math.max(1, Number(req.query.limit) || 5));
    const excludeRaw = typeof req.query.exclude === 'string' ? req.query.exclude : '';
    const excludeSet = new Set(
      excludeRaw
        .split(',')
        .map((w) => w.trim().toLowerCase())
        .filter(Boolean),
    );

    if (!letter) {
      res.status(400).json({ error: 'Missing alphabet letter parameter.' });
      return;
    }

    await germanLexicon.ensureLoaded();
    const data = germanLexicon.getWordsByLetter(letter, offset, limit, excludeSet);
    res.json(data);
  });

  app.post('/api/en-to-de', async (req, res) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!query || query.length < 2) {
      res.status(400).json({ error: 'Please enter an English word or short phrase (at least 2 letters).' });
      return;
    }
    if (query.length > 80) {
      res.status(400).json({ error: 'Keep the English word search under 80 characters.' });
      return;
    }

    const cacheKey = query.toLowerCase();
    const cached = enToDeCache.get(cacheKey);
    if (cached) {
      res.json({ result: cached, source: 'ai', cached: true });
      return;
    }

    await germanLexicon.ensureLoaded();
    const localRows = germanLexicon.searchEnglishToGerman(query, 10);

    const ai = createGeminiClient();
    if (!ai) {
      if (localRows.length > 0) {
        const { transliterateGermanToDevanagari } = await import('./src/utils/germanPhonetics');
        const fallbackMatches = localRows.slice(0, 6).map((row) => ({
          germanWord: row.word,
          article: row.article,
          partOfSpeech: row.pos || (row.article ? 'Noun' : 'German word'),
          cefr: 'A1',
          devanagari: transliterateGermanToDevanagari(row.word),
          ipa: row.ipa,
          nuance: row.english,
          hindiMeaning: '',
          exampleGerman: '',
          exampleEnglish: '',
        }));
        res.json({
          result: { englishQuery: query, hindiGloss: '', matches: fallbackMatches },
          source: 'dictionary',
          cached: false,
        });
        return;
      }
      res.status(503).json({
        error: 'English-to-German lookup is unavailable right now because the Gemini API key is not configured.',
      });
      return;
    }

    const corpusHintText =
      localRows.length > 0
        ? `Entries found in our local German-English corpus (use the most natural everyday ones and add better everyday A1/A2 words if needed): ${localRows
            .slice(0, 8)
            .map((r) => `${r.article ? `${r.article} ` : ''}${r.word} (${r.english})`)
            .join('; ')}.`
        : '';

    const prompt = [
      `Translate the English word or phrase "${query}" into the 3 to 6 most natural, commonly used German words for a native Hindi speaker learning German.`,
      corpusHintText,
      'Put the #1 most common everyday German word first (e.g. for "water bottle" -> die Wasserflasche; for "bedroom" -> das Schlafzimmer; for "hospital" -> das Krankenhaus).',
      'Always keep germanWord clean WITHOUT der/die/das (put der/die/das in the article field so audio playback speaks pure German without the article).',
      'Include crisp Devanagari pronunciation, IPA, practical usage nuance, natural Hindi meaning, and a short A1/A2 German example sentence with English translation.',
    ]
      .filter(Boolean)
      .join('\n');

    const attempts: { model: string; waitBeforeMs: number }[] = [
      { model: 'gemini-3.1-flash-lite', waitBeforeMs: 0 },
      { model: 'gemini-4-hydrogen', waitBeforeMs: 250 },
    ];

    let lastErr: unknown;
    for (const attempt of attempts) {
      if (attempt.waitBeforeMs > 0) await delay(attempt.waitBeforeMs);
      try {
        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: prompt,
          config: {
            systemInstruction:
              'You are a precise English–German–Hindi dictionary editor helping native Hindi speakers learn authentic everyday German words with accurate gender articles and Devanagari pronunciation.',
            responseMimeType: 'application/json',
            responseSchema: EN_TO_DE_SCHEMA,
          },
        });
        const rawText = (response.text ?? '').trim();
        if (rawText) {
          const parsed = JSON.parse(rawText) as Record<string, unknown>;
          if (enToDeCache.size >= MAX_EN_TO_DE_CACHE) {
            const oldest = enToDeCache.keys().next().value;
            if (oldest) enToDeCache.delete(oldest);
          }
          enToDeCache.set(cacheKey, parsed);
          res.json({ result: parsed, source: 'ai', cached: false });
          return;
        }
      } catch (err) {
        lastErr = err;
      }
    }

    console.error('[api/en-to-de] Error:', lastErr instanceof Error ? lastErr.message : String(lastErr));
    res.status(502).json({ error: 'Could not look up German translations right now. Please retry.' });
  });

  app.post('/api/pronounce', async (req, res) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!rawQuery) {
      res.status(400).json({ error: 'Please enter a German word or phrase to break down.' });
      return;
    }
    if (rawQuery.length > 80) {
      res.status(400).json({ error: 'Please enter a single German word or short phrase (under 80 characters).' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Live pronunciation lookup is unavailable right now because the Gemini API key is not configured.',
      });
      return;
    }

    try {
      const rawText = await generatePronunciationWithFailover(ai, rawQuery);
      const parsed = JSON.parse(rawText);
      res.json({ entry: parsed });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to generate pronunciation breakdown right now.';
      console.error('[api/pronounce] Error:', message);
      res.status(502).json({
        error: 'Could not reach the pronunciation service right now. You can retry or browse the built-in lexicon.',
      });
    }
  });

  app.post('/api/tts', async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const slow = Boolean(req.body?.slow);
    const ipa = typeof req.body?.ipa === 'string' ? req.body.ipa.trim().slice(0, 80) : undefined;

    if (!text) {
      res.status(400).json({ error: 'Missing text to pronounce.' });
      return;
    }
    if (text.length > 220) {
      res.status(400).json({ error: 'Text is too long for audio playback.' });
      return;
    }

    const cacheKey = `de-v2::${slow ? 'slow' : 'normal'}::${text.toLowerCase()}::${ipa ?? ''}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    if (Date.now() < ttsGlobalRateLimitUntil) {
      res.status(429).json({
        error: 'Audio service is temporarily busy (rate limit). Please try again in a moment.',
        errorCode: 'RATE_LIMITED',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Audio service is unavailable because the API key is not configured.' });
      return;
    }

    try {
      const base64Audio = await generateTtsWithRetry(ai, text, slow, ipa);
      if (!base64Audio) {
        res.status(502).json({ error: 'Audio could not be generated for this word.' });
        return;
      }

      if (ttsCache.size >= MAX_TTS_CACHE) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : 'TTS generation failed.';
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : undefined;
      console.error('[api/tts] Error:', status ?? '', rawMsg);

      let userError = 'Unable to synthesize native German audio right now.';
      let errorCode = 'TTS_UPSTREAM_ERROR';
      let httpStatus = 502;
      if (rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED') || status === 403) {
        userError = 'Native German TTS requires a valid Gemini API key in Settings > Secrets.';
        errorCode = 'API_KEY_OR_PERMISSION';
      } else if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
        userError = 'Audio service is temporarily busy (rate limit). Please try again in a moment.';
        errorCode = 'RATE_LIMITED';
        httpStatus = 429;
        ttsGlobalRateLimitUntil = Date.now() + 20_000;
      } else if (status === 404 || rawMsg.includes('NOT_FOUND')) {
        userError = 'The configured German audio model was not found.';
        errorCode = 'MODEL_NOT_FOUND';
      } else if (status === 400 || rawMsg.includes('INVALID_ARGUMENT')) {
        userError = 'Audio request parameters were rejected by the speech service.';
        errorCode = 'INVALID_ARGUMENT';
      }

      res.status(httpStatus).json({
        error: userError,
        errorCode,
      });
    }
  });

  const A1_WRITING_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      totalScore: { type: Type.INTEGER, description: 'Total score out of 25 (sum of taskCompletion + grammarAndVocab + structure).' },
      maxScore: { type: Type.INTEGER, description: 'Always 25.' },
      passed: { type: Type.BOOLEAN, description: 'True if totalScore >= 15 (Goethe A1 60% pass mark).' },
      taskCompletion: { type: Type.INTEGER, description: 'Score 0 to 10 for addressing all 3 required prompt bullet points.' },
      grammarAndVocab: { type: Type.INTEGER, description: 'Score 0 to 10 for A1-level German grammar, V2 word order, articles, and spelling.' },
      structure: { type: Type.INTEGER, description: 'Score 0 to 5 for appropriate German salutation (Anrede) and sign-off (Grußformel).' },
      correctedGerman: { type: Type.STRING, description: 'Polished, natural Goethe A1 German version of the learner email.' },
      feedbackEnglish: { type: Type.STRING, description: 'Encouraging, concise 2-sentence examiner feedback in English.' },
      feedbackHindi: { type: Type.STRING, description: 'Encouraging, concise 2-sentence examiner feedback in natural Hindi (Devanagari).' },
      strengths: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: '1 to 3 specific things the learner did well.',
      },
      improvements: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: '1 to 3 concrete tips to score higher on Goethe-Zertifikat A1 Schreiben.',
      },
    },
    required: [
      'totalScore',
      'maxScore',
      'passed',
      'taskCompletion',
      'grammarAndVocab',
      'structure',
      'correctedGerman',
      'feedbackEnglish',
      'feedbackHindi',
      'strengths',
      'improvements',
    ],
  };

  app.post('/api/a1/grade-writing', async (req, res) => {
    const promptTitle = typeof req.body?.promptTitle === 'string' ? req.body.promptTitle.trim().slice(0, 140) : '';
    const rawBullets = Array.isArray(req.body?.bulletPoints) ? req.body.bulletPoints : [];
    const bulletPoints: string[] = rawBullets
      .filter((b: unknown): b is string => typeof b === 'string' && b.trim().length > 0)
      .slice(0, 5)
      .map((b: string) => b.trim().slice(0, 160));
    const learnerText = typeof req.body?.learnerText === 'string' ? req.body.learnerText.trim() : '';

    if (learnerText.length < 10) {
      res.status(400).json({ error: 'Please write at least a short German message (10+ characters) before evaluating.' });
      return;
    }
    if (learnerText.length > 1500) {
      res.status(400).json({ error: 'Please keep your A1 practice email under 1500 characters.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI Writing Coach is unavailable right now because the Gemini API key is not configured.',
      });
      return;
    }

    const gradingAttempts: { model: string; useThinking: boolean; waitBeforeMs: number }[] = [
      { model: 'gemini-4-hydrogen', useThinking: true, waitBeforeMs: 0 },
      { model: 'gemini-3.1-flash-lite', useThinking: false, waitBeforeMs: 250 },
    ];

    const promptContent = [
      `Evaluate this Goethe-Zertifikat A1 (Start Deutsch 1) Schreiben Teil 2 email written by a native Hindi speaker.`,
      promptTitle ? `Task: ${promptTitle}` : '',
      bulletPoints.length > 0 ? `Required bullet points:\n${bulletPoints.map((b, i) => `${i + 1}. ${b}`).join('\n')}` : '',
      `Learner's German submission:\n"""\n${learnerText}\n"""`,
      `Grade strictly on the 25-point Goethe A1 scale (10 pts task completion, 10 pts A1 grammar & vocabulary, 5 pts greeting/closing structure). Pass mark is 15/25 (60%).`,
    ]
      .filter(Boolean)
      .join('\n\n');

    let lastErr: unknown;
    for (const attempt of gradingAttempts) {
      if (attempt.waitBeforeMs > 0) await delay(attempt.waitBeforeMs);
      try {
        const config = attempt.useThinking
          ? {
              systemInstruction:
                'You are a certified Goethe-Zertifikat A1 examiner coaching native Hindi speakers. Be accurate, fair to CEFR A1 expectations, and encouraging in both English and Devanagari Hindi.',
              responseMimeType: 'application/json',
              responseSchema: A1_WRITING_SCHEMA,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            }
          : {
              systemInstruction:
                'You are a certified Goethe-Zertifikat A1 examiner coaching native Hindi speakers. Be accurate, fair to CEFR A1 expectations, and encouraging in both English and Devanagari Hindi.',
              responseMimeType: 'application/json',
              responseSchema: A1_WRITING_SCHEMA,
            };

        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: promptContent,
          config,
        });
        const rawText = (response.text ?? '').trim();
        if (rawText) {
          const parsed = JSON.parse(rawText);
          const taskCompletion = Math.min(10, Math.max(0, Math.round(Number(parsed.taskCompletion) || 0)));
          const grammarAndVocab = Math.min(10, Math.max(0, Math.round(Number(parsed.grammarAndVocab) || 0)));
          const structure = Math.min(5, Math.max(0, Math.round(Number(parsed.structure) || 0)));
          const totalScore = Math.min(25, Math.max(0, taskCompletion + grammarAndVocab + structure));

          res.json({
            evaluation: {
              totalScore,
              maxScore: 25,
              passed: totalScore >= 15,
              taskCompletion,
              grammarAndVocab,
              structure,
              correctedGerman: String(parsed.correctedGerman || ''),
              feedbackEnglish: String(parsed.feedbackEnglish || ''),
              feedbackHindi: String(parsed.feedbackHindi || ''),
              strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 4).map(String) : [],
              improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 4).map(String) : [],
            },
          });
          return;
        }
      } catch (err) {
        lastErr = err;
      }
    }

    console.error('[api/a1/grade-writing] Error:', lastErr instanceof Error ? lastErr.message : String(lastErr));
    res.status(502).json({
      error: 'Could not reach the AI Writing Coach right now. Compare your draft with the model answer below or retry in a moment.',
    });
  });

  const REGENERATE_EXERCISES_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      exercises: {
        type: Type.ARRAY,
        description: 'Exactly 4 brand-new German A1 exercises (2 mcq and 2 fill) tailored to this lesson.',
        items: {
          type: Type.OBJECT,
          properties: {
            type: {
              type: Type.STRING,
              description: 'Strictly either "mcq" or "fill".',
            },
            prompt: {
              type: Type.STRING,
              description: 'Clear question prompt in English with German blanks or examples.',
            },
            hint: {
              type: Type.STRING,
              description: 'Optional brief hint (especially helpful for fill-in-the-blank). Empty string if not needed.',
            },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'For type "mcq", exactly 4 distinct answer choices including the exact correctAnswer. For type "fill", empty array.',
            },
            correctAnswer: {
              type: Type.STRING,
              description: 'The exact correct answer string (must match one of options verbatim when type is "mcq").',
            },
            acceptedAnswers: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'For type "fill", optional alternative acceptable German answers (e.g. with or without article). Empty array if none.',
            },
            explanation: {
              type: Type.STRING,
              description: 'Concise 1-2 sentence explanation of why the answer is right, optionally including a quick Hindi tip.',
            },
          },
          required: ['type', 'prompt', 'correctAnswer', 'explanation'],
        },
      },
    },
    required: ['exercises'],
  };

  app.post('/api/youtube-a1/regenerate-exercises', async (req, res) => {
    const body = (req.body ?? {}) as {
      lessonId?: unknown;
      lessonNumber?: unknown;
      shortTitle?: unknown;
      germanTopic?: unknown;
      summary?: unknown;
      keyFormula?: unknown;
      notes?: unknown;
      vocabulary?: unknown;
      previousPrompts?: unknown;
      difficulty?: unknown;
      setNumber?: unknown;
    };

    const lessonId = typeof body.lessonId === 'string' ? body.lessonId.trim().slice(0, 64) : 'yt-a1';
    const lessonNumber = Math.max(1, Math.min(100, Math.round(Number(body.lessonNumber) || 1)));
    const shortTitle = typeof body.shortTitle === 'string' ? body.shortTitle.trim().slice(0, 140) : '';
    const germanTopic = typeof body.germanTopic === 'string' ? body.germanTopic.trim().slice(0, 140) : '';
    const summary = typeof body.summary === 'string' ? body.summary.trim().slice(0, 320) : '';
    const keyFormula = typeof body.keyFormula === 'string' ? body.keyFormula.trim().slice(0, 260) : '';
    const difficulty = body.difficulty === 'challenge' ? 'challenge' : 'standard';
    const setNumber = Math.max(2, Math.min(999, Math.round(Number(body.setNumber) || 2)));

    if (!shortTitle || !germanTopic) {
      res.status(400).json({ error: 'Lesson topic is required to generate new exercises.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }

    const notesText = Array.isArray(body.notes)
      ? body.notes
          .slice(0, 5)
          .map((n) => {
            if (!n || typeof n !== 'object') return '';
            const rec = n as Record<string, unknown>;
            return `- ${String(rec.heading || '').slice(0, 100)}: ${String(rec.explanation || '').slice(0, 260)}`;
          })
          .filter(Boolean)
          .join('\n')
      : '';

    const vocabText = Array.isArray(body.vocabulary)
      ? body.vocabulary
          .slice(0, 10)
          .map((v) => {
            if (!v || typeof v !== 'object') return '';
            const rec = v as Record<string, unknown>;
            return `- ${String(rec.german || '').slice(0, 80)} = ${String(rec.english || '').slice(0, 80)} (${String(rec.hindi || '').slice(0, 80)})`;
          })
          .filter(Boolean)
          .join('\n')
      : '';

    const avoidPrompts = Array.isArray(body.previousPrompts)
      ? body.previousPrompts
          .filter((p): p is string => typeof p === 'string')
          .map((p) => p.trim().slice(0, 220))
          .filter(Boolean)
          .slice(0, 16)
      : [];

    const difficultyNote =
      difficulty === 'challenge'
        ? 'Difficulty: Challenge A1 — test trickier edge cases, real-life mini-sentences, gender/case traps, and verb position from this lesson (still strictly CEFR A1).'
        : 'Difficulty: Standard A1 — clear, beginner-friendly questions reinforcing the core rule, formula, and everyday phrases from this lesson.';

    const promptContent = [
      `Create 4 BRAND-NEW German A1 practice exercises for Learn German YouTube Lesson ${lessonNumber}: "${shortTitle}" (${germanTopic}).`,
      summary ? `Lesson Summary: ${summary}` : '',
      keyFormula ? `Key Formula: ${keyFormula}` : '',
      notesText ? `Lesson Grammar Notes:\n${notesText}` : '',
      vocabText ? `Lesson Vocabulary:\n${vocabText}` : '',
      difficultyNote,
      `Requirements:
- Return exactly 4 questions in this order: 2 multiple-choice ("mcq") followed by 2 fill-in-the-blank ("fill").
- Every MCQ must have 4 plausible, distinct options and correctAnswer MUST match one option verbatim.
- Every fill-in-the-blank must have a single clear German word or short 2-word answer, a helpful hint, and realistic acceptedAnswers if minor variants exist.
- Explanations must be 1–2 crisp sentences explaining the grammar/vocabulary rule clearly for Hindi-speaking beginners.`,
      avoidPrompts.length > 0
        ? `DO NOT repeat or closely paraphrase any of these already-used questions:\n${avoidPrompts.map((p, i) => `${i + 1}. ${p}`).join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const attempts: { model: string; useThinking: boolean; waitBeforeMs: number }[] = [
      { model: 'gemini-4-hydrogen', useThinking: true, waitBeforeMs: 0 },
      { model: 'gemini-3.1-flash-lite', useThinking: false, waitBeforeMs: 250 },
      { model: 'gemini-3.1-flash-lite', useThinking: false, waitBeforeMs: 1200 },
    ];

    const systemInstruction =
      'You are a Goethe-Zertifikat A1 German teacher creating fresh, accurate, non-repetitive exercises for Hindi-speaking beginners. Output strictly valid JSON matching the requested schema.';

    let lastErr: unknown;
    for (const attempt of attempts) {
      if (attempt.waitBeforeMs > 0) await delay(attempt.waitBeforeMs);
      try {
        const config = attempt.useThinking
          ? {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: REGENERATE_EXERCISES_SCHEMA,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            }
          : {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: REGENERATE_EXERCISES_SCHEMA,
            };

        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: promptContent,
          config,
        });

        const rawText = (response.text ?? '').trim();
        if (!rawText) continue;
        const parsed = JSON.parse(rawText) as { exercises?: unknown };
        const normalized = normalizeGeneratedExercises(parsed.exercises, lessonId, setNumber);

        if (normalized.length >= 3) {
          res.json({
            exercises: normalized,
            setNumber,
            difficulty,
          });
          return;
        }
      } catch (err) {
        lastErr = err;
        const errMsg = err instanceof Error ? err.message : String(err ?? '');
        if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('PERMISSION_DENIED')) {
          break;
        }
      }
    }

    const msg = lastErr instanceof Error ? lastErr.message : String(lastErr ?? '');
    console.error('[api/youtube-a1/regenerate-exercises] Error:', msg);

    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'Exercise generator is temporarily rate-limited. Please wait a moment and try again.',
      });
      return;
    }

    res.status(502).json({
      error: 'Could not generate a fresh exercise set right now. Please try again in a moment.',
    });
  });

  registerYoutubeCinemaRoutes(app, createGeminiClient);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application bundle not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LautBhasha server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
