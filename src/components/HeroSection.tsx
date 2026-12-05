'use client';

import { useMemo } from 'react';

// Pre-computed deterministic star data (150 stars) to avoid hydration mismatch
const STAR_DATA: Array<{ x: number; y: number; delay: number; duration: number; size: number }> = [
  { x: 3.2, y: 7.1, delay: 0.0, duration: 3.2, size: 1 },
  { x: 8.5, y: 23.4, delay: 0.4, duration: 2.8, size: 1 },
  { x: 15.7, y: 11.9, delay: 1.1, duration: 4.1, size: 2 },
  { x: 22.3, y: 45.6, delay: 0.7, duration: 3.5, size: 1 },
  { x: 29.8, y: 33.2, delay: 1.8, duration: 2.6, size: 1 },
  { x: 35.1, y: 61.4, delay: 0.2, duration: 3.9, size: 2 },
  { x: 41.9, y: 18.7, delay: 2.3, duration: 4.4, size: 1 },
  { x: 48.6, y: 76.3, delay: 0.9, duration: 3.1, size: 1 },
  { x: 54.2, y: 5.8, delay: 1.5, duration: 2.9, size: 2 },
  { x: 61.7, y: 52.1, delay: 2.7, duration: 3.7, size: 1 },
  { x: 67.4, y: 38.9, delay: 0.3, duration: 4.2, size: 1 },
  { x: 73.9, y: 84.6, delay: 1.6, duration: 3.4, size: 2 },
  { x: 80.1, y: 27.3, delay: 2.1, duration: 2.7, size: 1 },
  { x: 86.5, y: 69.8, delay: 0.8, duration: 4.0, size: 1 },
  { x: 92.8, y: 14.5, delay: 1.3, duration: 3.6, size: 2 },
  { x: 97.3, y: 91.2, delay: 2.9, duration: 2.5, size: 1 },
  { x: 5.9, y: 56.7, delay: 0.6, duration: 3.8, size: 1 },
  { x: 12.4, y: 82.3, delay: 1.9, duration: 4.3, size: 1 },
  { x: 18.8, y: 42.1, delay: 0.1, duration: 3.0, size: 2 },
  { x: 25.6, y: 71.5, delay: 2.4, duration: 4.6, size: 1 },
  { x: 32.1, y: 29.8, delay: 1.2, duration: 3.3, size: 1 },
  { x: 38.7, y: 88.4, delay: 0.5, duration: 2.4, size: 2 },
  { x: 45.3, y: 50.9, delay: 2.6, duration: 4.5, size: 1 },
  { x: 52.0, y: 16.2, delay: 1.0, duration: 3.2, size: 1 },
  { x: 58.6, y: 73.7, delay: 0.4, duration: 2.8, size: 1 },
  { x: 64.9, y: 35.4, delay: 1.7, duration: 4.1, size: 2 },
  { x: 71.5, y: 94.1, delay: 2.2, duration: 3.5, size: 1 },
  { x: 77.8, y: 62.6, delay: 0.8, duration: 2.6, size: 1 },
  { x: 84.3, y: 20.3, delay: 1.4, duration: 3.9, size: 2 },
  { x: 90.7, y: 47.8, delay: 2.0, duration: 4.4, size: 1 },
  { x: 2.1, y: 37.5, delay: 0.3, duration: 3.1, size: 1 },
  { x: 9.6, y: 65.0, delay: 2.8, duration: 2.9, size: 1 },
  { x: 16.3, y: 90.7, delay: 1.6, duration: 3.7, size: 2 },
  { x: 23.9, y: 10.4, delay: 0.2, duration: 4.2, size: 1 },
  { x: 30.4, y: 55.1, delay: 1.1, duration: 3.4, size: 1 },
  { x: 37.0, y: 79.8, delay: 2.5, duration: 2.7, size: 2 },
  { x: 43.6, y: 24.5, delay: 0.7, duration: 4.0, size: 1 },
  { x: 50.2, y: 97.2, delay: 1.9, duration: 3.6, size: 1 },
  { x: 56.8, y: 43.9, delay: 0.5, duration: 2.5, size: 2 },
  { x: 63.4, y: 8.6, delay: 2.3, duration: 3.8, size: 1 },
  { x: 70.0, y: 67.3, delay: 1.3, duration: 4.3, size: 1 },
  { x: 76.5, y: 31.0, delay: 0.0, duration: 3.0, size: 1 },
  { x: 83.1, y: 85.7, delay: 2.7, duration: 4.6, size: 2 },
  { x: 89.6, y: 54.4, delay: 0.9, duration: 2.4, size: 1 },
  { x: 96.2, y: 19.1, delay: 1.5, duration: 3.2, size: 1 },
  { x: 4.7, y: 98.5, delay: 2.1, duration: 2.8, size: 2 },
  { x: 11.2, y: 48.2, delay: 0.6, duration: 4.1, size: 1 },
  { x: 17.8, y: 76.9, delay: 1.8, duration: 3.5, size: 1 },
  { x: 24.4, y: 22.6, delay: 0.4, duration: 2.6, size: 1 },
  { x: 31.0, y: 59.3, delay: 2.9, duration: 3.9, size: 2 },
  { x: 37.5, y: 4.0, delay: 1.4, duration: 4.4, size: 1 },
  { x: 44.1, y: 83.7, delay: 0.1, duration: 3.1, size: 1 },
  { x: 50.7, y: 36.4, delay: 2.2, duration: 2.9, size: 2 },
  { x: 57.3, y: 61.1, delay: 1.0, duration: 3.7, size: 1 },
  { x: 63.9, y: 92.8, delay: 0.7, duration: 4.2, size: 1 },
  { x: 70.4, y: 15.5, delay: 1.6, duration: 3.4, size: 1 },
  { x: 77.0, y: 70.2, delay: 2.4, duration: 2.7, size: 2 },
  { x: 83.6, y: 44.9, delay: 0.3, duration: 4.0, size: 1 },
  { x: 90.1, y: 25.6, delay: 1.2, duration: 3.6, size: 1 },
  { x: 96.7, y: 78.3, delay: 2.6, duration: 2.5, size: 2 },
  { x: 7.3, y: 87.0, delay: 0.8, duration: 3.8, size: 1 },
  { x: 14.0, y: 32.7, delay: 1.9, duration: 4.3, size: 1 },
  { x: 20.5, y: 57.4, delay: 0.5, duration: 3.0, size: 2 },
  { x: 27.1, y: 13.1, delay: 2.0, duration: 4.6, size: 1 },
  { x: 33.7, y: 95.8, delay: 1.1, duration: 2.4, size: 1 },
  { x: 40.3, y: 40.5, delay: 0.2, duration: 3.2, size: 1 },
  { x: 46.8, y: 68.2, delay: 2.7, duration: 2.8, size: 2 },
  { x: 53.4, y: 93.9, delay: 1.5, duration: 4.1, size: 1 },
  { x: 60.0, y: 26.6, delay: 0.4, duration: 3.5, size: 1 },
  { x: 66.6, y: 51.3, delay: 1.8, duration: 2.6, size: 2 },
  { x: 73.1, y: 7.0, delay: 0.0, duration: 3.9, size: 1 },
  { x: 79.7, y: 75.7, delay: 2.3, duration: 4.4, size: 1 },
  { x: 86.3, y: 39.4, delay: 1.3, duration: 3.1, size: 1 },
  { x: 92.8, y: 64.1, delay: 0.6, duration: 2.9, size: 2 },
  { x: 99.4, y: 28.8, delay: 1.9, duration: 3.7, size: 1 },
  { x: 1.0, y: 53.5, delay: 2.8, duration: 4.2, size: 1 },
  { x: 6.6, y: 17.2, delay: 0.9, duration: 3.4, size: 2 },
  { x: 13.1, y: 41.9, delay: 1.6, duration: 2.7, size: 1 },
  { x: 19.7, y: 86.6, delay: 0.5, duration: 4.0, size: 1 },
  { x: 26.3, y: 60.3, delay: 2.1, duration: 3.6, size: 2 },
  { x: 32.8, y: 34.0, delay: 1.4, duration: 2.5, size: 1 },
  { x: 39.4, y: 11.7, delay: 0.1, duration: 3.8, size: 1 },
  { x: 46.0, y: 72.4, delay: 2.6, duration: 4.3, size: 1 },
  { x: 52.5, y: 46.1, delay: 1.2, duration: 3.0, size: 2 },
  { x: 59.1, y: 99.8, delay: 0.3, duration: 4.6, size: 1 },
  { x: 65.7, y: 23.5, delay: 2.4, duration: 2.4, size: 1 },
  { x: 72.2, y: 58.2, delay: 1.0, duration: 3.2, size: 2 },
  { x: 78.8, y: 80.9, delay: 0.7, duration: 2.8, size: 1 },
  { x: 85.4, y: 5.6, delay: 1.7, duration: 4.1, size: 1 },
  { x: 91.9, y: 35.3, delay: 2.2, duration: 3.5, size: 1 },
  { x: 98.5, y: 89.0, delay: 0.4, duration: 2.6, size: 2 },
  { x: 4.1, y: 74.7, delay: 1.5, duration: 3.9, size: 1 },
  { x: 10.6, y: 20.4, delay: 2.0, duration: 4.4, size: 1 },
  { x: 17.2, y: 96.1, delay: 0.8, duration: 3.1, size: 2 },
  { x: 23.8, y: 49.8, delay: 1.3, duration: 2.9, size: 1 },
  { x: 30.3, y: 77.5, delay: 2.9, duration: 3.7, size: 1 },
  { x: 36.9, y: 3.2, delay: 0.6, duration: 4.2, size: 1 },
  { x: 43.5, y: 27.9, delay: 1.8, duration: 3.4, size: 2 },
  { x: 50.0, y: 92.6, delay: 0.2, duration: 2.7, size: 1 },
  { x: 56.6, y: 66.3, delay: 2.5, duration: 4.0, size: 1 },
  { x: 63.2, y: 44.0, delay: 1.1, duration: 3.6, size: 2 },
  { x: 69.7, y: 18.7, delay: 0.0, duration: 2.5, size: 1 },
  { x: 76.3, y: 55.4, delay: 2.3, duration: 3.8, size: 1 },
  { x: 82.9, y: 91.1, delay: 1.6, duration: 4.3, size: 1 },
  { x: 89.4, y: 6.8, delay: 0.9, duration: 3.0, size: 2 },
  { x: 96.0, y: 38.5, delay: 1.4, duration: 4.6, size: 1 },
  { x: 2.5, y: 63.2, delay: 2.7, duration: 2.4, size: 1 },
  { x: 9.1, y: 29.9, delay: 0.5, duration: 3.2, size: 2 },
  { x: 15.6, y: 85.6, delay: 1.2, duration: 2.8, size: 1 },
  { x: 22.2, y: 9.3, delay: 0.1, duration: 4.1, size: 1 },
  { x: 28.8, y: 40.0, delay: 2.1, duration: 3.5, size: 1 },
  { x: 35.3, y: 73.7, delay: 1.0, duration: 2.6, size: 2 },
  { x: 41.9, y: 97.4, delay: 0.6, duration: 3.9, size: 1 },
  { x: 48.5, y: 31.1, delay: 2.8, duration: 4.4, size: 1 },
  { x: 55.0, y: 56.8, delay: 1.9, duration: 3.1, size: 2 },
  { x: 61.6, y: 82.5, delay: 0.4, duration: 2.9, size: 1 },
  { x: 68.2, y: 14.2, delay: 1.7, duration: 3.7, size: 1 },
  { x: 74.7, y: 50.9, delay: 2.4, duration: 4.2, size: 1 },
  { x: 81.3, y: 26.6, delay: 0.3, duration: 3.4, size: 2 },
  { x: 87.9, y: 70.3, delay: 1.5, duration: 2.7, size: 1 },
  { x: 94.4, y: 94.0, delay: 2.2, duration: 4.0, size: 1 },
  { x: 0.9, y: 44.7, delay: 0.7, duration: 3.6, size: 2 },
  { x: 7.5, y: 69.4, delay: 1.3, duration: 2.5, size: 1 },
  { x: 14.0, y: 93.1, delay: 2.6, duration: 3.8, size: 1 },
  { x: 20.6, y: 2.8, delay: 0.0, duration: 4.3, size: 1 },
  { x: 27.2, y: 36.5, delay: 2.0, duration: 3.0, size: 2 },
  { x: 33.7, y: 66.2, delay: 1.1, duration: 4.6, size: 1 },
  { x: 40.3, y: 90.9, delay: 0.8, duration: 2.4, size: 1 },
  { x: 46.9, y: 15.6, delay: 1.6, duration: 3.2, size: 2 },
  { x: 53.4, y: 89.3, delay: 2.9, duration: 2.8, size: 1 },
  { x: 60.0, y: 42.0, delay: 0.5, duration: 4.1, size: 1 },
  { x: 66.6, y: 7.7, delay: 1.8, duration: 3.5, size: 1 },
  { x: 73.1, y: 48.4, delay: 0.2, duration: 2.6, size: 2 },
  { x: 79.7, y: 95.1, delay: 2.5, duration: 3.9, size: 1 },
  { x: 86.3, y: 59.8, delay: 1.4, duration: 4.4, size: 1 },
  { x: 92.8, y: 21.5, delay: 0.1, duration: 3.1, size: 2 },
  { x: 99.4, y: 76.2, delay: 2.3, duration: 2.9, size: 1 },
  { x: 5.9, y: 33.9, delay: 1.0, duration: 3.7, size: 1 },
];

