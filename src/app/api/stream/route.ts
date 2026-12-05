import { NextRequest } from 'next/server';
import { parseTacticalFields } from '@/lib/parser';
import { computeQualityScore, detectHallucinationPenalties } from '@/lib/scoring';
import { AVAILABLE_MODELS } from '@/lib/models';
import { PREDEFINED_SCENARIOS } from '@/lib/scenarios';
import type { SseEvent, ChatMessage } from '@/types';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function sseEncode(event: SseEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

function getApiKey(req: NextRequest): string | null {
  const header = req.headers.get('x-openrouter-key');
  if (header && header.trim().length > 0) return header.trim();
  return process.env.OPENROUTER_API_KEY ?? null;
}

interface StreamBodyRaw {
  models?: unknown;
  scenario?: unknown;
  systemPrompt?: unknown;
  waveHistory?: unknown;
  scenarioId?: unknown;
}

// ─── Stream one model, writing SSE chunks into the writer ─────────────────────

async function streamModel(
  modelId: string,
  messages: ChatMessage[],
  apiKey: string,
  writer: WritableStreamDefaultWriter<Uint8Array>,
  scenarioId: string | null
): Promise<void> {
  const enc = new TextEncoder();
  const callsign = AVAILABLE_MODELS.find((m) => m.id === modelId)?.callsign ?? modelId;
  const start = Date.now();

  // Find scenario constraints for hallucination checks
  const scenario = scenarioId
    ? PREDEFINED_SCENARIOS.find((s) => s.id === scenarioId) ?? null
    : null;

  const timeoutMs = 30_000;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://spartan-benchmark.vercel.app',
        'X-Title': 'SPARTAN CORTANA TACTICAL BENCHMARK',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelId,
        messages,
        stream: true,
        stream_options: { include_usage: true },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      clearTimeout(timeoutId);
      const errText = await response.text().catch(() => '');
      const event: SseEvent = {
        type: 'error',
        modelId,
        error: `HTTP ${response.status}: ${errText.slice(0, 200)}`,
        status: response.status,
      };
      await writer.write(enc.encode(sseEncode(event)));
      return;
    }

    const body = response.body;
    if (!body) {
      clearTimeout(timeoutId);
      const event: SseEvent = {
        type: 'error',
        modelId,
        error: 'Empty response body',
        status: null,
      };
      await writer.write(enc.encode(sseEncode(event)));
      return;
    }

    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let ttftEmitted = false;
    let fullText = '';
    let promptTokens = 0;
    let completionTokens = 0;
    let cost: number | null = null;
    let usageReceived = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Split on SSE line boundaries
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const raw = line.slice(6).trim();
        if (raw === '[DONE]') continue;

        let parsed: Record<string, unknown>;
        try {
          parsed = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          continue;
        }

        // Extract usage if present (may come in final chunk or separate usage chunk)
        const usage = parsed.usage as Record<string, unknown> | undefined;
        if (usage) {
          if (typeof usage.prompt_tokens === 'number' && usage.prompt_tokens > 0) {
            promptTokens = usage.prompt_tokens;
            usageReceived = true;
          }
          if (typeof usage.completion_tokens === 'number' && usage.completion_tokens > 0) {
            completionTokens = usage.completion_tokens;
            usageReceived = true;
          }
          if (typeof usage.total_cost === 'number') cost = usage.total_cost;
          // Some providers use cost directly
          if (typeof usage.cost === 'number') cost = usage.cost;
        }

        const choices = parsed.choices as Array<Record<string, unknown>> | undefined;
        if (!choices || choices.length === 0) continue;

        const delta = choices[0].delta as Record<string, unknown> | undefined;
        const content = typeof delta?.content === 'string' ? delta.content : '';
        if (!content) continue;

        // TTFT on first non-empty delta
        if (!ttftEmitted) {
          ttftEmitted = true;
          const ttft_ms = Date.now() - start;
          const ttftEvent: SseEvent = { type: 'ttft', modelId, ttft_ms };
          await writer.write(enc.encode(sseEncode(ttftEvent)));
        }

        fullText += content;
        const chunkEvent: SseEvent = { type: 'chunk', modelId, text: content };
        await writer.write(enc.encode(sseEncode(chunkEvent)));
      }
    }

    clearTimeout(timeoutId);

    // Fallback token estimation when provider doesn't send usage
    // ~4 chars per token is a standard approximation
    if (!usageReceived && fullText.length > 0) {
      completionTokens = Math.round(fullText.length / 4);
      // Estimate prompt tokens from messages length
      const promptChars = messages.reduce((s, m) => s + m.content.length, 0);
      promptTokens = Math.round(promptChars / 4);
    }

    // Build hallucination info if we have scenario constraints
    const tacticalFields = parseTacticalFields(fullText);
    const baseQuality = computeQualityScore(tacticalFields, fullText);
    let _qualityScore = baseQuality;
    let hallucinationSummary = '';
    if (scenario) {
      const penalties = detectHallucinationPenalties(tacticalFields, fullText, scenario.constraints);
      _qualityScore = Math.max(0, baseQuality + penalties.reduce((s, p) => s + p.penalty, 0));
      hallucinationSummary = penalties.map((p) => p.detail).join('; ');
    }

    const doneEvent: SseEvent & { callsign?: string; qualityScore?: number; hallucinationSummary?: string } = {
      type: 'done',
      modelId,
      totalMs: Date.now() - start,
      promptTokens,
      completionTokens,
      cost,
      // Extra context for client to avoid re-parsing
      callsign,
      qualityScore: _qualityScore,
      hallucinationSummary,
    };
    await writer.write(enc.encode(sseEncode(doneEvent as SseEvent)));
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const isTimeout =
      err instanceof Error && (err.name === 'AbortError' || err.message.includes('abort'));
    const event: SseEvent = {
      type: 'error',
      modelId,
      error: isTimeout ? 'TIMEOUT: 30s limit exceeded' : String(err instanceof Error ? err.message : err),
      status: isTimeout ? 408 : null,
    };
    await writer.write(enc.encode(sseEncode(event)));
  }
}

