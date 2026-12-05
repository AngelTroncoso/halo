import { NextRequest, NextResponse } from 'next/server';

function getApiKey(req: NextRequest): string | null {
  const header = req.headers.get('x-openrouter-key');
  if (header?.trim()) return header.trim();
  return process.env.OPENROUTER_API_KEY ?? null;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const apiKey = getApiKey(request);
  if (!apiKey) {
    return NextResponse.json({ error: 'No API key' }, { status: 401 });
  }

  const systemPrompt = `Eres el generador de misiones del UNSC. Crea un escenario táctico de combate único para Spartans, inspirado en el universo Halo. 
El escenario debe incluir: tipo de misión, entorno, enemigos específicos (con cantidades), armamento disponible (máximo 3 items) y una restricción de tiempo.
Termina siempre con exactamente esta instrucción: "Analiza la amenaza y proporciona: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Responde en formato táctico estructurado con exactamente esos campos etiquetados."
Responde SOLO con el prompt de misión, sin explicaciones adicionales. Máximo 150 palabras. En español.
Responde ÚNICAMENTE en español. No uses ningún otro idioma ni caracteres especiales fuera del español estándar.`;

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
        model: 'openai/gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: 'Genera una misión táctica única y sorprendente.' },
        ],
        stream: false,
        max_tokens: 300,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Model error' }, { status: 502 });
    }

    const data = (await response.json()) as { choices: Array<{ message: { content: string } }> };
    const prompt = data.choices?.[0]?.message?.content?.trim() ?? '';

    if (!prompt) {
      return NextResponse.json({ error: 'Empty response' }, { status: 502 });
    }

    return NextResponse.json({ prompt });
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
