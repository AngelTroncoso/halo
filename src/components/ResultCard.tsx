'use client';

import { useState } from 'react';
import type { ModelResult } from '@/types';

interface ResultCardProps {
  result: ModelResult;
  rank: number;
  badges: string[];
}

function scoreColor(score: number): string {
  const r = Math.round(255 * (1 - score / 100));
  const g = Math.round(200 * (score / 100));
  return `rgb(${r}, ${g}, 50)`;
}

function latencyColor(ms: number): string {
  if (ms < 2000) return '#4ade80';
  if (ms <= 5000) return '#f59e0b';
  return '#ef4444';
}

function formatLatency(ms: number): string {
  return `${(ms / 1000).toFixed(3)}s`;
}

function formatCost(cost: number | null): string {
  if (cost === null) return 'N/A';
  return `$${cost.toFixed(6)}`;
}

export default function ResultCard({ result, rank, badges }: ResultCardProps) {
  const [showResponse, setShowResponse] = useState(false);

  if (result.error) {
    return (
      <div
        className="rounded border p-4 space-y-2"
        style={{ background: 'var(--color-surface)', borderColor: 'var(--color-danger)' }}
      >
        <div className="flex items-center gap-2">
          <span
            className="font-mono text-xs rounded px-2 py-0.5"
            style={{ background: 'var(--color-danger)', color: 'white' }}
          >
            #{rank}
          </span>
          <span className="font-mono text-sm" style={{ color: 'var(--color-accent)' }}>
            {result.callsign}
          </span>
        </div>
        <div className="font-mono text-xs" style={{ color: 'var(--color-danger)' }}>
          ERROR: {result.error}
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded border p-4 space-y-3"
      style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className="font-mono text-xs rounded px-2 py-0.5"
          style={{ background: 'var(--color-accent)', color: '#000' }}
        >
          #{rank}
        </span>
        <span className="font-mono font-bold" style={{ color: 'var(--color-accent)' }}>
          {result.callsign}
        </span>
        {badges.map((badge) => (
          <span
            key={badge}
            className="font-mono text-xs rounded-full px-2 py-0.5"
            style={{
              background:
                badge === 'FASTEST'
                  ? 'rgba(74,222,128,0.15)'
                  : badge === 'BEST TACTICAL'
                  ? 'rgba(0,212,255,0.15)'
                  : 'rgba(245,158,11,0.15)',
              color:
                badge === 'FASTEST'
                  ? '#4ade80'
                  : badge === 'BEST TACTICAL'
                  ? 'var(--color-accent)'
                  : 'var(--color-warn)',
              border: `1px solid ${
                badge === 'FASTEST' ? '#4ade80' : badge === 'BEST TACTICAL' ? 'var(--color-accent)' : 'var(--color-warn)'
              }`,
            }}
          >
            {badge}
          </span>
        ))}
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-2 text-xs font-mono">
        <div>
          <div style={{ color: '#6b7280' }}>LATENCY</div>
          <div style={{ color: latencyColor(result.latencyMs) }}>{formatLatency(result.latencyMs)}</div>
        </div>
        <div>
          <div style={{ color: '#6b7280' }}>TOKENS</div>
          <div style={{ color: '#d1d5db' }}>
            IN: {result.promptTokens} | OUT: {result.completionTokens}
          </div>
        </div>
        <div>
          <div style={{ color: '#6b7280' }}>COST</div>
          <div style={{ color: '#d1d5db' }}>{formatCost(result.estimatedCostUsd)}</div>
        </div>
      </div>

      {/* Quality Score */}
      <div>
        <div className="flex justify-between text-xs font-mono mb-1">
          <span style={{ color: '#6b7280' }}>QUALITY SCORE</span>
          <span style={{ color: scoreColor(result.qualityScore) }}>{result.qualityScore}/100</span>
        </div>
        <div className="w-full h-2 rounded" style={{ background: '#1e3a5f' }}>
          <div
            className="h-2 rounded transition-all"
            style={{ width: `${result.qualityScore}%`, background: scoreColor(result.qualityScore) }}
          />
        </div>
      </div>

      {/* Tactical Fields */}
      <div
        className="rounded p-3 space-y-1 text-xs font-mono"
        style={{ background: 'var(--color-surface-2)', border: '1px solid #1e3a5f' }}
      >
        <div className="mb-1" style={{ color: 'var(--color-accent)', fontSize: '0.65rem', letterSpacing: '0.1em' }}>
          TACTICAL ANALYSIS
        </div>
        <div>
          <span style={{ color: '#6b7280' }}>THREAT PRIORITY: </span>
          {result.tacticalFields.threatPriority !== null ? (
            <span style={{ color: 'var(--color-warn)' }}>{result.tacticalFields.threatPriority}/10</span>
          ) : (
            <span style={{ color: '#4b5563' }}>NOT DETECTED</span>
          )}
        </div>
        <div>
          <span style={{ color: '#6b7280' }}>RECOMMENDED WEAPON: </span>
          {result.tacticalFields.recommendedWeapon !== null ? (
            <span style={{ color: 'white' }}>{result.tacticalFields.recommendedWeapon}</span>
          ) : (
            <span style={{ color: '#4b5563' }}>NOT DETECTED</span>
          )}
        </div>
        <div>
          <span style={{ color: '#6b7280' }}>COVER PROTOCOL: </span>
          {result.tacticalFields.coverProtocol !== null ? (
            <span style={{ color: 'white' }}>{result.tacticalFields.coverProtocol}</span>
          ) : (
            <span style={{ color: '#4b5563' }}>NOT DETECTED</span>
          )}
        </div>
        <div>
          <span style={{ color: '#6b7280' }}>CONFIDENCE LEVEL: </span>
          {result.tacticalFields.confidenceLevel !== null ? (
            <span style={{ color: '#4ade80' }}>{result.tacticalFields.confidenceLevel}%</span>
          ) : (
            <span style={{ color: '#4b5563' }}>NOT DETECTED</span>
          )}
        </div>
      </div>

      {/* Response Toggle */}
      <div>
        <button
          onClick={() => setShowResponse((v) => !v)}
          className="font-mono text-xs hover:opacity-80 transition-opacity"
          style={{ color: 'var(--color-accent-2)' }}
        >
          {showResponse ? 'HIDE RESPONSE ▴' : 'SHOW RESPONSE ▾'}
        </button>
        {showResponse && (
          <div
            className="mt-2 rounded p-3 font-mono text-xs overflow-y-auto"
            style={{
              background: 'var(--color-surface-2)',
              border: '1px solid #1e3a5f',
              maxHeight: '200px',
              color: '#d1d5db',
              whiteSpace: 'pre-wrap',
            }}
          >
            {result.responseText}
          </div>
        )}
      </div>
    </div>
  );
}
