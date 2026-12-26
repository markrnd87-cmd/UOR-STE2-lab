import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  ARMS,
  NEUTRAL_SCHEMA,
  PROMPTS,
  SUPPORTED_MODELS,
  type ArmId,
  type PilotOutputPayload,
  type PoolId,
  type PromptId,
  type TrialRecord,
} from './src/lib/protocol.ts';
import { scoreTrialStructural } from './src/lib/scorer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PORT = 3000;
const ALLOWED_MODEL_IDS = new Set<string>(SUPPORTED_MODELS.map((m) => m.id));

export interface InteractionExecutionResult {
  outputText: string;
  usage: {
    prompt_token_count: number;
    candidates_token_count: number;
    cached_content_token_count: number;
  };
}

export type TrialInteractionRunner = (params: {
  model: string;
  systemInstruction: string;
  input: string;
  temperature: number;
}) => Promise<InteractionExecutionResult>;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT')
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runInteractionWithRetry(
  ai: GoogleGenAI,
  params: {
    model: string;
    systemInstruction: string;
    input: string;
    temperature: number;
  },
  maxRetries = 3
): Promise<InteractionExecutionResult> {
  let lastError: unknown = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const generationConfig =
        params.model === 'gemini-3.5-flash-lite'
          ? { temperature: params.temperature }
          : { thinking_level: 'low' as const };

      const interaction = await ai.interactions.create({
        model: params.model,
        input: params.input,
        system_instruction: params.systemInstruction,
        store: false,
        generation_config: generationConfig,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: NEUTRAL_SCHEMA,
        },
      });

      return {
        outputText: interaction.output_text?.trim() ?? '',
        usage: {
          prompt_token_count: Number(interaction.usage?.total_input_tokens ?? 0),
          candidates_token_count: Number(interaction.usage?.total_output_tokens ?? 0),
          cached_content_token_count: Number(interaction.usage?.total_cached_tokens ?? 0),
        },
      };
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries && isRetryableError(err)) {
        await sleep(1200 * Math.pow(2, attempt - 1));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

export function createApiApp(options?: {
  runTrialInteraction?: TrialInteractionRunner;
  hasApiKey?: () => boolean;
}): express.Express {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  const checkHasApiKey = options?.hasApiKey ?? (() => Boolean(process.env.GEMINI_API_KEY));
  const executeInteraction: TrialInteractionRunner =
    options?.runTrialInteraction ??
    (async (params) => {
      const ai = getGeminiClient();
      return runInteractionWithRetry(ai, params);
    });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: checkHasApiKey(),
      version: '2.0.0-rc.1',
      models: SUPPORTED_MODELS.map((m) => m.id),
    });
  });

  app.post('/api/pilot/run-trial', async (req, res) => {
    const body = (req.body ?? {}) as {
      arm?: ArmId;
      prompt_id?: PromptId;
      pool?: PoolId;
      trial?: number;
      model?: string;
    };

    const arm = body.arm;
    const promptId = body.prompt_id;
    const pool = body.pool ?? 'smoke_t0';
    const trial = Number(body.trial ?? 1);
    const model = String(body.model ?? 'gemini-3.5-flash-lite');

    if (!arm || !(arm in ARMS)) {
      res.status(400).json({ error: `Invalid arm: ${String(arm)}` });
      return;
    }
    if (!promptId || !(promptId in PROMPTS)) {
      res.status(400).json({ error: `Invalid prompt_id: ${String(promptId)}` });
      return;
    }
    if (pool !== 'smoke_t0' && pool !== 'sweep_t07') {
      res.status(400).json({ error: `Invalid pool: ${String(pool)}` });
      return;
    }
    if (!Number.isInteger(trial) || trial < 1) {
      res.status(400).json({ error: `Invalid trial: ${String(body.trial)}` });
      return;
    }
    if (!ALLOWED_MODEL_IDS.has(model)) {
      res.status(400).json({ error: `Unsupported model: ${model}` });
      return;
    }

    const temperature = pool === 'smoke_t0' ? 0.0 : 0.7;
    const startedAt = performance.now();

    let payload: PilotOutputPayload | null = null;
    let errorMsg: string | null = null;
    let tokens = {
      prompt_token_count: 0,
      candidates_token_count: 0,
      cached_content_token_count: 0,
    };

    try {
      const result = await executeInteraction({
        model,
        systemInstruction: ARMS[arm].systemInstruction,
        input: PROMPTS[promptId].text,
        temperature,
      });

      const rawText = result.outputText.trim();
      if (!rawText) {
        errorMsg = 'Empty output_text returned from Gemini Interactions API.';
      } else {
        payload = JSON.parse(rawText) as PilotOutputPayload;
      }

      tokens = result.usage;
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : String(err);
    }

    const elapsedMs = Math.round((performance.now() - startedAt) * 10) / 10;
    const score = scoreTrialStructural(promptId, payload);

    const record: TrialRecord = {
      pool,
      model,
      temperature,
      arm,
      prompt_id: promptId,
      trial,
      elapsed_ms: elapsedMs,
      error: errorMsg,
      tokens,
      output: payload,
      score,
      source: 'live_api',
    };

    res.json(record);
  });

  return app;
}

export async function startServer(port = Number(process.env.PORT ?? DEFAULT_PORT)) {
  const app = createApiApp();

  if (process.env.NODE_ENV !== 'production') {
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
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  return app.listen(port, '0.0.0.0', () => {
    console.log(`UOR-STE2 Prototyping Lab listening on http://0.0.0.0:${port}`);
  });
}

const isDirectExecution =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectExecution) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
