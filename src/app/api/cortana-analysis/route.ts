import { NextRequest, NextResponse } from 'next/server';

function getApiKey(req: NextRequest): string | null {
  const header = req.headers.get('x-openrouter-key');
  if (header && header.trim().length > 0) return header.trim();
  return process.env.OPENROUTER_API_KEY ?? null;
}

interface CortanaRequestBody {
  scenarioName?: unknown;
  scenarioPrompt?: unknown;
  modelResults?: unknown;
}

interface ModelSummary {
  callsign: string;
  responseText: string;
  qualityScore: number;
  latencyMs: number;
  spartanIndex: number;
  error: string | null;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const apiKey = getApiKey(request);
  if (!apiKey) {
    return NextResponse.json({ error: 'No API key configured' }, { status: 401 });
  }

  let body: CortanaRequestBody;
  try {
    body = (await request.json()) as CortanaRequestBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { scenarioName, scenarioPrompt, modelResults } = body;

  if (typeof scenarioName !== 'string' || typeof scenarioPrompt !== 'string') {
    return NextResponse.json({ error: 'scenarioName and scenarioPrompt are required' }, { status: 400 });
  }

  if (!Array.isArray(modelResults) || modelResults.length === 0) {
    return NextResponse.json({ error: 'modelResults must be a non-empty array' }, { status: 400 });
  }

  const summaries = (modelResults as ModelSummary[])
    .map((r) => {
      const lines = [
        `=== ${r.callsign} ===`,
        `Quality Score: ${r.qualityScore}/100`,
        `Spartan Index: ${r.spartanIndex}`,
        `Latency: ${r.latencyMs}ms`,
        r.error ? `ERROR: ${r.error}` : `Response:\n${r.responseText.slice(0, 800)}`,
      ];
      return lines.join('\n');
    })
    .join('\n\n');

  const cortanaPrompt = `You are CORTANA, the most advanced AI in the UNSC arsenal. You have been asked to audit and compare the tactical decisions made by ${(modelResults as ModelSummary[]).length} AI units responding to the following scenario.

SCENARIO: ${scenarioName}
MISSION BRIEF: ${scenarioPrompt.slice(0, 300)}

TACTICAL RESPONSES FROM ALL UNITS:
${summaries}

Your task:
1. Identify which unit made the BEST tactical decision and explain why.
2. Identify any HALLUCINATIONS or tactical errors (contradictions, unavailable resources, unrealistic suggestions).
3. Identify INCONSISTENCIES between units' recommendations.
4. Crown the TACTICAL MVP with justification.
5. Provide an overall THREAT ASSESSMENT quality rating (EXCELLENT / ACCEPTABLE / COMPROMISED) for each unit.

Format your response as a structured CORTANA INTEL REPORT with clear sections. Use Spartan tactical language. Be direct and specific.`;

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
        model: 'google/gemini-2.0-flash-001',
        messages: [
          {
            role: 'system',
            content:
              'You are CORTANA, the UNSC tactical AI. You speak in a precise, analytical, slightly sardonic tone. You are brilliant, direct, and always accurate.',
          },
          { role: 'user', content: cortanaPrompt },
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `OpenRouter error: HTTP ${response.status}: ${errText.slice(0, 200)}` },
        { status: 502 }
      );
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
    };
    const analysis = data.choices?.[0]?.message?.content ?? '';

    return NextResponse.json({ analysis });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