// Inline Spartan Helmet SVG component
function SpartanHelmetSVG({ size = 280 }: { size?: number }) {
  const id = `helmet-${size}`;
  return (
    <svg
      viewBox="0 0 200 240"
      width={size}
      height={size * 1.2}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Spartan MJOLNIR Helmet"
      style={{ filter: 'drop-shadow(0 0 18px #00d4ff88)' }}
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
        <linearGradient id={`${id}-highlight`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.3" />
          <stop offset="50%" stopColor="#00d4ff" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#00d4ff" stopOpacity="0.3" />
        </linearGradient>
        <filter id={`${id}-glow`}>
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`${id}-visor-glow`}>
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer helmet shell */}
      <path
        d="M100 8 C60 8, 28 32, 24 72 L20 148 C20 168, 32 184, 52 192 L60 220 L140 220 L148 192 C168 184, 180 168, 180 148 L176 72 C172 32, 140 8, 100 8 Z"
        fill={`url(#${id}-body)`}
        stroke="#00d4ff"
        strokeWidth="1.5"
        filter={`url(#${id}-glow)`}
      />

      {/* Top ridge / centerline */}
      <path
        d="M100 8 L100 90"
        stroke="#00d4ff"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Crown plates left */}
      <path
        d="M100 10 C80 10, 55 20, 42 40"
        stroke="#00d4ff"
        strokeWidth="1"
        fill="none"
        opacity="0.5"
      />
      {/* Crown plates right */}
      <path
        d="M100 10 C120 10, 145 20, 158 40"
        stroke="#00d4ff"
        strokeWidth="1"
        fill="none"
        opacity="0.5"
      />

      {/* Left side vent */}
      <rect x="22" y="100" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.4" />
      <rect x="22" y="112" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.3" />
      <rect x="22" y="124" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.2" />

      {/* Right side vent */}
      <rect x="168" y="100" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.4" />
      <rect x="168" y="112" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.3" />
      <rect x="168" y="124" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.2" />

      {/* Visor — trapezoidal amber/gold shape */}
      <path
        d="M56 72 C56 64, 62 58, 72 56 L128 56 C138 56, 144 62, 144 72 L142 100 C142 108, 136 114, 126 116 L74 116 C64 116, 58 110, 58 100 Z"
        fill={`url(#${id}-visor)`}
        filter={`url(#${id}-visor-glow)`}
        opacity="0.95"
      />

      {/* Visor inner glow */}
      <path
        d="M62 76 C62 70, 67 66, 75 64 L125 64 C133 64, 138 68, 138 74 L136 96 C136 102, 131 106, 123 108 L77 108 C69 108, 64 104, 64 98 Z"
        fill="none"
        stroke="#fff8b0"
        strokeWidth="1"
        opacity="0.5"
      />

      {/* Highlight overlay */}
      <path
        d="M100 8 C60 8, 28 32, 24 72 L20 148 C20 168, 32 184, 52 192 L60 220 L140 220 L148 192 C168 184, 180 168, 180 148 L176 72 C172 32, 140 8, 100 8 Z"
        fill={`url(#${id}-highlight)`}
        opacity="0.3"
      />

      {/* Bottom chin guard */}
      <path
        d="M60 192 C60 210, 70 220, 100 220 C130 220, 140 210, 140 192"
        stroke="#00d4ff"
        strokeWidth="1"
        fill="#0f1f08"
        opacity="0.8"
      />

      {/* Chin detail lines */}
      <line x1="80" y1="200" x2="120" y2="200" stroke="#00d4ff" strokeWidth="0.5" opacity="0.4" />
      <line x1="85" y1="208" x2="115" y2="208" stroke="#00d4ff" strokeWidth="0.5" opacity="0.3" />
    </svg>
  );
}

