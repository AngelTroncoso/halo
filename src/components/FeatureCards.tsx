'use client';

const FEATURES = [
  {
    icon: '⚡',
    title: 'STREAMING EN TIEMPO REAL',
    description:
      'SSE streaming a todos los modelos simultáneamente. TTFT real en milisegundos. Ve cada token llegar mientras el Spartan reacciona.',
  },
  {
    icon: '🤖',
    title: 'CORTANA INTEL REPORT',
    description:
      'Análisis automático post-misión por IA. Detecta alucinaciones, inconsistencias y corona al MVP táctico con justificación detallada.',
  },
  {
    icon: '🔮',
    title: 'ARENA 3D HOLOGRÁFICA',
    description:
      'Visualización Three.js en tiempo real. Spartan, enemigos Covenant y holograma de Cortana animados con tus métricas reales.',
  },
  {
    icon: '⚔',
    title: 'CLASES SPARTAN',
    description:
      'Personaliza tu unidad: SPARTAN-II, III o IV. Cada clase modifica el prompt, el contexto táctico y el color de la armadura en 3D.',
  },
  {
    icon: '📡',
    title: '16 MODELOS FRONTIER',
    description:
      'GPT-4o, Claude Sonnet 4, Gemini 2.5 Pro, DeepSeek R1, Llama 3.3 y más. Modelos gratuitos incluidos. Actualizado continuamente.',
  },
  {
    icon: '🏆',
    title: 'SPARTAN INDEX™',
    description:
      'Fórmula ponderada: Calidad×0.4 + Velocidad×0.35 + Eficiencia×0.25. Ranking histórico, medallas y rachas de victorias.',
  },
];

export default function FeatureCards() {
  return (
    <section
      style={{
        padding: '80px 24px',
        background: '#070d1a',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div
            style={{
              fontFamily: 'var(--font-geist-mono)',
              fontSize: '0.65rem',
              color: '#00d4ff',
              letterSpacing: '0.3em',
              marginBottom: '12px',
            }}
          >
            ◈ CAPACIDADES TÁCTICAS
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-geist-mono)',
              fontSize: 'clamp(1.2rem, 3vw, 2rem)',
              fontWeight: 700,
              color: '#ffffff',
              letterSpacing: '0.05em',
            }}
          >
            Por qué los mejores usan SPARTAN BENCHMARK
          </h2>
        </div>

        {/* Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
          }}
        >
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="feature-card"
              style={{
                background: '#0d1b2a',
                border: '1px solid #1e3a5f',
                borderRadius: '4px',
                padding: '28px 24px',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Top cyan accent line */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: 'linear-gradient(90deg, transparent, #00d4ff, transparent)',
                }}
              />

              {/* Icon */}
              <div style={{ fontSize: '2rem', marginBottom: '16px' }}>{feature.icon}</div>

              {/* Title */}
              <h3
                style={{
                  fontFamily: 'var(--font-geist-mono)',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  color: '#00d4ff',
                  letterSpacing: '0.15em',
                  marginBottom: '12px',
                  textTransform: 'uppercase',
                }}
              >
                {feature.title}
              </h3>

              {/* Description */}
              <p
                style={{
                  fontFamily: 'var(--font-geist-mono)',
                  fontSize: '0.75rem',
                  color: '#9ca3af',
                  lineHeight: 1.7,
                }}
              >
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
