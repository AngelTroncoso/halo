'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import type { ModelResult } from '@/types';

interface BenchmarkChartsProps {
  results: ModelResult[];
}

export default function BenchmarkCharts({ results }: BenchmarkChartsProps) {
  const minLatency = Math.min(...results.filter((r) => !r.error).map((r) => r.latencyMs));
  const maxQuality = Math.max(...results.map((r) => r.qualityScore));
  const costs = results.filter((r) => r.estimatedCostUsd !== null).map((r) => r.estimatedCostUsd as number);
  const minCost = costs.length > 0 ? Math.min(...costs) : null;

  const latencyData = results.map((r) => ({
    name: r.callsign,
    value: r.error ? 0 : r.latencyMs,
    fastest: !r.error && r.latencyMs === minLatency,
  }));

  const qualityData = results.map((r) => ({
    name: r.callsign,
    value: r.qualityScore,
    best: r.qualityScore === maxQuality,
  }));

  const costData = results.map((r) => ({
    name: r.callsign,
    value: r.estimatedCostUsd,
    lowest: minCost !== null && r.estimatedCostUsd === minCost,
    label: r.estimatedCostUsd !== null ? r.estimatedCostUsd.toFixed(6) : 'N/A',
  }));

  const tooltipStyle = {
    backgroundColor: '#0d1b2a',
    border: '1px solid #1e3a5f',
    color: 'white',
    fontFamily: 'monospace',
    fontSize: '11px',
  };

  const axisStyle = { fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' };

  return (
    <div className="space-y-6">
      <div>
        <h3
          className="font-mono text-xs mb-3 tracking-widest"
          style={{ color: 'var(--color-accent)' }}
        >
          RESPONSE TIME (ms)
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={latencyData} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
            <XAxis
              dataKey="name"
              tick={axisStyle}
              angle={-35}
              textAnchor="end"
              interval={0}
            />
            <YAxis tick={axisStyle} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}ms`, 'Latency']} />
            <Bar dataKey="value" radius={[2, 2, 0, 0]}>
              {latencyData.map((entry, i) => (
                <Cell key={i} fill={entry.fastest ? '#4ade80' : '#1e3a5f'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3
          className="font-mono text-xs mb-3 tracking-widest"
          style={{ color: 'var(--color-accent)' }}
        >
          QUALITY SCORE (0-100)
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={qualityData} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
            <XAxis
              dataKey="name"
              tick={axisStyle}
              angle={-35}
              textAnchor="end"
              interval={0}
            />
            <YAxis tick={axisStyle} domain={[0, 100]} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}`, 'Quality']} />
            <Bar dataKey="value" radius={[2, 2, 0, 0]}>
              {qualityData.map((entry, i) => (
                <Cell key={i} fill={entry.best ? '#00d4ff' : '#1e3a5f'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3
          className="font-mono text-xs mb-3 tracking-widest"
          style={{ color: 'var(--color-accent)' }}
        >
          EST. COST (USD)
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={costData} margin={{ top: 5, right: 10, left: 10, bottom: 40 }}>
            <XAxis
              dataKey="name"
              tick={axisStyle}
              angle={-35}
              textAnchor="end"
              interval={0}
            />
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
                <Cell key={i} fill={entry.lowest ? '#00d4ff' : '#1e3a5f'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
