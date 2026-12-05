'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import type { ModelResult } from '@/types';

interface BenchmarkChartsProps {
  results: ModelResult[];
}

/** Per-model palette — cycles for more than 6 models */
const MODEL_COLORS = [
  '#00d4ff', // cyan
  '#3b82f6', // blue
  '#a855f7', // purple
  '#4ade80', // green
  '#fb923c', // orange
  '#ef4444', // red
];

function modelColor(index: number): string {
  return MODEL_COLORS[index % MODEL_COLORS.length] ?? '#00d4ff';
}

export default function BenchmarkCharts({ results }: BenchmarkChartsProps) {
  const minLatency = Math.min(...results.filter((r) => !r.error).map((r) => r.latencyMs));
  const maxQuality = Math.max(...results.map((r) => r.qualityScore));
  const costs = results.filter((r) => r.estimatedCostUsd !== null).map((r) => r.estimatedCostUsd as number);
  const minCost = costs.length > 0 ? Math.min(...costs) : null;

  const latencyData = results.map((r, i) => ({
    name: r.callsign,
    value: r.error ? 0 : r.latencyMs,
    fastest: !r.error && r.latencyMs === minLatency,
    colorIdx: i,
  }));

  const qualityData = results.map((r, i) => ({
    name: r.callsign,
    value: r.qualityScore,
    best: r.qualityScore === maxQuality,
    colorIdx: i,
  }));

  const costData = results.map((r, i) => ({
    name: r.callsign,
    value: r.estimatedCostUsd,
    lowest: minCost !== null && r.estimatedCostUsd === minCost,
    colorIdx: i,
  }));

  const tooltipStyle = {
    backgroundColor: '#060e1a',
    border: '1px solid #00d4ff33',
    color: '#00d4ff',
    fontFamily: 'monospace',
    fontSize: '11px',
  };

  const axisStyle = { fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' };

  const sectionHeader: React.CSSProperties = {
    color: 'var(--color-accent)',
    fontSize: '0.65rem',
    letterSpacing: '0.12em',
    fontFamily: 'monospace',
    borderTop: '2px solid var(--color-accent)',
    paddingTop: '6px',
    marginBottom: '12px',
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 style={sectionHeader}>▸ RESPONSE TIME (ms)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={latencyData} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" vertical={false} />
            <XAxis dataKey="name" tick={axisStyle} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={axisStyle} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}ms`, 'Latency']} />
            <Bar dataKey="value" radius={[2, 2, 0, 0]}>
              {latencyData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.fastest ? '#4ade80' : modelColor(entry.colorIdx)}
                  opacity={0.85}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 style={sectionHeader}>▸ QUALITY SCORE (0-100)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={qualityData} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" vertical={false} />
            <XAxis dataKey="name" tick={axisStyle} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={axisStyle} domain={[0, 100]} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}`, 'Quality']} />
            <Bar dataKey="value" radius={[2, 2, 0, 0]}>
              {qualityData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.best ? '#4ade80' : modelColor(entry.colorIdx)}
                  opacity={0.85}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 style={sectionHeader}>▸ EST. COST (USD)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={costData} margin={{ top: 5, right: 10, left: 10, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" vertical={false} />
            <XAxis dataKey="name" tick={axisStyle} angle={-35} textAnchor="end" interval={0} />
            <YAxis tick={axisStyle} />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v) => {
                const num = typeof v === 'number' ? v : null;
                return [num !== null ? `$${num.toFixed(6)}` : 'N/A', 'Cost'];
              }}
            />
            <Bar dataKey="value" radius={[2, 2, 0, 0]}>
              {costData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.lowest ? '#4ade80' : modelColor(entry.colorIdx)}
                  opacity={0.85}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
