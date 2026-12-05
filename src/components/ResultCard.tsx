'use client';

import { useState } from 'react';
import TargetIndicator from '@/components/TargetIndicator';
import type { ModelResult, TargetState, LinkStatus } from '@/types';

interface ResultCardProps {
  result: ModelResult;
  rank: number;
  badges: string[];
  isMvp?: boolean;
  liveText?: string;
  liveElapsedMs?: number;
  ttftMs?: number | null;
  targetState?: TargetState;
}

function scoreColor(score: number): string {
  if (score >= 80) return '#4ade80';
  if (score >= 50) return '#f59e0b';
  return '#ef4444';
}

function latencyColor(ms: number): string {
  if (ms < 3000) return '#4ade80';
  if (ms < 8000) return '#f59e0b';
  return '#ef4444';
}

function formatLatency(ms: number): string {
  return `${(ms / 1000).toFixed(3)}s`;
}

function formatCost(cost: number | null): string {
  if (cost === null) return 'N/A';
  return `$${cost.toFixed(6)}`;
}

function linkStatusStyle(status: LinkStatus): { color: string; bg: string; border: string; animate?: string } {
  switch (status) {
    case 'ONLINE':
      return { color: '#4ade80', bg: 'rgba(74,222,128,0.1)', border: '#4ade80' };
    case 'DEGRADED':
      return { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: '#f59e0b' };
    case 'RATE_LIMITED':
      return { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: '#f59e0b' };
    case 'TIMEOUT':
      return { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: '#ef4444', animate: 'mia-shake 0.5s ease-in-out 3' };
    case 'MIA':
      return { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: '#ef4444', animate: 'mia-shake 0.5s ease-in-out 3' };
  }
}

/** Rank-based left-border color */
function rankBorderColor(rank: number, isMvp: boolean): string {
  if (isMvp) return '#ffd700';
  if (rank === 1) return '#00d4ff';
  return '#3b82f6';
}

