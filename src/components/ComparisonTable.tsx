'use client';

import { useState } from 'react';
import type { ModelResult } from '@/types';

interface ComparisonTableProps {
  results: ModelResult[];
  mvpModelId?: string;
}

type SortKey =
  | 'callsign'
  | 'latencyMs'
  | 'qualityScore'
  | 'completionTokens'
  | 'estimatedCostUsd'
  | 'spartanIndex';

function latencyColor(ms: number): string {
  if (ms < 3000) return '#4ade80';
  if (ms < 8000) return '#f59e0b';
  return '#ef4444';
}

export default function ComparisonTable({ results, mvpModelId }: ComparisonTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('spartanIndex');
  const [sortAsc, setSortAsc] = useState(false);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((v) => !v);
    } else {
      setSortKey(key);
      setSortAsc(key === 'callsign');
    }
  }

  const sorted = [...results].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (av === null && bv === null) return 0;
    if (av === null) return 1;
    if (bv === null) return -1;
    if (typeof av === 'string' && typeof bv === 'string') {
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    }
    const an = av as number;
    const bn = bv as number;
    return sortAsc ? an - bn : bn - an;
  });

  const bestLatency = Math.min(...results.filter((r) => !r.error).map((r) => r.latencyMs));
  const bestQuality = Math.max(...results.map((r) => r.qualityScore));
  const bestTokens = Math.max(...results.map((r) => r.completionTokens));
  const bestSpartan = Math.max(...results.map((r) => r.spartanIndex));
  const costs = results.filter((r) => r.estimatedCostUsd !== null).map((r) => r.estimatedCostUsd as number);
  const bestCost = costs.length > 0 ? Math.min(...costs) : null;

  function indicator(key: SortKey): string {
    if (sortKey !== key) return ' ▲▼';
    return sortAsc ? ' ▲' : ' ▼';
  }

  function isBest(key: SortKey, result: ModelResult): boolean {
    if (result.error) return false;
    if (key === 'latencyMs') return result.latencyMs === bestLatency;
    if (key === 'qualityScore') return result.qualityScore === bestQuality;
    if (key === 'completionTokens') return result.completionTokens === bestTokens;
    if (key === 'estimatedCostUsd') return bestCost !== null && result.estimatedCostUsd === bestCost;
    if (key === 'spartanIndex') return result.spartanIndex === bestSpartan;
    return false;
  }

  const headerClass =
    'px-3 py-2.5 font-mono text-left cursor-pointer select-none hover:opacity-80 transition-opacity whitespace-nowrap';
  const headerStyle = {
    color: 'var(--color-accent)',
    fontSize: '0.6rem',
    letterSpacing: '0.12em',
    background: '#060e1a',
    borderBottom: '1px solid #00d4ff33',
  };

  return (
    <div className="rounded border overflow-x-auto" style={{ borderColor: '#1e3a5f' }}>
      <table className="w-full text-xs">
        <thead>
          <tr>
            <th className={headerClass} style={headerStyle} onClick={() => handleSort('callsign')}>
              UNIT{indicator('callsign')}
            </th>
            <th className={headerClass} style={headerStyle} onClick={() => handleSort('spartanIndex')}>
              SPARTAN IDX{indicator('spartanIndex')}
            </th>
            <th className={headerClass} style={headerStyle} onClick={() => handleSort('latencyMs')}>
              LATENCY{indicator('latencyMs')}
            </th>
            <th className={headerClass} style={headerStyle} onClick={() => handleSort('qualityScore')}>
              QUALITY{indicator('qualityScore')}
            </th>
            <th className={headerClass} style={headerStyle} onClick={() => handleSort('completionTokens')}>
              TOKENS OUT{indicator('completionTokens')}
            </th>
            <th className={headerClass} style={headerStyle} onClick={() => handleSort('estimatedCostUsd')}>
              EST. COST{indicator('estimatedCostUsd')}
            </th>
            <th className={headerClass} style={headerStyle}>
              STATUS
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((result, i) => {
            const isMvp = mvpModelId === result.modelId;
            const rowBg = i % 2 === 0 ? 'var(--color-surface-2)' : '#0d1626';
            return (
              <tr
                key={result.modelId}
                style={{
                  background: isMvp ? 'rgba(255,215,0,0.04)' : rowBg,
                  borderTop: '1px solid #1e3a5f',
                  borderLeft: isMvp ? '3px solid #ffd700' : '3px solid transparent',
                }}
              >
                <td className="px-3 py-2 font-mono font-bold" style={{ color: isMvp ? '#ffd700' : 'var(--color-accent)' }}>
                  {isMvp ? '👑 ' : ''}{result.callsign}
                </td>
                <td
                  className="px-3 py-2 font-mono font-bold"
                  style={{ color: isBest('spartanIndex', result) ? '#a855f7' : '#d1d5db' }}
                >
                  {result.error ? 'N/A' : result.spartanIndex}
                </td>
                <td
                  className="px-3 py-2 font-mono"
                  style={{
                    color: result.error
                      ? '#6b7280'
                      : isBest('latencyMs', result)
                      ? '#4ade80'
                      : latencyColor(result.latencyMs),
                  }}
                >
                  {result.error ? 'N/A' : `${result.latencyMs.toLocaleString()}ms`}
                </td>
                <td
                  className="px-3 py-2 font-mono"
                  style={{ color: isBest('qualityScore', result) ? 'var(--color-accent)' : '#d1d5db' }}
                >
                  {result.qualityScore}
                </td>
                <td
                  className="px-3 py-2 font-mono"
                  style={{
                    color: isBest('completionTokens', result) ? 'var(--color-accent)' : '#d1d5db',
                  }}
                >
                  {result.error ? 'N/A' : result.completionTokens.toLocaleString()}
                </td>
                <td
                  className="px-3 py-2 font-mono"
                  style={{
                    color: isBest('estimatedCostUsd', result) ? 'var(--color-accent)' : '#d1d5db',
                  }}
                >
                  {result.estimatedCostUsd !== null
                    ? `$${result.estimatedCostUsd.toFixed(6)}`
                    : 'N/A'}
                </td>
                <td className="px-3 py-2 font-mono">
                  <span
                    className="rounded px-1.5 py-0.5"
                    style={{
                      fontSize: '0.6rem',
                      color:
                        result.linkStatus === 'ONLINE'
                          ? '#4ade80'
                          : result.linkStatus === 'DEGRADED' || result.linkStatus === 'RATE_LIMITED'
                          ? '#f59e0b'
                          : '#ef4444',
                      background:
                        result.linkStatus === 'ONLINE'
                          ? 'rgba(74,222,128,0.1)'
                          : result.linkStatus === 'DEGRADED' || result.linkStatus === 'RATE_LIMITED'
                          ? 'rgba(245,158,11,0.1)'
                          : 'rgba(239,68,68,0.1)',
                      border: `1px solid ${
                        result.linkStatus === 'ONLINE'
                          ? 'rgba(74,222,128,0.4)'
                          : result.linkStatus === 'DEGRADED' || result.linkStatus === 'RATE_LIMITED'
                          ? 'rgba(245,158,11,0.4)'
                          : 'rgba(239,68,68,0.4)'
                      }`,
                    }}
                  >
                    {result.linkStatus ?? 'ONLINE'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
