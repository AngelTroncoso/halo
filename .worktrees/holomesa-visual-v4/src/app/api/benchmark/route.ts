import { NextRequest, NextResponse } from 'next/server';
import { parseTacticalFields } from '@/lib/parser';
import { computeQualityScore, detectHallucinationPenalties, applyHallucinationPenalties } from '@/lib/scoring';
import { AVAILABLE_MODELS } from '@/lib/models';
import { PREDEFINED_SCENARIOS } from '@/lib/scenarios';
import type { ModelResult, ChatMessage } from '@/types';

interface OpenRouterChoice {
  message: { content: string };
  finish_reason: string;
}

interface OpenRouterUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_cost?: number;
}

interface OpenRouterResponse {
  choices: OpenRouterChoice[];
  usage: OpenRouterUsage;
}

function getApiKey(req: NextRequest): string | null {
  const header = req.headers.get('x-openrouter-key');
  if (header && header.trim().length > 0) return header.trim();
  return process.env.OPENROUTER_API_KEY ?? null;
}

async function callModel(
  modelId: string,
  messages: ChatMessage[],
  apiKey: string,
  scenarioId: string | null
): Promise<ModelResult> {
  const modelDef = AVAILABLE_MODELS.find((m) => m.id === modelId);
  const callsign = modelDef?.callsign ?? modelId;

  const scenario = scenarioId
    ? PREDEFINED_SCENARIOS.find((s) => s.id === scenarioId) ?? null
    : null;

  const start = Date.now();

  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort(), 30_000);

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
        stream: false,
      }),
      signal: timeoutController.signal,
    });

    clearTimeout(timeoutId);
    const latencyMs = Date.now() - start;

    if (!response.ok) {
      const errorText = await response.text();
      const isRateLimit = response.status === 429;
      return {
        modelId,
        callsign,
        responseText: '',
        latencyMs,
        ttftMs: null,
        promptTokens: 0,
        completionTokens: 0,
        estimatedCostUsd: null,
        finishReason: 'error',
        tacticalFields: {
          threatPriority: null,
          recommendedWeapon: null,
          coverProtocol: null,
          confidenceLevel: null,
        },
        qualityScore: 0,
        error: `HTTP ${response.status}: ${errorText.slice(0, 200)}`,
        hallucinationPenalties: [],
        spartanIndex: 0,
        linkStatus: isRateLimit ? 'RATE_LIMITED' : response.status >= 500 ? 'MIA' : 'MIA',
        waveResults: [],
      };
    }

    const data = (await response.json()) as OpenRouterResponse;
    const content = data.choices?.[0]?.message?.content ?? '';
    const finishReason = data.choices?.[0]?.finish_reason ?? 'unknown';
    const promptTokens = data.usage?.prompt_tokens ?? 0;
    const completionTokens = data.usage?.completion_tokens ?? 0;
    const estimatedCostUsd = data.usage?.total_cost ?? null;

    const tacticalFields = parseTacticalFields(content);
    const baseQuality = computeQualityScore(tacticalFields, content);
    const hallucinationPenalties = scenario
      ? detectHallucinationPenalties(tacticalFields, content, scenario.constraints)
      : [];
    const qualityScore = applyHallucinationPenalties(baseQuality, hallucinationPenalties);

    const linkStatus =
      latencyMs > 10_000 ? 'DEGRADED' : 'ONLINE';

    return {
      modelId,
      callsign,
      responseText: content,
      latencyMs,
      ttftMs: null,
      promptTokens,
      completionTokens,
      estimatedCostUsd,
      finishReason,
      tacticalFields,
      qualityScore,
      error: null,
      hallucinationPenalties,
      spartanIndex: 0, // computed after all results collected
      linkStatus,
      waveResults: [],
    };
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const isTimeout =
      err instanceof Error && (err.name === 'AbortError' || err.message.includes('abort'));
    return {
      modelId,
      callsign,
      responseText: '',
      latencyMs: Date.now() - start,
      ttftMs: null,
      promptTokens: 0,
      completionTokens: 0,
      estimatedCostUsd: null,
      finishReason: 'error',
      tacticalFields: {
        threatPriority: null,
        recommendedWeapon: null,
        coverProtocol: null,
        confidenceLevel: null,
      },
      qualityScore: 0,
      error: err instanceof Error ? err.message : String(err),
      hallucinationPenalties: [],
      spartanIndex: 0,
      linkStatus: isTimeout ? 'TIMEOUT' : 'MIA',
      waveResults: [],
    };
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const apiKey = getApiKey(request);
  if (!apiKey) {
    return NextResponse.json({ error: 'No API key configured' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { models, scenario, systemPrompt, scenarioId } = body as {
    models?: unknown;
    scenario?: unknown;
    systemPrompt?: unknown;
    scenarioId?: unknown;
  };

  if (!Array.isArray(models) || models.length === 0) {
    return NextResponse.json({ error: 'models must be a non-empty array' }, { status: 400 });
  }
  if (typeof scenario !== 'string') {
    return NextResponse.json({ error: 'scenario must be a string' }, { status: 400 });
  }
  if (typeof systemPrompt !== 'string') {
    return NextResponse.json({ error: 'systemPrompt must be a string' }, { status: 400 });
  }

  const sid = typeof scenarioId === 'string' ? scenarioId : null;

  const settled = await Promise.allSettled(
    (models as string[]).map((modelId) =>
      callModel(
        modelId,
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: scenario },
        ],
        apiKey,
        sid
      )
    )
  );

  const results: ModelResult[] = settled.map((result, index) => {
    if (result.status === 'fulfilled') {
      return result.value;
    }
    const modelId = (models as string[])[index];
    const modelDef = AVAILABLE_MODELS.find((m) => m.id === modelId);
    return {
      modelId,
      callsign: modelDef?.callsign ?? modelId,
      responseText: '',
      latencyMs: 0,
      ttftMs: null,
      promptTokens: 0,
      completionTokens: 0,
      estimatedCostUsd: null,
      finishReason: 'error',
      tacticalFields: {
        threatPriority: null,
        recommendedWeapon: null,
        coverProtocol: null,
        confidenceLevel: null,
      },
      qualityScore: 0,
      error:
        result.reason instanceof Error ? result.reason.message : String(result.reason),
      hallucinationPenalties: [],
      spartanIndex: 0,
      linkStatus: 'MIA' as const,
      waveResults: [],
    };
  });

  // Compute Spartan Index now that all results are in
  const { computeSpartanIndex } = await import('@/lib/scoring');
  for (const r of results) {
    if (!r.error) {
      r.spartanIndex = computeSpartanIndex(r.qualityScore, r.latencyMs, r.estimatedCostUsd, results);
    }
  }

  return NextResponse.json(results);
}
