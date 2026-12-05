'use client';

import { useEffect, useState, useCallback } from 'react';
import { computeLeaderboard, type LeaderboardEntry, type MedalType } from '@/lib/leaderboard';
import type { BenchmarkRun } from '@/types';

const STORAGE_KEY = 'spartan_benchmark_history';

interface LeaderboardProps {
  onClose: () => void;
}

const MEDAL_STYLES: Record<MedalType, { label: string; color: string; bg: string }> = {
  VELOCIDAD: { label: '⚡ VELOCIDAD', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  PRECISION: { label: '◈ PRECISIÓN', color: '#00d4ff', bg: 'rgba(0,212,255,0.12)' },
  ECONOMIA: { label: '💰 ECONOMÍA', color: '#4ade80', bg: 'rgba(74,222,128,0.12)' },
  VETERANO: { label: '🎖 VETERANO', color: '#a855f7', bg: 'rgba(168,85,247,0.15)' },
  CAMPEON: { label: '🏆 CAMPEÓN', color: '#fbbf24', bg: 'rgba(251,191,36,0.15)' },
};

function formatMs(ms: number): string {
  const s = ms / 1000;
  return `${s.toFixed(2)}s`;
}

function formatCost(cost: number | null): string {
  if (cost === null) return 'GRATIS';
  if (cost === 0) return 'GRATIS';
  return `$${cost.toFixed(6)}`;
}

function siColor(si: number): string {
  if (si >= 70) return '#fbbf24';
  if (si >= 50) return '#00d4ff';
  return '#6b7280';
}

function latencyColor(ms: number): string {
  if (ms < 3000) return '#4ade80';
  if (ms < 8000) return '#f59e0b';
  return '#ef4444';
}

function rankSymbol(rank: number): string {
  if (rank === 1) return '👑';
  if (rank === 2) return '⚡';
  if (rank === 3) return '◈';
  return String(rank);
}

export default function Leaderboard({ onClose }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [totalRuns, setTotalRuns] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const history = JSON.parse(raw) as BenchmarkRun[];
        setTotalRuns(history.length);
        setEntries(computeLeaderboard(history));
      }
    } catch {
      // localStorage unavailable
    }
    setLoaded(true);
  }, []);

  const handleExport = useCallback(() => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spartan-leaderboard-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [entries]);

  // Stats
  const totalModels = entries.length;
  const mostUsed = entries.length > 0
    ? [...entries].sort((a, b) => b.totalMissions - a.totalMissions)[0]
    : null;
  const cheapest = entries.filter((e) => e.avgCostUsd !== null).sort((a, b) => (a.avgCostUsd ?? 0) - (b.avgCostUsd ?? 0))[0] ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-12 overflow-auto"
      style={{ background: 'rgba(0,0,0,0.88)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-6xl rounded border"
        style={{
          background: 'var(--color-surface)',
          borderColor: '#00d4ff',
          boxShadow: '0 0 40px rgba(0,212,255,0.25), 0 0 80px rgba(0,212,255,0.1)',
        }}
      >
        {/* ── Header ── */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: '#1e3a5f' }}
        >
          <div>
            <h2
              className="font-mono font-bold tracking-widest"
              style={{
                color: '#fbbf24',
                fontSize: 'clamp(0.8rem, 2vw, 1.1rem)',
                textShadow: '0 0 20px rgba(251,191,36,0.5)',
              }}
            >
              🏆 SALA DE HONOR — RANKING GLOBAL DE UNIDADES
            </h2>
            <p className="font-mono text-xs mt-0.5" style={{ color: '#6b7280' }}>
              {totalRuns} MISIONES EJECUTADAS · {totalModels} UNIDADES REGISTRADAS
            </p>
          </div>
          <div className="flex items-center gap-2">
            {entries.length > 0 && (
              <button
                onClick={handleExport}
                className="font-mono text-xs px-3 py-1.5 rounded border hover:opacity-80 transition-opacity"
                style={{
                  borderColor: '#4ade80',
                  color: '#4ade80',
                  background: 'rgba(74,222,128,0.08)',
                }}
              >
                ⬇ EXPORTAR JSON
              </button>
            )}
            <button
              onClick={onClose}
              className="font-mono text-xs px-3 py-1.5 rounded border hover:opacity-80 transition-opacity"
              style={{ borderColor: '#6b7280', color: '#6b7280' }}
            >
              ✕ CERRAR
            </button>
          </div>
        </div>

        {/* ── Stats bar ── */}
        {entries.length > 0 && (
          <div
            className="flex items-center gap-4 px-6 py-3 border-b flex-wrap font-mono text-xs"
            style={{ borderColor: '#1e3a5f', background: 'rgba(0,212,255,0.04)' }}
          >
            <span style={{ color: '#6b7280' }}>ESTADÍSTICAS GLOBALES:</span>
            <span style={{ color: '#00d4ff' }}>
              MISIONES: <span style={{ color: '#d1d5db' }}>{totalRuns}</span>
            </span>
            <span style={{ color: '#6b7280' }}>|</span>
            <span style={{ color: '#00d4ff' }}>
              MODELOS: <span style={{ color: '#d1d5db' }}>{totalModels}</span>
            </span>
            {mostUsed && (
              <>
                <span style={{ color: '#6b7280' }}>|</span>
                <span style={{ color: '#00d4ff' }}>
                  MÁS USADO:{' '}
                  <span style={{ color: '#d1d5db' }} className="font-mono">
                    {mostUsed.callsign}
                  </span>{' '}
                  ({mostUsed.totalMissions})
                </span>
              </>
            )}
            {cheapest && (
              <>
                <span style={{ color: '#6b7280' }}>|</span>
                <span style={{ color: '#00d4ff' }}>
                  MÁS ECONÓMICO:{' '}
                  <span style={{ color: '#4ade80' }} className="font-mono">
                    {cheapest.callsign}
                  </span>
                </span>
              </>
            )}
          </div>
        )}

        {/* ── Table ── */}
        <div className="overflow-x-auto">
          {!loaded ? (
            <div className="flex items-center justify-center py-20 font-mono text-xs" style={{ color: '#6b7280' }}>
              CARGANDO DATOS...
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div style={{ fontSize: '3rem', opacity: 0.3 }}>⬡</div>
              <p className="font-mono text-sm tracking-widest" style={{ color: '#4b5563' }}>
                SIN DATOS — EJECUTA TU PRIMERA MISIÓN
              </p>
            </div>
          ) : (
            <table className="w-full font-mono text-xs" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1e3a5f' }}>
                  {[
                    '#',
                    'CALLSIGN',
                    'PROVEEDOR',
                    'MISIONES',
                    'VICTORIAS',
                    'SI PROMEDIO',
                    'CALIDAD',
                    'VELOCIDAD',
                    'COSTO PROMEDIO',
                    'RACHA',
                    'MEDALLAS',
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2 text-left"
                      style={{ color: '#6b7280', fontWeight: 'normal', whiteSpace: 'nowrap' }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, idx) => {
                  const rank = idx + 1;
                  const winRate =
                    entry.totalMissions > 0
                      ? Math.round((entry.wins / entry.totalMissions) * 100)
                      : 0;
                  return (
                    <tr
                      key={entry.modelId}
                      style={{
                        borderBottom: '1px solid #111827',
                        background: rank === 1 ? 'rgba(251,191,36,0.04)' : 'transparent',
                      }}
                    >
                      {/* Rank */}
                      <td
                        className="px-3 py-2 text-center"
                        style={{
                          color: rank <= 3 ? '#fbbf24' : '#6b7280',
                          fontSize: rank <= 3 ? '1.1rem' : '0.75rem',
                          width: '2.5rem',
                        }}
                      >
                        {rankSymbol(rank)}
                      </td>

                      {/* Callsign */}
                      <td
                        className="px-3 py-2 font-mono"
                        style={{ color: '#00d4ff', whiteSpace: 'nowrap' }}
                      >
                        {entry.callsign}
                      </td>

                      {/* Provider */}
                      <td className="px-3 py-2" style={{ color: '#9ca3af', whiteSpace: 'nowrap' }}>
                        {entry.provider}
                      </td>

                      {/* Missions */}
                      <td className="px-3 py-2 text-center" style={{ color: '#d1d5db' }}>
                        {entry.totalMissions}
                      </td>

                      {/* Wins */}
                      <td className="px-3 py-2 text-center" style={{ color: '#d1d5db', whiteSpace: 'nowrap' }}>
                        {entry.wins}{' '}
                        <span style={{ color: '#6b7280', fontSize: '0.65rem' }}>
                          ({winRate}%)
                        </span>
                      </td>

                      {/* SI Promedio */}
                      <td
                        className="px-3 py-2 text-center font-bold"
                        style={{ color: siColor(entry.avgSpartanIndex) }}
                      >
                        {entry.avgSpartanIndex.toFixed(1)}
                      </td>

                      {/* Calidad — mini bar */}
                      <td className="px-3 py-2" style={{ minWidth: '80px' }}>
                        <div className="flex items-center gap-1">
                          <div
                            style={{
                              width: '50px',
                              height: '6px',
                              background: '#1e3a5f',
                              borderRadius: '3px',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${Math.min(100, entry.avgQualityScore)}%`,
                                height: '100%',
                                background: '#00d4ff',
                                borderRadius: '3px',
                              }}
                            />
                          </div>
                          <span style={{ color: '#9ca3af', fontSize: '0.65rem' }}>
                            {entry.avgQualityScore.toFixed(0)}
                          </span>
                        </div>
                      </td>

                      {/* Velocidad */}
                      <td
                        className="px-3 py-2 text-center"
                        style={{ color: latencyColor(entry.avgLatencyMs), whiteSpace: 'nowrap' }}
                      >
                        {formatMs(entry.avgLatencyMs)}
                      </td>

                      {/* Costo */}
                      <td
                        className="px-3 py-2 text-center"
                        style={{
                          color: entry.avgCostUsd === null || entry.avgCostUsd === 0 ? '#4ade80' : '#9ca3af',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formatCost(entry.avgCostUsd)}
                      </td>

                      {/* Racha */}
                      <td className="px-3 py-2 text-center" style={{ color: '#d1d5db', whiteSpace: 'nowrap' }}>
                        {entry.currentStreak > 0 ? (
                          <span>
                            {entry.currentStreak}
                            {entry.currentStreak >= 2 && ' 🔥'}
                          </span>
                        ) : (
                          <span style={{ color: '#4b5563' }}>—</span>
                        )}
                      </td>

                      {/* Medallas */}
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1 flex-wrap" style={{ minWidth: '100px' }}>
                          {entry.medals.length === 0 ? (
                            <span style={{ color: '#374151' }}>—</span>
                          ) : (
                            entry.medals.map((medal) => {
                              const style = MEDAL_STYLES[medal];
                              return (
                                <span
                                  key={medal}
                                  className="px-1.5 py-0.5 rounded text-xs"
                                  style={{
                                    color: style.color,
                                    background: style.bg,
                                    border: `1px solid ${style.color}44`,
                                    fontSize: '0.6rem',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {style.label}
                                </span>
                              );
                            })
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* ── Footer divider ── */}
        <div
          style={{
            height: '1px',
            background: 'linear-gradient(90deg, transparent, #00d4ff44, transparent)',
            margin: '0 24px',
          }}
        />
        <div className="px-6 py-3 font-mono text-xs" style={{ color: '#374151' }}>
          UNSC HALL OF FAME — DATOS PERSISTENTES EN LOCAL STORAGE
        </div>
      </div>
    </div>
  );
}
