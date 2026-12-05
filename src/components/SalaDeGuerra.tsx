'use client';
import { useEffect, useState } from 'react';
import type { BenchmarkRun } from '@/types';

const STORAGE_KEY = 'spartan_benchmark_history';

const NAME_MAP: Record<string, string> = {
  'AMBUSH: Energy Shield Corridor': 'EMBOSCADA: Corredor de Escudos',
  'PERIMETER DEFENSE: Swarm + Sniper': 'DEFENSA PERIMETRAL: Enjambre + Francotirador',
  'EXTRACTION: Heavy Fire Zone': 'EXTRACCIÓN: Zona de Fuego Intenso',
  'INFILTRATION: Covenant Command Post': 'INFILTRACIÓN: Puesto de Mando',
  'Custom Scenario': 'Escenario Personalizado',
};

function localizedName(name: string): string {
  return NAME_MAP[name] ?? name;
}

function siColor(si: number): string {
  if (si >= 70) return '#fbbf24';
  if (si >= 50) return '#00d4ff';
  return '#6b7280';
}

export default function SalaDeGuerra() {
  const [recentRuns, setRecentRuns] = useState<BenchmarkRun[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const history = JSON.parse(raw) as BenchmarkRun[];
        setRecentRuns(history.slice(-5).reverse());
      }
    } catch { /* ignore */ }
  }, []);

  if (recentRuns.length === 0) return null;

  return (
    <div
      className="rounded border mt-6"
      style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f' }}
    >
      <div
        className="flex items-center justify-between px-4 py-2 border-b"
        style={{ borderColor: '#1e3a5f' }}
      >
        <h2 className="font-mono text-xs tracking-widest" style={{ color: '#00d4ff' }}>
          🗺 SALA DE GUERRA — ÚLTIMAS 5 MISIONES
        </h2>
        <span className="font-mono text-xs" style={{ color: '#4b5563' }}>
          {recentRuns.length} REGISTRO{recentRuns.length !== 1 ? 'S' : ''}
        </span>
      </div>

      <div className="grid gap-3 p-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
        {recentRuns.map((run) => {
          const mvp = run.results.reduce((a, b) =>
            (a.spartanIndex ?? 0) > (b.spartanIndex ?? 0) ? a : b
          , run.results[0]);
          const date = new Date(run.timestamp).toLocaleString('es', {
            day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
          });
          return (
            <div
              key={run.id}
              className="rounded border p-3"
              style={{
                background: 'var(--color-surface-2, #0d1b2a)',
                borderColor: '#1e3a5f',
                borderLeft: '3px solid #00d4ff44',
              }}
            >
              <div className="font-mono text-xs tracking-widest mb-1" style={{ color: '#00d4ff' }}>
                {localizedName(run.scenarioName).slice(0, 28)}
              </div>
              <div className="font-mono text-xs mb-2" style={{ color: '#6b7280' }}>
                {date}
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs" style={{ color: '#9ca3af' }}>
                  {run.modelsUsed.length} UNIDADES
                </span>
                <span className="font-mono text-xs" style={{ color: '#fbbf24' }}>
                  👑 {mvp?.callsign ?? '—'}
                </span>
              </div>
              {/* Mini bar chart of SI scores */}
              <div className="space-y-1">
                {run.results.slice(0, 3).map((r) => (
                  <div key={r.modelId} className="flex items-center gap-1">
                    <div
                      className="font-mono"
                      style={{ color: '#6b7280', fontSize: '0.6rem', width: '70px', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {r.callsign}
                    </div>
                    <div style={{ flex: 1, height: '4px', background: '#1e3a5f', borderRadius: '2px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${Math.min(100, r.spartanIndex)}%`,
                          height: '100%',
                          background: siColor(r.spartanIndex),
                          borderRadius: '2px',
                        }}
                      />
                    </div>
                    <div className="font-mono" style={{ color: siColor(r.spartanIndex), fontSize: '0.6rem', width: '24px', textAlign: 'right' }}>
                      {r.spartanIndex.toFixed(0)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
