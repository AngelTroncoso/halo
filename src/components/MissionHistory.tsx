'use client';

import { useState, useEffect } from 'react';
import type { BenchmarkRun } from '@/types';

const STORAGE_KEY = 'spartan_benchmark_history';

interface MissionHistoryProps {
  onReplay?: (run: BenchmarkRun) => void;
}

export default function MissionHistory({ onReplay }: MissionHistoryProps) {
  const [history, setHistory] = useState<BenchmarkRun[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setHistory(JSON.parse(raw) as BenchmarkRun[]);
      }
    } catch {
      setHistory([]);
    }
  }, []);

  function exportJson() {
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spartan_history.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportCsv() {
    const rows: string[] = [
      'timestamp,scenarioName,modelId,callsign,waveIndex,latencyMs,ttftMs,qualityScore,spartanIndex,linkStatus,estimatedCostUsd,hallucinationPenalties',
    ];
    for (const run of history) {
      for (const result of run.results) {
        if (result.waveResults && result.waveResults.length > 0) {
          for (const wave of result.waveResults) {
            rows.push(
              [
                run.timestamp,
                `"${run.scenarioName.replace(/"/g, '""')}"`,
                result.modelId,
                result.callsign,
                wave.waveIndex + 1,
                wave.latencyMs,
                wave.ttftMs ?? '',
                wave.qualityScore,
                result.spartanIndex,
                result.linkStatus ?? 'ONLINE',
                wave.estimatedCostUsd ?? '',
                wave.hallucinationPenalties.length,
              ].join(',')
            );
          }
        } else {
          rows.push(
            [
              run.timestamp,
              `"${run.scenarioName.replace(/"/g, '""')}"`,
              result.modelId,
              result.callsign,
              1,
              result.latencyMs,
              result.ttftMs ?? '',
              result.qualityScore,
              result.spartanIndex,
              result.linkStatus ?? 'ONLINE',
              result.estimatedCostUsd ?? '',
              result.hallucinationPenalties?.length ?? 0,
            ].join(',')
          );
        }
      }
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spartan_history.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function clearHistory() {
    if (window.confirm('Clear all mission history? This cannot be undone.')) {
      localStorage.removeItem(STORAGE_KEY);
      setHistory([]);
    }
  }

  if (history.length === 0) {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div
          className="font-mono text-xs tracking-widest pb-2"
          style={{ color: 'var(--color-accent)', borderBottom: '1px solid #1e3a5f' }}
        >
          ◫ ARCHIVO TÁCTICO — SIN DATOS
        </div>
        <div className="font-mono text-sm text-center py-8" style={{ color: '#4b5563' }}>
          NO MISSION DATA RECORDED
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* ARCHIVO TÁCTICO header */}
      <div
        className="font-mono text-xs tracking-widest pb-2"
        style={{ color: 'var(--color-accent)', borderBottom: '1px solid #1e3a5f' }}
      >
        ◫ ARCHIVO TÁCTICO — {history.length} MISIONES
      </div>

      {/* Action buttons — UNSC style */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={exportJson}
          className="font-mono text-xs px-3 py-1.5 rounded hover:opacity-80 transition-opacity"
          style={{
            border: '1px solid var(--color-accent)',
            color: 'var(--color-accent)',
            background: 'rgba(0,212,255,0.08)',
            letterSpacing: '0.08em',
          }}
        >
          [ EXPORT JSON ]
        </button>
        <button
          onClick={exportCsv}
          className="font-mono text-xs px-3 py-1.5 rounded hover:opacity-80 transition-opacity"
          style={{
            border: '1px solid var(--color-accent-2)',
            color: 'var(--color-accent-2)',
            background: 'rgba(59,130,246,0.08)',
            letterSpacing: '0.08em',
          }}
        >
          [ EXPORT CSV ]
        </button>
        <button
          onClick={clearHistory}
          className="font-mono text-xs px-3 py-1.5 rounded hover:opacity-80 transition-opacity"
          style={{
            border: '1px solid var(--color-danger)',
            color: 'var(--color-danger)',
            background: 'rgba(239,68,68,0.08)',
            letterSpacing: '0.08em',
          }}
        >
          [ CLEAR HISTORY ]
        </button>
      </div>

      {/* Mission log entries */}
      <div className="space-y-2">
        {history
          .slice()
          .reverse()
          .map((run, idx) => {
            const topScorer =
              run.results.length > 0
                ? run.results.reduce((best, r) =>
                    r.spartanIndex > (best?.spartanIndex ?? -1) ? r : best
                  , run.results[0])
                : null;
            const hasWaves = run.results.some(
              (r) => r.waveResults && r.waveResults.length > 1
            );
            const ts = new Date(run.timestamp);
            const timeStr = ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const dateStr = ts.toLocaleDateString([], { month: '2-digit', day: '2-digit' });
            return (
              <div
                key={run.id}
                className="rounded border p-3 space-y-1 relative"
                style={{
                  background: 'var(--color-surface)',
                  borderColor: '#1e3a5f',
                  borderLeftWidth: '2px',
                  borderLeftColor: 'var(--color-accent)',
                }}
              >
                {/* Entry index */}
                <span
                  className="absolute top-2 right-2 font-mono"
                  style={{ fontSize: '0.55rem', color: '#374151', letterSpacing: '0.08em' }}
                >
                  LOG #{String(history.length - idx).padStart(3, '0')}
                </span>

                <div className="flex items-center gap-4">
                  {/* Timestamp column */}
                  <div className="font-mono text-xs" style={{ color: '#4b5563', minWidth: '72px' }}>
                    <div style={{ color: '#6b7280' }}>{dateStr}</div>
                    <div>{timeStr}</div>
                  </div>
                  {/* Mission name */}
                  <span className="font-mono text-xs font-bold" style={{ color: 'var(--color-accent)' }}>
                    {run.scenarioName}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="font-mono text-xs" style={{ color: '#9ca3af' }}>
                    {run.modelsUsed.length} units deployed
                    {hasWaves ? ' · 3-wave mission' : ''}
                    {topScorer && (
                      <>
                        {' · MVP: '}
                        <span style={{ color: '#a855f7' }}>
                          {topScorer.callsign} (SI:{topScorer.spartanIndex})
                        </span>
                      </>
                    )}
                  </div>
                  {onReplay && (
                    <button
                      onClick={() => onReplay(run)}
                      className="font-mono text-xs px-2 py-0.5 rounded border hover:opacity-80 transition-opacity flex-shrink-0"
                      style={{
                        borderColor: '#00d4ff',
                        color: '#00d4ff',
                        background: 'rgba(0,212,255,0.08)',
                        letterSpacing: '0.05em',
                      }}
                    >
                      ▶ REPLAY
                    </button>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
