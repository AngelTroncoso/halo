'use client';

import { useState, useEffect } from 'react';
import ModelSelector from '@/components/ModelSelector';
import ScenarioPanel from '@/components/ScenarioPanel';
import ResultCard from '@/components/ResultCard';
import ComparisonTable from '@/components/ComparisonTable';
import BenchmarkCharts from '@/components/BenchmarkCharts';
import MissionHistory from '@/components/MissionHistory';
import { PREDEFINED_SCENARIOS } from '@/lib/scenarios';
import type { BenchmarkRun, ModelResult } from '@/types';

const STORAGE_KEY = 'spartan_benchmark_history';
const SYSTEM_PROMPT =
  'You are a Spartan tactical AI assistant in the Halo universe. You receive combat situation reports and must respond with structured tactical analysis. Always include exactly these labeled fields in your response: THREAT PRIORITY (1-10 scale), RECOMMENDED WEAPON/ACTION (specific recommendation), COVER PROTOCOL (defensive positioning), CONFIDENCE LEVEL (percentage). Be concise but thorough. Format each field on its own line.';

function generateId(): string {
  return `run_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function Home() {
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [customScenario, setCustomScenario] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentRun, setCurrentRun] = useState<BenchmarkRun | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [now, setNow] = useState('');
  const [historyCount, setHistoryCount] = useState(0);

  useEffect(() => {
    setNow(new Date().toLocaleTimeString());
    const interval = setInterval(() => setNow(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as BenchmarkRun[];
        setHistoryCount(parsed.length);
      }
    } catch {
      setHistoryCount(0);
    }
  }, [currentRun]);

  const scenarioText =
    selectedScenario !== null
      ? (PREDEFINED_SCENARIOS.find((s) => s.id === selectedScenario)?.prompt ?? '')
      : customScenario;

  const scenarioName =
    selectedScenario !== null
      ? (PREDEFINED_SCENARIOS.find((s) => s.id === selectedScenario)?.name ?? 'Custom')
      : 'Custom Scenario';

  const canExecute = selectedModels.length >= 2 && scenarioText.trim().length > 0;

  async function executeMission() {
    if (!canExecute || isLoading) return;
    setIsLoading(true);
    setCurrentRun(null);

    try {
      const response = await fetch('/api/benchmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          models: selectedModels,
          scenario: scenarioText,
          systemPrompt: SYSTEM_PROMPT,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error ?? 'API error');
      }

      const results = (await response.json()) as ModelResult[];

      const run: BenchmarkRun = {
        id: generateId(),
        timestamp: new Date().toISOString(),
        scenarioName,
        scenarioPrompt: scenarioText,
        modelsUsed: selectedModels,
        results,
      };

      setCurrentRun(run);

      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const history: BenchmarkRun[] = raw ? (JSON.parse(raw) as BenchmarkRun[]) : [];
        history.push(run);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      } catch {
        // localStorage unavailable
      }
    } catch (err) {
      console.error('Mission failed:', err);
    } finally {
      setIsLoading(false);
    }
  }

  const sortedResults = currentRun
    ? [...currentRun.results].sort((a, b) => b.qualityScore - a.qualityScore)
    : [];

  function getBadges(result: ModelResult): string[] {
    if (!currentRun) return [];
    const badges: string[] = [];

    const validResults = currentRun.results.filter((r) => !r.error);

    if (validResults.length > 0) {
      const fastest = validResults.reduce((a, b) => (a.latencyMs < b.latencyMs ? a : b));
      if (fastest.modelId === result.modelId) badges.push('FASTEST');
    }

    const bestTactical = currentRun.results.reduce((a, b) =>
      a.qualityScore > b.qualityScore ? a : b
    );
    if (bestTactical.modelId === result.modelId) badges.push('BEST TACTICAL');

    const withCost = currentRun.results.filter((r) => r.estimatedCostUsd !== null);
    if (withCost.length > 0) {
      const cheapest = withCost.reduce((a, b) =>
        (a.estimatedCostUsd as number) < (b.estimatedCostUsd as number) ? a : b
      );
      if (cheapest.modelId === result.modelId) badges.push('BEST VALUE');
    }

    return badges;
  }

  return (
    <div className="min-h-screen relative" style={{ background: 'var(--color-bg)' }}>
      <div className="scanlines pointer-events-none" />

      {/* Header */}
      <header
        className="border-b px-6 py-4"
        style={{ borderColor: '#1e3a5f', background: 'var(--color-surface)' }}
      >
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1
                className="font-mono font-bold tracking-widest"
                style={{ color: 'var(--color-accent)', fontSize: '1.1rem' }}
              >
                SPARTAN // CORTANA TACTICAL BENCHMARK
              </h1>
              <p className="font-mono text-xs mt-0.5" style={{ color: '#6b7280' }}>
                CORTANA AI TACTICAL INTERFACE v2.0
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: '#4ade80',
                    boxShadow: '0 0 6px #4ade80',
                    animation: 'pulse 2s infinite',
                  }}
                />
                <span className="font-mono text-xs" style={{ color: '#4ade80' }}>
                  ONLINE
                </span>
              </div>
              <button
                onClick={() => setShowHistory((v) => !v)}
                className="font-mono text-xs px-3 py-1.5 rounded border hover:opacity-80 transition-opacity"
                style={{
                  borderColor: 'var(--color-accent-2)',
                  color: 'var(--color-accent-2)',
                  background: 'rgba(59,130,246,0.08)',
                }}
              >
                MISSION HISTORY
              </button>
            </div>
          </div>

          {/* Telemetry bar */}
          <div
            className="flex items-center gap-4 font-mono text-xs flex-wrap"
            style={{ color: '#6b7280' }}
          >
            <span style={{ color: '#4ade80' }}>AI UPLINK: ACTIVE</span>
            <span>|</span>
            <span>{now}</span>
            <span>|</span>
            <span>MISSION COUNT: {historyCount}</span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left column */}
          <div className="space-y-6">
            <div
              className="rounded border p-4"
              style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f' }}
            >
              <ModelSelector selected={selectedModels} onChange={setSelectedModels} />
            </div>

            <div
              className="rounded border p-4"
              style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f' }}
            >
              <ScenarioPanel
                selected={selectedScenario}
                customText={customScenario}
                onSelect={setSelectedScenario}
                onCustomChange={setCustomScenario}
              />
            </div>

            <button
              onClick={executeMission}
              disabled={!canExecute || isLoading}
              className="w-full py-3 rounded font-mono font-bold tracking-widest transition-all"
              style={{
                background: canExecute && !isLoading ? 'var(--color-accent)' : '#1e3a5f',
                color: canExecute && !isLoading ? '#000' : '#4b5563',
                cursor: canExecute && !isLoading ? 'pointer' : 'not-allowed',
                fontSize: '0.85rem',
              }}
            >
              {isLoading ? 'PROCESSING...' : 'EXECUTE MISSION'}
            </button>

            {!canExecute && !isLoading && (
              <p className="font-mono text-xs text-center" style={{ color: '#4b5563' }}>
                {selectedModels.length < 2 ? 'Select at least 2 units' : 'Select or enter a scenario'}
              </p>
            )}
          </div>

          {/* Right column */}
          <div>
            {isLoading && (
              <div
                className="rounded border p-8 flex flex-col items-center justify-center gap-4"
                style={{ background: 'var(--color-surface)', borderColor: 'var(--color-accent)', minHeight: '300px' }}
              >
                <div className="font-mono text-sm" style={{ color: 'var(--color-accent)' }}>
                  PROCESSING TACTICAL DATA
                  <span className="inline-flex gap-0.5 ml-1">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="font-mono"
                        style={{
                          animation: `pulse ${0.6 + i * 0.2}s infinite`,
                          color: 'var(--color-accent)',
                        }}
                      >
                        .
                      </span>
                    ))}
                  </span>
                </div>
                <p className="font-mono text-xs" style={{ color: '#6b7280' }}>
                  Contacting {selectedModels.length} AI units...
                </p>
              </div>
            )}

            {!isLoading && !currentRun && (
              <div
                className="rounded border p-8 flex flex-col items-center justify-center"
                style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f', minHeight: '300px' }}
              >
                <div className="font-mono text-xs text-center" style={{ color: '#4b5563' }}>
                  <div className="text-4xl mb-4" style={{ color: '#1e3a5f' }}>⬡</div>
                  AWAITING MISSION PARAMETERS
                  <br />
                  <span style={{ color: '#374151' }}>Select units and scenario, then execute</span>
                </div>
              </div>
            )}

            {!isLoading && currentRun && (
              <div className="space-y-4">
                <div
                  className="font-mono text-xs px-3 py-2 rounded border"
                  style={{
                    background: 'rgba(0,212,255,0.05)',
                    borderColor: 'var(--color-accent)',
                    color: 'var(--color-accent)',
                  }}
                >
                  MISSION COMPLETE — {currentRun.results.length} UNITS RESPONDED
                </div>

                {sortedResults.map((result, i) => (
                  <ResultCard
                    key={result.modelId}
                    result={result}
                    rank={i + 1}
                    badges={getBadges(result)}
                  />
                ))}

                <div
                  className="rounded border p-4"
                  style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f' }}
                >
                  <h2
                    className="font-mono text-xs mb-3 tracking-widest"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    COMPARATIVE ANALYSIS
                  </h2>
                  <ComparisonTable results={currentRun.results} />
                </div>

                <div
                  className="rounded border p-4"
                  style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f' }}
                >
                  <h2
                    className="font-mono text-xs mb-3 tracking-widest"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    PERFORMANCE CHARTS
                  </h2>
                  <BenchmarkCharts results={currentRun.results} />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* History Modal */}
      {showHistory && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-6 pt-16"
          style={{ background: 'rgba(0,0,0,0.8)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowHistory(false);
          }}
        >
          <div
            className="w-full max-w-2xl rounded border p-6 overflow-y-auto"
            style={{
              background: 'var(--color-surface)',
              borderColor: 'var(--color-accent)',
              maxHeight: '80vh',
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2
                className="font-mono text-sm tracking-widest"
                style={{ color: 'var(--color-accent)' }}
              >
                MISSION HISTORY
              </h2>
              <button
                onClick={() => setShowHistory(false)}
                className="font-mono text-xs hover:opacity-70"
                style={{ color: '#6b7280' }}
              >
                ✕ CLOSE
              </button>
            </div>
            <MissionHistory />
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}
