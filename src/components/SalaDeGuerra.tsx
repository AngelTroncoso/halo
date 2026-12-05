'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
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

const ReplayViewer = dynamic(
  () => import('./holomesa/ReplayViewer'),
  {
    ssr: false,
    loading: () => (
      <div className="font-mono text-xs text-cyan-400 p-4" style={{ color: '#00d4ff' }}>
        CARGANDO REPLAY...
      </div>
    ),
  }
);

interface SalaDeGuerraProps {
  onClose: () => void;
  initialRunId?: string;
}

export default function SalaDeGuerra({ onClose, initialRunId }: SalaDeGuerraProps) {
  const [recentRuns, setRecentRuns] = useState<BenchmarkRun[]>([]);
  const [selectedRun, setSelectedRun] = useState<BenchmarkRun | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const history = JSON.parse(raw) as BenchmarkRun[];
        const runs = history.slice(-10).reverse();
        setRecentRuns(runs);

        if (initialRunId) {
          const target = runs.find((r) => r.id === initialRunId);
          if (target) setSelectedRun(target);
        }
      }
    } catch { /* ignore */ }
  }, [initialRunId]);

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.88)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-6xl rounded flex flex-col overflow-hidden"
        style={{
          background: '#070d1a',
          border: '1px solid #00d4ff55',
          boxShadow: '0 0 40px rgba(0,212,255,0.15)',
          maxHeight: '90vh',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 16px',
            borderBottom: '1px solid #00d4ff22',
            flexShrink: 0,
          }}
        >
          <div>
            <h2
              className="font-mono font-bold tracking-widest"
              style={{ color: '#00d4ff', fontSize: '0.85rem', textShadow: '0 0 12px #00d4ff66' }}
            >
              🗺 SALA DE GUERRA — ARCHIVO DE COMBATE
            </h2>
            {selectedRun && (
              <p className="font-mono" style={{ color: '#6b7280', fontSize: '0.65rem', marginTop: 2 }}>
                REPRODUCIENDO: {localizedName(selectedRun.scenarioName)}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="font-mono text-xs hover:opacity-70 transition-opacity"
            style={{ color: '#6b7280', padding: '4px 8px' }}
          >
            ✕ CERRAR
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
          {selectedRun ? (
            /* ── Replay viewer ── */
            <div style={{ padding: 12, flex: 1 }}>
              <ReplayViewer run={selectedRun} onBack={() => setSelectedRun(null)} />
            </div>
          ) : (
            /* ── Mission list ── */
            <div style={{ padding: 12 }}>
              {recentRuns.length === 0 ? (
                <div
                  className="font-mono text-sm text-center py-12"
                  style={{ color: '#4b5563' }}
                >
                  SIN MISIONES REGISTRADAS
                  <br />
                  <span style={{ fontSize: '0.7rem', color: '#374151' }}>
                    Ejecuta una misión para guardar su historial de combate
                  </span>
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                    gap: 12,
                  }}
                >
                  {recentRuns.map((run) => {
                    const mvp = run.results.reduce((a, b) =>
                      (a.spartanIndex ?? 0) > (b.spartanIndex ?? 0) ? a : b
                    , run.results[0]);
                    const date = new Date(run.timestamp).toLocaleString('es', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    const waveCount = run.results[0]?.waveResults?.length ?? 1;

                    return (
                      <div
                        key={run.id}
                        className="rounded border"
                        style={{
                          background: '#0d1b2a',
                          borderColor: '#1e3a5f',
                          borderLeft: '3px solid #00d4ff44',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0,
                          overflow: 'hidden',
                        }}
                      >
                        {/* Card header */}
                        <div style={{ padding: '10px 12px', borderBottom: '1px solid #1e3a5f' }}>
                          <div
                            className="font-mono font-bold"
                            style={{ color: '#00d4ff', fontSize: '0.72rem', letterSpacing: 1, marginBottom: 2 }}
                          >
                            {localizedName(run.scenarioName).slice(0, 32)}
                          </div>
                          <div className="font-mono" style={{ color: '#6b7280', fontSize: '0.62rem' }}>
                            {date}
                          </div>
                        </div>

                        {/* Card meta */}
                        <div style={{ padding: '8px 12px', flex: 1 }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginBottom: 6,
                            }}
                          >
                            <span className="font-mono" style={{ color: '#9ca3af', fontSize: '0.62rem' }}>
                              {run.modelsUsed.length} UNIDADES · {waveCount} OLEADA{waveCount !== 1 ? 'S' : ''}
                            </span>
                            <span className="font-mono" style={{ color: '#fbbf24', fontSize: '0.62rem' }}>
                              👑 {mvp?.callsign ?? '—'}
                            </span>
                          </div>

                          {/* Mini bar chart */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            {run.results.slice(0, 3).map((r) => (
                              <div
                                key={r.modelId}
                                style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                              >
                                <div
                                  className="font-mono"
                                  style={{
                                    color: '#6b7280',
                                    fontSize: '0.58rem',
                                    width: 64,
                                    flexShrink: 0,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {r.callsign}
                                </div>
                                <div
                                  style={{
                                    flex: 1,
                                    height: 4,
                                    background: '#1e3a5f',
                                    borderRadius: 2,
                                    overflow: 'hidden',
                                  }}
                                >
                                  <div
                                    style={{
                                      width: `${Math.min(100, r.spartanIndex)}%`,
                                      height: '100%',
                                      background: siColor(r.spartanIndex),
                                      borderRadius: 2,
                                    }}
                                  />
                                </div>
                                <div
                                  className="font-mono"
                                  style={{
                                    color: siColor(r.spartanIndex),
                                    fontSize: '0.58rem',
                                    width: 22,
                                    textAlign: 'right',
                                  }}
                                >
                                  {r.spartanIndex.toFixed(0)}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Replay button */}
                        <div style={{ padding: '8px 12px', borderTop: '1px solid #1e3a5f' }}>
                          <button
                            onClick={() => setSelectedRun(run)}
                            className="w-full font-mono text-xs py-1.5 rounded border hover:opacity-80 transition-opacity"
                            style={{
                              borderColor: '#00d4ff',
                              color: '#00d4ff',
                              background: 'rgba(0,212,255,0.08)',
                              letterSpacing: 1,
                            }}
                          >
                            ▶ REPRODUCIR
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
