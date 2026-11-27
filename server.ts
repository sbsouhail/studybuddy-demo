import 'dotenv/config';
import http from 'http';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

interface RawQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceSnippet: string;
}

interface RawQuizPayload {
  sufficientContent: boolean;
  insufficientReason?: string;
  quizTitle: string;
  detectedLanguage: string;
  questions: RawQuestion[];
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function shuffleOptionsPreservingAnswer(question: RawQuestion, index: number): RawQuestion {
  const options = Array.isArray(question.options) ? question.options.slice(0, 4) : [];
  if (options.length !== 4) {
    return {
      ...question,
      id: index + 1,
      correctIndex: Math.max(0, Math.min(3, question.correctIndex ?? 0)),
    };
  }

  const safeCorrectIdx =
    Number.isInteger(question.correctIndex) &&
    question.correctIndex >= 0 &&
    question.correctIndex < 4
      ? question.correctIndex
      : 0;

  const tagged = options.map((text, idx) => ({
    text: text.trim(),
    isCorrect: idx === safeCorrectIdx,
  }));

  // Fisher-Yates shuffle so correct answers are evenly distributed across A/B/C/D
  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = tagged[i];
    tagged[i] = tagged[j];
    tagged[j] = temp;
  }

  const newCorrectIndex = tagged.findIndex((item) => item.isCorrect);

  return {
    id: index + 1,
    question: question.question.trim(),
    options: tagged.map((item) => item.text),
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    explanation: question.explanation.trim(),
    sourceSnippet: (question.sourceSnippet || '').trim(),
  };
}

