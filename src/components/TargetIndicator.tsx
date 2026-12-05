'use client';

import type { TargetState } from '@/types';

interface TargetIndicatorProps {
  state: TargetState;
  ttftMs: number | null;
  totalMs: number | null;
}

export default function TargetIndicator({ state, ttftMs, totalMs }: TargetIndicatorProps) {
  if (state === 'LOCKED') {
    return (
      <div className="flex items-center gap-2">
        <span
          style={{
            color: '#f59e0b',
            fontSize: '1.1rem',
            animation: 'pulse 1s infinite',
            display: 'inline-block',
          }}
          title="Awaiting first token"
        >
          ⊕
        </span>
        <span className="font-mono text-xs" style={{ color: '#f59e0b' }}>
          LOCKED — AWAITING
        </span>
      </div>
    );
  }

  if (state === 'IMPACT') {
    return (
      <div className="flex items-center gap-2">
        <span
          style={{
            color: '#ef4444',
            fontSize: '1.1rem',
            animation: 'flash 0.3s infinite',
            display: 'inline-block',
          }}
          title="First token received"
        >
          ✦
        </span>
        <span className="font-mono text-xs" style={{ color: '#ef4444' }}>
          IMPACT
        </span>
        {ttftMs !== null && (
          <span className="font-mono text-xs" style={{ color: '#fca5a5' }}>
            ⚡ {ttftMs}ms first impact
          </span>
        )}
      </div>
    );
  }

  if (state === 'NEUTRALIZED') {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        <span
          style={{ color: '#4ade80', fontSize: '1.1rem' }}
          title="Response complete"
        >
          ✓
        </span>
        <span className="font-mono text-xs" style={{ color: '#4ade80' }}>
          NEUTRALIZED
        </span>
        {ttftMs !== null && (
          <span className="font-mono text-xs" style={{ color: '#86efac' }}>
            ⚡ {ttftMs}ms first impact
          </span>
        )}
        {totalMs !== null && (
          <span className="font-mono text-xs" style={{ color: '#86efac' }}>
            ☠ {totalMs}ms neutralized
          </span>
        )}
      </div>
    );
  }

  // MIA
  return (
    <div className="flex items-center gap-2">
      <span style={{ color: '#ef4444', fontSize: '1.1rem' }}>✗</span>
      <span className="font-mono text-xs" style={{ color: '#ef4444' }}>
        MIA — SIGNAL LOST
      </span>
    </div>
  );
}