export default function HeroSection({
  onScrollToApp,
  onScrollTo3D,
}: {
  onScrollToApp: () => void;
  onScrollTo3D: () => void;
}) {
  const stars = useMemo(() => STAR_DATA, []);

  return (
    <section
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        overflow: 'hidden',
        background: 'radial-gradient(ellipse at center, #0a1628 0%, #05101e 50%, #020408 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Star field */}
      {stars.map((star, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            borderRadius: '50%',
            background: '#ffffff',
            animation: `twinkle ${star.duration}s ${star.delay}s ease-in-out infinite`,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Background glow ring behind helmet */}
      <div
        style={{
          position: 'absolute',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)',
          boxShadow: '0 0 120px 40px rgba(0,212,255,0.06)',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -60%)',
          pointerEvents: 'none',
          animation: 'glow-pulse 4s ease-in-out infinite',
        }}
      />

      {/* Helmet */}
      <div style={{ position: 'relative', zIndex: 2, marginBottom: '8px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <SpartanHelmetSVG size={280} />
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 24px',
          maxWidth: '800px',
        }}
      >
        {/* Badge */}
        <div
          style={{
            fontFamily: 'var(--font-geist-mono)',
            fontSize: '0.65rem',
            color: '#00d4ff',
            letterSpacing: '0.3em',
            border: '1px solid #00d4ff55',
            padding: '4px 12px',
            borderRadius: '2px',
            marginBottom: '20px',
            background: 'rgba(0,212,255,0.05)',
          }}
        >
          ◈ UNSC TACTICAL INTERFACE v4.0
        </div>

        {/* Main title */}
        <div style={{ marginBottom: '16px', lineHeight: 1.1 }}>
          <div
            style={{
              fontFamily: 'var(--font-geist-mono)',
              fontWeight: 900,
              fontSize: 'clamp(2.5rem, 7vw, 6rem)',
              color: '#ffffff',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}
          >
            SPARTAN //
          </div>
          <div
            style={{
              fontFamily: 'var(--font-geist-mono)',
              fontWeight: 900,
              fontSize: 'clamp(3rem, 8vw, 7rem)',
              color: '#00d4ff',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              textShadow: '0 0 40px rgba(0,212,255,0.8), 0 0 80px rgba(0,212,255,0.4)',
              lineHeight: 1,
            }}
          >
            CORTANA
          </div>
          <div
            style={{
              fontFamily: 'var(--font-geist-mono)',
              fontWeight: 400,
              fontSize: 'clamp(0.9rem, 2.5vw, 2rem)',
              color: '#6b7280',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              marginTop: '8px',
            }}
          >
            TACTICAL BENCHMARK
          </div>
        </div>

        {/* Subtitle */}
        <p
          style={{
            fontFamily: 'var(--font-geist-mono)',
            fontSize: '0.8rem',
            color: '#9ca3af',
            maxWidth: '500px',
            marginBottom: '32px',
            lineHeight: 1.6,
          }}
        >
          Evalúa. Compara. Domina. — Benchmarking de IAs en escenarios de combate Covenant.
        </p>

        {/* CTA Buttons */}
        <div
          style={{
            display: 'flex',
            gap: '16px',
            flexWrap: 'wrap',
            justifyContent: 'center',
            marginBottom: '24px',
          }}
        >
          <button
            onClick={onScrollToApp}
            style={{
              fontFamily: 'var(--font-geist-mono)',
              fontWeight: 700,
              fontSize: '0.9rem',
              letterSpacing: '0.1em',
              background: '#00d4ff',
              color: '#000000',
              border: 'none',
              padding: '14px 32px',
              borderRadius: '4px',
              cursor: 'pointer',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.05)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 30px rgba(0,212,255,0.6), 0 0 60px rgba(0,212,255,0.3)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
            }}
          >
            ⚔ INICIAR MISIÓN
          </button>
          <button
            onClick={onScrollTo3D}
            style={{
              fontFamily: 'var(--font-geist-mono)',
              fontWeight: 700,
              fontSize: '0.9rem',
              letterSpacing: '0.1em',
              background: 'transparent',
              color: '#00d4ff',
              border: '1px solid #00d4ff',
              padding: '14px 32px',
              borderRadius: '4px',
              cursor: 'pointer',
              transition: 'background 0.2s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,212,255,0.1)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            }}
          >
            🔮 VER ARENA 3D
          </button>
        </div>

        {/* Stats row */}
        <div
          style={{
            fontFamily: 'var(--font-geist-mono)',
            fontSize: '0.65rem',
            color: '#6b7280',
            letterSpacing: '0.15em',
            marginBottom: '40px',
          }}
        >
          16 MODELOS DE IA &nbsp;·&nbsp; 3 OLEADAS TÁCTICAS &nbsp;·&nbsp; SPARTAN INDEX™ &nbsp;·&nbsp; STREAMING EN VIVO
        </div>

        {/* Scroll indicator */}
        <button
          onClick={onScrollToApp}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'var(--font-geist-mono)',
            fontSize: '0.7rem',
            color: '#4b5563',
            letterSpacing: '0.2em',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            animation: 'bounce-down 2s ease-in-out infinite',
          }}
        >
          <span>▼ DESPLEGAR HUD</span>
        </button>
      </div>

      {/* Bottom fade */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '30%',
          background: 'linear-gradient(to bottom, transparent, #0a1628)',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      />
    </section>
  );
}
