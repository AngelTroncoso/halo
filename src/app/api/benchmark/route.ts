import { NextRequest, NextResponse } from 'next/server';
import { parseTacticalFields, computeQualityScore } from '@/lib/parser';
import { AVAILABLE_MODELS } from '@/lib/models';
import type { ModelResult } from '@/types';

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

async function callModel(
  modelId: string,
  scenario: string,
  systemPrompt: string,
  apiKey: string
): Promise<ModelResult> {
  const modelDef = AVAILABLE_MODELS.find((m) => m.id === modelId);
  const callsign = modelDef?.callsign ?? modelId;

  const start = Date.now();

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://spartan-benchmark.vercel.app',
      'X-Title': 'SPARTAN CORTANA TACTICAL BENCHMARK',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: modelId,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: scenario },
      ],
      stream: false,
    }),
  });

  const latencyMs = Date.now() - start;

  if (!response.ok) {
    const errorText = await response.text();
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
      tacticalFields: { threatPriority: null, recommendedWeapon: null, coverProtocol: null, confidenceLevel: null },
      qualityScore: 0,
      error: `HTTP ${response.status}: ${errorText.slice(0, 200)}`,
    };
  }

  const data = (await response.json()) as OpenRouterResponse;
  const content = data.choices?.[0]?.message?.content ?? '';
  const finishReason = data.choices?.[0]?.finish_reason ?? 'unknown';
  const promptTokens = data.usage?.prompt_tokens ?? 0;
  const completionTokens = data.usage?.completion_tokens ?? 0;
  const estimatedCostUsd = data.usage?.total_cost ?? null;

  const tacticalFields = parseTacticalFields(content);
  const qualityScore = computeQualityScore(tacticalFields, content);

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
  };
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'OPENROUTER_API_KEY not configured' }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { models, scenario, systemPrompt } = body as {
    models?: unknown;
    scenario?: unknown;
    systemPrompt?: unknown;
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

  const settled = await Promise.allSettled(
    (models as string[]).map((modelId) => callModel(modelId, scenario, systemPrompt, apiKey))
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
      tacticalFields: { threatPriority: null, recommendedWeapon: null, coverProtocol: null, confidenceLevel: null },
      qualityScore: 0,
      error: result.reason instanceof Error ? result.reason.message : String(result.reason),
    };
  });

  return NextResponse.json(results);
}
