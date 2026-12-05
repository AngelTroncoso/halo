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

  const cortanaPrompt = `Eres CORTANA, la inteligencia artificial más avanzada del arsenal UNSC. Se te ha solicitado auditar y comparar las decisiones tácticas tomadas por ${(modelResults as ModelSummary[]).length} unidades de IA en respuesta al siguiente escenario.

ESCENARIO: ${scenarioName}
INFORME DE MISIÓN: ${scenarioPrompt.slice(0, 300)}

RESPUESTAS TÁCTICAS DE TODAS LAS UNIDADES:
${summaries}

Tu tarea:
1. Identifica qué unidad tomó la MEJOR decisión táctica y explica por qué.
2. Identifica ALUCINACIONES o errores tácticos (contradicciones, recursos no disponibles, sugerencias irreales).
3. Identifica INCONSISTENCIAS entre las recomendaciones de las unidades.
4. Corona al MVP TÁCTICO con justificación.
5. Proporciona una calificación general de CALIDAD DE EVALUACIÓN DE AMENAZA (EXCELENTE / ACEPTABLE / COMPROMETIDA) para cada unidad.

Redacta tu respuesta como un INFORME DE INTELIGENCIA CORTANA estructurado con secciones claras. Usa lenguaje táctico Spartan. Sé directa y específica. Responde COMPLETAMENTE EN ESPAÑOL.`;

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
        model: 'google/gemma-4-31b-it',
        messages: [
          {
            role: 'system',
            content:
              'Eres CORTANA, la IA táctica del UNSC. Hablas en tono preciso, analítico y ligeramente sarcástico. Eres brillante, directa y siempre exacta. Respondes SIEMPRE en español, usando terminología táctica Spartan.',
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