export default function ResultCard({
  result,
  rank,
  badges,
  isMvp = false,
  liveText,
  liveElapsedMs,
  ttftMs: liveTtft,
  targetState,
}: ResultCardProps) {
  const [showResponse, setShowResponse] = useState(false);
  const [activeWave, setActiveWave] = useState(0);

  const isStreaming = liveText !== undefined;
  const displayText = isStreaming ? liveText : result.responseText;
  const displayTtft = liveTtft !== undefined ? liveTtft : result.ttftMs;
  const displayTotal = isStreaming ? (liveElapsedMs ?? null) : result.latencyMs;

  const statusStyle = linkStatusStyle(result.linkStatus ?? 'ONLINE');

  const resolvedTargetState: TargetState = (() => {
    if (targetState !== undefined) return targetState;
    if (result.error) return 'MIA';
    return 'NEUTRALIZED';
  })();

  const borderColor = rankBorderColor(rank, isMvp);

  if (result.error && !isStreaming) {
    return (
      <div
        className="rounded border p-4 space-y-2 relative overflow-hidden"
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-danger)',
          borderLeftWidth: '3px',
          borderLeftColor: 'var(--color-danger)',
        }}
      >
        {/* Rank watermark */}
        <div
          className="absolute top-1 right-2 font-mono font-bold pointer-events-none select-none"
          style={{ fontSize: '3rem', color: 'rgba(239,68,68,0.06)', lineHeight: 1 }}
        >
          #{rank}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="font-mono text-xs rounded px-2 py-0.5"
            style={{ background: 'var(--color-danger)', color: 'white' }}
          >
            #{rank}
          </span>
          <span className="font-mono text-sm" style={{ color: 'var(--color-accent)' }}>
            {result.callsign}
          </span>
          <span
            className="font-mono text-xs rounded px-2 py-0.5"
            style={{
              background: statusStyle.bg,
              color: statusStyle.color,
              border: `1px solid ${statusStyle.border}`,
              animation: statusStyle.animate,
            }}
          >
            {result.linkStatus ?? 'MIA'}
          </span>
        </div>
        <TargetIndicator state="MIA" ttftMs={null} totalMs={null} />
        <div className="font-mono text-xs" style={{ color: 'var(--color-danger)' }}>
          ERROR: {result.error}
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded border p-4 space-y-3 relative overflow-hidden"
      style={{
        background: 'var(--color-surface)',
        borderColor: isMvp ? '#ffd700' : '#1e3a5f',
        borderLeftWidth: '3px',
        borderLeftColor: borderColor,
        boxShadow: isMvp
          ? '0 0 30px rgba(255,215,0,0.2)'
          : undefined,
        animation: isMvp ? 'mvp-pulse 3s ease-in-out infinite' : undefined,
      }}
    >
      {/* Rank watermark */}
      <div
        className="absolute top-1 right-3 font-mono font-bold pointer-events-none select-none"
        style={{ fontSize: '3rem', color: `rgba(0,212,255,0.06)`, lineHeight: 1 }}
      >
        #{rank}
      </div>

      {/* Header */}
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className="font-mono text-xs rounded px-2 py-0.5"
          style={{ background: borderColor, color: '#000' }}
        >
          #{rank}
        </span>
        <span className="font-mono font-bold tracking-wider uppercase" style={{ color: 'var(--color-accent)' }}>
          {result.callsign}
        </span>
        {isMvp && (
          <span
            className="font-mono text-xs rounded-full px-2 py-0.5"
            style={{
              background: 'rgba(255,215,0,0.15)',
              color: '#ffd700',
              border: '1px solid #ffd700',
            }}
          >
            👑 MVP
          </span>
        )}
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
                badge === 'FASTEST'
                  ? '#4ade80'
                  : badge === 'BEST TACTICAL'
                  ? 'var(--color-accent)'
                  : 'var(--color-warn)'
              }`,
            }}
          >
            {badge}
          </span>
        ))}
        {/* Link status badge */}
        <span
          className="font-mono text-xs rounded px-2 py-0.5 ml-auto"
          style={{
            background: statusStyle.bg,
            color: statusStyle.color,
            border: `1px solid ${statusStyle.border}`,
            animation: statusStyle.animate,
          }}
        >
          {result.linkStatus === 'ONLINE' && (
            <span
              className="inline-block w-1.5 h-1.5 rounded-full mr-1"
              style={{ background: '#4ade80', animation: 'radar-ping 1.5s infinite', verticalAlign: 'middle' }}
            />
          )}
          {result.linkStatus ?? 'ONLINE'}
        </span>
      </div>

      {/* Target Indicator */}
      <TargetIndicator
        state={resolvedTargetState}
        ttftMs={displayTtft ?? null}
        totalMs={typeof displayTotal === 'number' ? displayTotal : null}
      />

      {isStreaming && liveElapsedMs !== undefined && (
        <div className="font-mono text-xs" style={{ color: '#f59e0b' }}>
          ⏱ {(liveElapsedMs / 1000).toFixed(1)}s elapsed
        </div>
      )}

      {/* Spartan Index */}
      {!isStreaming && (
        <div
          className="flex items-center gap-2 font-mono text-xs rounded px-3 py-2"
          style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.3)' }}
        >
          <span style={{ color: '#a855f7' }}>SPARTAN INDEX</span>
          <span className="font-bold" style={{ color: '#d8b4fe' }}>
            {result.spartanIndex}
          </span>
          <span style={{ color: '#6b7280' }}>/ 100</span>
        </div>
      )}

      {/* Metrics — HUD readout grid */}
      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        <div
          className="rounded p-2"
          style={{ background: 'var(--color-surface-2)', borderTop: '1px solid var(--color-accent)' }}
        >
          <div style={{ color: '#6b7280', fontSize: '0.6rem', letterSpacing: '0.08em' }}>LATENCY</div>
          <div style={{ color: latencyColor(result.latencyMs), fontWeight: 'bold' }}>
            {formatLatency(result.latencyMs)}
          </div>
        </div>
        <div
          className="rounded p-2"
          style={{ background: 'var(--color-surface-2)', borderTop: '1px solid var(--color-accent)' }}
        >
          <div style={{ color: '#6b7280', fontSize: '0.6rem', letterSpacing: '0.08em' }}>TTFT</div>
          <div style={{ color: '#4ade80', fontWeight: 'bold', animation: displayTtft ? 'radar-ping 2s ease-out 1' : undefined }}>
            {displayTtft !== null && displayTtft !== undefined ? `${displayTtft}ms` : 'N/A'}
          </div>
        </div>
        <div
          className="rounded p-2"
          style={{ background: 'var(--color-surface-2)', borderTop: '1px solid var(--color-accent)' }}
        >
          <div style={{ color: '#6b7280', fontSize: '0.6rem', letterSpacing: '0.08em' }}>TOKENS OUT</div>
          <div style={{ color: '#d1d5db', fontWeight: 'bold' }}>
            {result.completionTokens.toLocaleString()}
          </div>
        </div>
        <div
          className="rounded p-2"
          style={{ background: 'var(--color-surface-2)', borderTop: '1px solid var(--color-accent)' }}
        >
          <div style={{ color: '#6b7280', fontSize: '0.6rem', letterSpacing: '0.08em' }}>COST</div>
          <div style={{ color: '#d1d5db', fontWeight: 'bold' }}>
            {formatCost(result.estimatedCostUsd)}
          </div>
        </div>
      </div>

      {/* Quality Score bar */}
      <div>
        <div className="flex justify-between text-xs font-mono mb-1">
          <span style={{ color: '#6b7280' }}>QUALITY SCORE</span>
          <span style={{ color: scoreColor(result.qualityScore), fontWeight: 'bold' }}>
            {result.qualityScore}/100
          </span>
        </div>
        <div className="relative w-full h-2 rounded" style={{ background: '#1e3a5f' }}>
          <div
            className="h-2 rounded transition-all"
            style={{
              width: `${result.qualityScore}%`,
              background: `linear-gradient(90deg, ${scoreColor(result.qualityScore)}88, ${scoreColor(result.qualityScore)})`,
            }}
          />
          {/* Glowing endpoint */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
            style={{
              left: `calc(${result.qualityScore}% - 4px)`,
              background: scoreColor(result.qualityScore),
              boxShadow: `0 0 6px ${scoreColor(result.qualityScore)}`,
            }}
          />
        </div>
      </div>

      {/* Hallucination penalties */}
      {result.hallucinationPenalties && result.hallucinationPenalties.length > 0 && (
        <div
          className="rounded p-2 space-y-1 font-mono text-xs"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)' }}
        >
          <div style={{ color: '#ef4444' }}>⚠ HALLUCINATION PENALTIES</div>
          {result.hallucinationPenalties.map((p, i) => (
            <div key={i} style={{ color: '#fca5a5' }}>
              {p.penalty}pts — {p.detail}
            </div>
          ))}
        </div>
      )}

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

      {/* Wave results tabs */}
      {!isStreaming && result.waveResults && result.waveResults.length > 1 && (
        <div className="space-y-2">
          <div className="flex gap-1">
            {result.waveResults.map((w, i) => (
              <button
                key={i}
                onClick={() => setActiveWave(i)}
                className="font-mono text-xs px-2 py-1 rounded border transition-all"
                style={{
                  borderColor: activeWave === i ? 'var(--color-accent)' : '#1e3a5f',
                  color: activeWave === i ? 'var(--color-accent)' : '#6b7280',
                  background: activeWave === i ? 'rgba(0,212,255,0.08)' : 'transparent',
                }}
              >
                WAVE {i + 1}
              </button>
            ))}
          </div>
          {result.waveResults[activeWave] && (
            <div
              className="rounded p-3 font-mono text-xs space-y-1"
              style={{ background: 'var(--color-surface-2)', border: '1px solid #1e3a5f' }}
            >
              <div className="flex gap-4 mb-2">
                <span style={{ color: '#6b7280' }}>
                  Latency:{' '}
                  <span style={{ color: latencyColor(result.waveResults[activeWave].latencyMs) }}>
                    {formatLatency(result.waveResults[activeWave].latencyMs)}
                  </span>
                </span>
                {result.waveResults[activeWave].ttftMs !== null && (
                  <span style={{ color: '#6b7280' }}>
                    TTFT:{' '}
                    <span style={{ color: '#4ade80' }}>
                      {result.waveResults[activeWave].ttftMs}ms
                    </span>
                  </span>
                )}
              </div>
              <div
                className="overflow-y-auto"
                style={{ maxHeight: '150px', color: '#d1d5db', whiteSpace: 'pre-wrap' }}
              >
                {result.waveResults[activeWave].responseText}
              </div>
            </div>
          )}
        </div>
      )}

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
            {displayText}
          </div>
        )}
        {isStreaming && displayText && (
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
            {displayText}
            <span
              style={{
                display: 'inline-block',
                width: '6px',
                height: '12px',
                background: 'var(--color-accent)',
                marginLeft: '2px',
                animation: 'pulse 0.6s infinite',
                verticalAlign: 'middle',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
