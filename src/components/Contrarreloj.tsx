'use client';
import { useState, useEffect, useRef } from 'react';

interface ContrarrelojProps {
  enabled: boolean;
  duration: number;           // seconds
  running: boolean;           // true while mission is executing
  onExpire: () => void;
  onToggle: (enabled: boolean) => void;
  onDurationChange: (s: number) => void;
}

const PRESETS = [30, 60, 90];

export default function Contrarreloj({
  enabled,
  duration,
  running,
  onExpire,
  onToggle,
  onDurationChange,
}: ContrarrelojProps) {
  const [remaining, setRemaining] = useState(duration);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const expiredRef = useRef(false);

  // Reset when duration changes or mission starts
  useEffect(() => {
    setRemaining(duration);
    expiredRef.current = false;
  }, [duration, running]);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!enabled || !running) return;

    expiredRef.current = false;
    setRemaining(duration);

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          if (!expiredRef.current) {
            expiredRef.current = true;
            onExpire();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [enabled, running, duration, onExpire]);

  const pct = Math.round((remaining / duration) * 100);
  const isUrgent = remaining <= 10 && running && enabled;
  const isDead = remaining === 0 && running && enabled;

  if (!enabled) {
    return (
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs" style={{ color: '#4b5563' }}>⏱ CONTRARRELOJ:</span>
        <button
          onClick={() => onToggle(true)}
          className="font-mono text-xs px-2 py-1 rounded border hover:opacity-80"
          style={{ borderColor: '#f59e0b', color: '#f59e0b', background: 'rgba(245,158,11,0.08)' }}
        >
          ACTIVAR
        </button>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-3 px-3 py-2 rounded border"
      style={{
        borderColor: isDead ? '#ef4444' : isUrgent ? '#f59e0b' : '#1e3a5f',
        background: isDead ? 'rgba(239,68,68,0.08)' : isUrgent ? 'rgba(245,158,11,0.06)' : 'transparent',
        animation: isDead ? 'pulse 0.4s infinite' : undefined,
      }}
    >
      {/* Timer display */}
      <div
        className="font-mono font-bold"
        style={{
          color: isDead ? '#ef4444' : isUrgent ? '#f59e0b' : '#00d4ff',
          fontSize: '1.1rem',
          textShadow: isDead ? '0 0 10px rgba(239,68,68,0.6)' : undefined,
          minWidth: '2.5rem',
        }}
      >
        {isDead ? 'KIA' : String(Math.floor(remaining / 60)).padStart(2, '0') + ':' + String(remaining % 60).padStart(2, '0')}
      </div>

      {/* Progress bar */}
      <div style={{ width: '60px', height: '4px', background: '#1e3a5f', borderRadius: '2px', overflow: 'hidden' }}>
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: isDead ? '#ef4444' : isUrgent ? '#f59e0b' : '#00d4ff',
            borderRadius: '2px',
            transition: 'width 1s linear',
          }}
        />
      </div>

      {/* Preset buttons */}
      <div className="flex gap-1">
        {PRESETS.map((s) => (
          <button
            key={s}
            onClick={() => onDurationChange(s)}
            disabled={running}
            className="font-mono text-xs px-1.5 py-0.5 rounded border hover:opacity-80"
            style={{
              borderColor: duration === s ? '#f59e0b' : '#1e3a5f',
              color: duration === s ? '#f59e0b' : '#6b7280',
              fontSize: '0.6rem',
            }}
          >
            {s}s
          </button>
        ))}
      </div>

      <button
        onClick={() => onToggle(false)}
        className="font-mono text-xs hover:opacity-80"
        style={{ color: '#4b5563' }}
      >
        ✕
      </button>
    </div>
  );
}