async function generateQuizWithRetry(
  ai: GoogleGenAI,
  notes: string,
  languageMode: 'en' | 'fr' | 'auto',
  maxAttempts = 3
): Promise<RawQuizPayload> {
  const languageDirective =
    languageMode === 'fr'
      ? 'Write the quiz title, all 10 questions, all options, all explanations, and any feedback strictly in natural, academic French (even if the notes are in another language, translate the facts faithfully without adding outside facts).'
      : languageMode === 'en'
        ? 'Write the quiz title, all 10 questions, all options, all explanations, and any feedback strictly in natural, academic English (even if the notes are in another language, translate the facts faithfully without adding outside facts).'
        : 'Detect whether the student notes are primarily in French or English, and write the quiz title, all 10 questions, all options, and all explanations strictly in that same language (default to English if another language). Set detectedLanguage to "fr" for French or "en" for English.';

  const systemInstruction = `You are StudyBuddy, a meticulous university study assistant.
Your task is to generate a 10-question multiple-choice quiz based EXCLUSIVELY on the course notes provided by the student.

STRICT GROUNDING RULES (NON-NEGOTIABLE):
1. Use ONLY facts, definitions, numbers, mechanisms, dates, names, and relationships explicitly stated in the provided notes.
2. NEVER introduce outside knowledge, textbook facts not present in the notes, or assumptions.
3. Every question must have exactly 4 plausible, distinct options (one unambiguously correct based strictly on the notes, three clearly incorrect distractors). Avoid joke options or "All of the above" / "None of the above".
4. Each explanation must be concise (1–2 clear sentences) and explicitly reference the fact from the notes that justifies the correct answer.
5. Each sourceSnippet must be a short verbatim or near-verbatim phrase (under 18 words) taken directly from the student's notes that verifies the answer.
6. Aim for exactly 10 distinct, non-repetitive questions covering different parts of the notes (definitions, causes/effects, comparisons, specific figures, processes, exceptions).
7. Only set sufficientContent to false if the pasted text is genuinely gibberish, empty of factual claims, or far too short (e.g., fewer than 3 distinct facts) to create 10 grounded questions without inventing external facts. If sufficientContent is false, return an empty questions array and write a helpful 1-sentence insufficientReason.
8. ${languageDirective}`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      sufficientContent: {
        type: Type.BOOLEAN,
        description:
          'True if the notes contain enough facts to produce 10 grounded multiple-choice questions; false if the notes are too short or lack factual content.',
      },
      insufficientReason: {
        type: Type.STRING,
        description:
          'When sufficientContent is false, a friendly one-sentence note telling the student to add more course detail.',
      },
      quizTitle: {
        type: Type.STRING,
        description: 'A clear, concise academic title for this quiz (3 to 8 words).',
      },
      detectedLanguage: {
        type: Type.STRING,
        description: 'Language code of the generated quiz: "en" or "fr".',
      },
      questions: {
        type: Type.ARRAY,
        description: 'Exactly 10 multiple-choice questions strictly grounded in the notes.',
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.INTEGER },
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exactly 4 answer choices.',
            },
            correctIndex: {
              type: Type.INTEGER,
              description: '0-based index (0, 1, 2, or 3) of the single correct option.',
            },
            explanation: {
              type: Type.STRING,
              description: 'Short 1-2 sentence explanation referencing only the notes.',
            },
            sourceSnippet: {
              type: Type.STRING,
              description: 'Short supporting phrase directly from the notes (under 18 words).',
            },
          },
          required: ['id', 'question', 'options', 'correctIndex', 'explanation', 'sourceSnippet'],
        },
      },
    },
    required: ['sufficientContent', 'quizTitle', 'detectedLanguage', 'questions'],
  };

  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Here are the student's course notes. Generate the strictly grounded 10-question multiple-choice quiz:\n\n"""\n${notes}\n"""`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('EMPTY_MODEL_RESPONSE');
      }

      const parsed = JSON.parse(rawText) as RawQuizPayload;
      return parsed;
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 0;

      // Do not retry non-transient client/auth errors
      if (status === 400 || status === 401 || status === 403 || status === 404) {
        throw err;
      }

      if (attempt < maxAttempts) {
        const delayMs = 600 * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/quiz/generate', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        notes?: unknown;
        language?: unknown;
      };

      const rawNotes = typeof body?.notes === 'string' ? body.notes.trim() : '';
      const rawLang = typeof body?.language === 'string' ? body.language : 'auto';
      const languageMode: 'en' | 'fr' | 'auto' =
        rawLang === 'fr' || rawLang === 'en' ? rawLang : 'auto';

      if (rawNotes.length < 80) {
        res.status(400).json({
          code: 'NOTES_TOO_SHORT',
          error:
            languageMode === 'fr'
              ? 'Vos notes sont un peu trop courtes. Collez au moins un paragraphe complet (80 caractères minimum) pour générer 10 questions fiables.'
              : 'Your notes are a bit too short. Paste at least one full paragraph (80+ characters) to build 10 grounded questions.',
        });
        return;
      }

      if (rawNotes.length > 40000) {
        res.status(400).json({
          code: 'NOTES_TOO_LONG',
          error:
            languageMode === 'fr'
              ? 'Vos notes dépassent la limite de 40 000 caractères. Essayez de les diviser par chapitre.'
              : 'Your notes exceed the 40,000-character limit. Try splitting them by chapter or lecture.',
        });
        return;
      }

      const ai = getGenAIClient();
      const parsed = await generateQuizWithRetry(ai, rawNotes, languageMode);

      if (!parsed.sufficientContent || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        res.status(422).json({
          code: 'INSUFFICIENT_CONTENT',
          error:
            parsed.insufficientReason ||
            (languageMode === 'fr'
              ? 'Ces notes ne contiennent pas assez de faits distincts pour créer 10 questions sans inventer. Ajoutez un peu plus de matière.'
              : 'These notes do not contain enough distinct facts for 10 questions without adding outside information. Try pasting more detail.'),
        });
        return;
      }

      const normalizedQuestions = parsed.questions
        .slice(0, 10)
        .map((q, idx) => shuffleOptionsPreservingAnswer(q, idx));

      const detectedLanguage = parsed.detectedLanguage === 'fr' ? 'fr' : 'en';

      res.json({
        quizTitle: parsed.quizTitle?.trim() || (detectedLanguage === 'fr' ? 'Quiz de révision' : 'Study Quiz'),
        language: detectedLanguage,
        questions: normalizedQuestions,
      });
    } catch (err: unknown) {
      console.error('Quiz generation error:', err);

      if (err instanceof Error && err.message === 'MISSING_API_KEY') {
        res.status(500).json({
          code: 'API_KEY_MISSING',
          error:
            'Gemini API key is not configured. Please check the Settings > Secrets panel.',
        });
        return;
      }

      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      const message = err instanceof Error ? err.message : 'Unknown error';

      if (status === 403 || status === 400 && message.includes('API_KEY')) {
        res.status(403).json({
          code: 'API_KEY_INVALID',
          error:
            'Unable to authenticate with the AI service. Please verify your API key in Settings > Secrets.',
        });
        return;
      }

      if (status === 429) {
        res.status(429).json({
          code: 'RATE_LIMITED',
          error:
            'The quiz generator is temporarily busy (rate limit reached). Please wait a moment and try again.',
        });
        return;
      }

      res.status(500).json({
        code: 'GENERATION_FAILED',
        error: 'Could not generate the quiz right now. Please try again in a moment.',
      });
    }
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !disableHmr,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyBuddy server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start StudyBuddy server:', error);
  process.exit(1);
});
