'use client';

import { useState, useEffect } from 'react';
import type { BenchmarkRun } from '@/types';

const STORAGE_KEY = 'spartan_benchmark_history';

export default function MissionHistory() {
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
      'timestamp,scenarioName,modelId,latencyMs,qualityScore,estimatedCostUsd',
    ];
    for (const run of history) {
      for (const result of run.results) {
        rows.push(
          [
            run.timestamp,
            `"${run.scenarioName.replace(/"/g, '""')}"`,
            result.modelId,
            result.latencyMs,
            result.qualityScore,
            result.estimatedCostUsd ?? '',
          ].join(',')
        );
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
        <div className="font-mono text-sm text-center py-8" style={{ color: '#4b5563' }}>
          NO MISSION DATA RECORDED
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={exportJson}
          className="font-mono text-xs px-3 py-1.5 rounded border hover:opacity-80 transition-opacity"
          style={{ borderColor: 'var(--color-accent)', color: 'var(--color-accent)', background: 'rgba(0,212,255,0.08)' }}
        >
          EXPORT JSON
        </button>
        <button
          onClick={exportCsv}
          className="font-mono text-xs px-3 py-1.5 rounded border hover:opacity-80 transition-opacity"
          style={{ borderColor: 'var(--color-accent-2)', color: 'var(--color-accent-2)', background: 'rgba(59,130,246,0.08)' }}
        >
          EXPORT CSV
        </button>
        <button
          onClick={clearHistory}
          className="font-mono text-xs px-3 py-1.5 rounded border hover:opacity-80 transition-opacity"
          style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)', background: 'rgba(239,68,68,0.08)' }}
        >
          CLEAR HISTORY
        </button>
      </div>

      <div className="space-y-2">
        {history
          .slice()
          .reverse()
          .map((run) => {
            const topScorer = run.results.reduce(
              (best, r) => (r.qualityScore > (best?.qualityScore ?? -1) ? r : best),
              run.results[0]
            );
            return (
              <div
                key={run.id}
                className="rounded border p-3 space-y-1"
                style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f' }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs" style={{ color: 'var(--color-accent)' }}>
                    {run.scenarioName}
                  </span>
                  <span className="font-mono text-xs" style={{ color: '#6b7280' }}>
                    {new Date(run.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="font-mono text-xs" style={{ color: '#9ca3af' }}>
                  {run.modelsUsed.length} units deployed
                  {topScorer && ` · Top: ${topScorer.callsign} (${topScorer.qualityScore}pts)`}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
