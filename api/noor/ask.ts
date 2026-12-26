import type { IncomingMessage, ServerResponse } from 'node:http';
import { askNoorAI, NoorAiError } from '../../src/lib/noorAi.js';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
  method?: string;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (payload: unknown) => void;
}

interface HistoryEntry {
  role: 'user' | 'model';
  text: string;
}

const MAX_BODY_BYTES = 128 * 1024;
const MAX_QUESTION_CHARS = 2000;
const MAX_HISTORY_ITEMS = 8;
const MAX_HISTORY_TEXT_CHARS = 4000;

function sendJson(res: VercelResponse, statusCode: number, payload: unknown): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(statusCode);
    res.json(payload);
    return;
  }
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      return req.body as Record<string, unknown>;
    }
    const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body);
    if (raw.length > MAX_BODY_BYTES) {
      throw new NoorAiError('Request payload is too large.', 413);
    }
    if (!raw.trim()) return {};
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      throw new NoorAiError('Invalid JSON request body.', 400);
    }
  }

  return await new Promise<Record<string, unknown>>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        req.destroy();
        reject(new NoorAiError('Request payload is too large.', 413));
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        resolve(parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {});
      } catch {
        reject(new NoorAiError('Invalid JSON request body.', 400));
      }
    });

    req.on('error', () => {
      reject(new NoorAiError('Failed to read request body.', 400));
    });
  });
}

function sanitizeHistory(rawHistory: unknown): HistoryEntry[] {
  if (!Array.isArray(rawHistory)) return [];
  const cleaned: HistoryEntry[] = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const role = entry.role;
    const text = entry.text;
    if ((role !== 'user' && role !== 'model') || typeof text !== 'string') continue;
    const trimmed = text.trim();
    if (!trimmed) continue;
    cleaned.push({
      role,
      text: trimmed.slice(0, MAX_HISTORY_TEXT_CHARS),
    });
  }
  return cleaned.slice(-MAX_HISTORY_ITEMS);
}

function normalizeLanguage(rawLanguage: unknown): string {
  if (typeof rawLanguage !== 'string') return 'en';
  const normalized = rawLanguage.trim().toLowerCase().slice(0, 12);
  return /^[a-z-]+$/.test(normalized) ? normalized : 'en';
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed. Use POST for Noor AI requests.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const rawQuestion = body.question;
    if (typeof rawQuestion !== 'string' || rawQuestion.trim().length < 2) {
      sendJson(res, 400, { error: 'Please enter a valid question for Noor AI.' });
      return;
    }

    const question = rawQuestion.trim().slice(0, MAX_QUESTION_CHARS);
    const history = sanitizeHistory(body.history);
    const language = normalizeLanguage(body.language);

    const answer = await askNoorAI(question, history, language);
    sendJson(res, 200, { answer });
  } catch (error: unknown) {
    const isKnownError = error instanceof NoorAiError;
    const status = isKnownError
      ? error.statusCode
      : typeof (error as { status?: unknown })?.status === 'number' &&
        (error as { status: number }).status === 429
      ? 429
      : 500;
    const message = isKnownError
      ? error.message
      : 'Noor AI could not process your request right now. Please try again shortly.';

    console.error('Noor AI serverless error:', status, error instanceof Error ? error.message : error);
    sendJson(res, status, { error: message });
  }
}
