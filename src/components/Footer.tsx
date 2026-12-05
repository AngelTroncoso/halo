'use client';

function SpartanHelmetSVGSmall({ size = 60 }: { size?: number }) {
  const id = `footer-helmet-${size}`;
  return (
    <svg
      viewBox="0 0 200 240"
      width={size}
      height={size * 1.2}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Spartan MJOLNIR Helmet"
      style={{ filter: 'drop-shadow(0 0 8px #00d4ff66)' }}
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a4a1a" />
          <stop offset="60%" stopColor="#1a2e10" />
          <stop offset="100%" stopColor="#0d1a08" />
        </linearGradient>
        <linearGradient id={`${id}-visor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff8c00" />
          <stop offset="50%" stopColor="#ffd700" />
          <stop offset="100%" stopColor="#ff6600" />
        </linearGradient>
        <filter id={`${id}-glow`}>
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`${id}-visor-glow`}>
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M100 8 C60 8, 28 32, 24 72 L20 148 C20 168, 32 184, 52 192 L60 220 L140 220 L148 192 C168 184, 180 168, 180 148 L176 72 C172 32, 140 8, 100 8 Z"
        fill={`url(#${id}-body)`}
        stroke="#00d4ff"
        strokeWidth="1.5"
        filter={`url(#${id}-glow)`}
      />
      <path
        d="M100 8 L100 90"
        stroke="#00d4ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <rect x="22" y="100" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.4" />
      <rect x="22" y="112" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.3" />
      <rect x="168" y="100" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.4" />
      <rect x="168" y="112" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.3" />
      <path
        d="M56 72 C56 64, 62 58, 72 56 L128 56 C138 56, 144 62, 144 72 L142 100 C142 108, 136 114, 126 116 L74 116 C64 116, 58 110, 58 100 Z"
        fill={`url(#${id}-visor)`}
        filter={`url(#${id}-visor-glow)`}
        opacity="0.95"
      />
      <path
        d="M60 192 C60 210, 70 220, 100 220 C130 220, 140 210, 140 192"
        stroke="#00d4ff"
        strokeWidth="1"
        fill="#0f1f08"
        opacity="0.8"
      />
    </svg>
  );
}

const ARMAMENTO = ['GPT-4o', 'Claude Sonnet 4', 'Gemini 2.5 Pro', 'DeepSeek R1', 'Llama 3.3'];
const PROTOCOLOS = ['SSE Streaming', 'Multi-oleada', 'Spartan Index', 'Anti-alucinaciones'];
const ENLACES: Array<{ label: string; href: string }> = [
  { label: 'GitHub', href: 'https://github.com' },
  { label: 'OpenRouter', href: 'https://openrouter.ai' },
  { label: '🔑 Obtener API Key', href: 'https://openrouter.ai/keys' },
];

export default function Footer() {
  return (
    <footer
      style={{
        background: '#040810',
        borderTop: '1px solid #00d4ff22',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '48px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        {/* Helmet */}
        <div style={{ marginBottom: '20px' }}>
          <SpartanHelmetSVGSmall size={60} />
        </div>

        {/* Title */}
        <div
          style={{
            fontFamily: 'var(--font-geist-mono)',
            fontWeight: 700,
            fontSize: '0.85rem',
            color: '#00d4ff',
            letterSpacing: '0.3em',
            marginBottom: '8px',
          }}
        >
          SPARTAN // CORTANA TACTICAL BENCHMARK
        </div>
        <div
          style={{
            fontFamily: 'var(--font-geist-mono)',
            fontSize: '0.65rem',
            color: '#6b7280',
            letterSpacing: '0.15em',
            marginBottom: '32px',
          }}
        >
          CORTANA AI TACTICAL INTERFACE v4.0
        </div>

        {/* Divider */}
        <hr className="spartan-divider" style={{ width: '100%', maxWidth: '600px' }} />

        {/* Three columns */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '32px',
            width: '100%',
            maxWidth: '700px',
            marginBottom: '40px',
            textAlign: 'left',
          }}
        >
          {/* Armamento */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-geist-mono)',
                fontSize: '0.65rem',
                color: '#00d4ff',
                letterSpacing: '0.2em',
                marginBottom: '12px',
                textTransform: 'uppercase',
              }}
            >
              ARMAMENTO
            </div>
            {ARMAMENTO.map((item) => (
              <div
                key={item}
                style={{
                  fontFamily: 'var(--font-geist-mono)',
                  fontSize: '0.7rem',
                  color: '#6b7280',
                  marginBottom: '6px',
                }}
              >
                {item}
              </div>
            ))}
          </div>

          {/* Protocolos */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-geist-mono)',
                fontSize: '0.65rem',
                color: '#00d4ff',
                letterSpacing: '0.2em',
                marginBottom: '12px',
                textTransform: 'uppercase',
              }}
            >
              PROTOCOLOS
            </div>
            {PROTOCOLOS.map((item) => (
              <div
                key={item}
                style={{
                  fontFamily: 'var(--font-geist-mono)',
                  fontSize: '0.7rem',
                  color: '#6b7280',
                  marginBottom: '6px',
                }}
              >
                {item}
              </div>
            ))}
          </div>

          {/* Enlaces */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-geist-mono)',
                fontSize: '0.65rem',
                color: '#00d4ff',
                letterSpacing: '0.2em',
                marginBottom: '12px',
                textTransform: 'uppercase',
              }}
            >
              ENLACES
            </div>
            {ENLACES.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-geist-mono)',
                  fontSize: '0.7rem',
                  color: '#6b7280',
                  marginBottom: '6px',
                  textDecoration: 'none',
                  transition: 'color 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.color = '#00d4ff';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.color = '#6b7280';
                }}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        {/* Bottom disclaimer */}
        <div
          style={{
            fontFamily: 'var(--font-geist-mono)',
            fontSize: '0.6rem',
            color: '#374151',
            letterSpacing: '0.05em',
            maxWidth: '600px',
            lineHeight: 1.6,
          }}
        >
          © UNSC INFINITY — PROYECTO SPARTAN — USO TÁCTICO AUTORIZADO
          <br />
          No afiliado con Microsoft o 343 Industries
        </div>
      </div>
    </footer>
  );
}