// ─── POST handler ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<Response> {
  const apiKey = getApiKey(request);
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'No API key configured' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: StreamBodyRaw;
  try {
    body = (await request.json()) as StreamBodyRaw;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { models, scenario, systemPrompt, waveHistory, scenarioId } = body as StreamBodyRaw & {
    scenarioId?: string;
  };

  if (!Array.isArray(models) || models.length === 0) {
    return new Response(JSON.stringify({ error: 'models must be a non-empty array' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  if (typeof scenario !== 'string') {
    return new Response(JSON.stringify({ error: 'scenario must be a string' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  if (typeof systemPrompt !== 'string') {
    return new Response(JSON.stringify({ error: 'systemPrompt must be a string' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const modelIds = models as string[];

  // Build messages per model (supporting multi-wave history)
  const messagesPerModel: Map<string, ChatMessage[]> = new Map();
  for (const modelId of modelIds) {
    const msgs: ChatMessage[] = [{ role: 'system', content: systemPrompt }];

    // If wave history provided, interleave user/assistant messages
    // waveHistory[modelIndex][waveIndex] = array of message strings
    if (Array.isArray(waveHistory)) {
      const modelIndex = modelIds.indexOf(modelId);
      const modelHistory = Array.isArray(waveHistory[modelIndex]) ? waveHistory[modelIndex] : [];
      for (const waveMsgs of modelHistory) {
        if (Array.isArray(waveMsgs) && waveMsgs.length >= 2) {
          msgs.push({ role: 'user', content: String(waveMsgs[0]) });
          msgs.push({ role: 'assistant', content: String(waveMsgs[1]) });
        }
      }
    }

    msgs.push({ role: 'user', content: scenario });
    messagesPerModel.set(modelId, msgs);
  }

  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const writer = writable.getWriter();

  // Run all models concurrently, close writer when all done
  Promise.all(
    modelIds.map((modelId) =>
      streamModel(
        modelId,
        messagesPerModel.get(modelId) ?? [{ role: 'user', content: scenario }],
        apiKey,
        writer,
        typeof scenarioId === 'string' ? scenarioId : null
      )
    )
  )
    .then(() => writer.close())
    .catch(() => writer.close());

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
