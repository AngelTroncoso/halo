'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import ModelSelector from '@/components/ModelSelector';
import ScenarioPanel from '@/components/ScenarioPanel';
import ResultCard from '@/components/ResultCard';
import ComparisonTable from '@/components/ComparisonTable';
import BenchmarkCharts from '@/components/BenchmarkCharts';
import MissionHistory from '@/components/MissionHistory';
import Leaderboard from '@/components/Leaderboard';
import KeyModal, { getSessionKey } from '@/components/KeyModal';
import SpartanClassSelector from '@/components/SpartanClassSelector';
import { SPARTAN_CLASSES, type SpartanClass } from '@/lib/spartanClasses';
import dynamic from 'next/dynamic';
import OnboardingTour from '@/components/OnboardingTour';
import HeroSection from '@/components/HeroSection';
import FeatureCards from '@/components/FeatureCards';
import Footer from '@/components/Footer';
const HolomesaView = dynamic(
  () => import('@/components/holomesa/HolomesaView'),
  { ssr: false, loading: () => null }
);
import { computeLeaderboard } from '@/lib/leaderboard';
import AudioToggle from '@/components/AudioToggle';
import GenerateMission from '@/components/GenerateMission';
const SalaDeGuerra = dynamic(
  () => import('@/components/SalaDeGuerra'),
  { ssr: false, loading: () => null }
);
import Contrarreloj from '@/components/Contrarreloj';
import { playMissionStart, playTTFT, playNeutralized, playMissionComplete, playCortanaActivate } from '@/lib/audioUnsc';
import { PREDEFINED_SCENARIOS } from '@/lib/scenarios';
import { parseTacticalFields } from '@/lib/parser';
import { computeQualityScore, computeSpartanIndex } from '@/lib/scoring';
import type {
  BenchmarkRun,
  ModelResult,
  SseEvent,
  WaveResult,
  TargetState,
  LinkStatus,
} from '@/types';

const STORAGE_KEY = 'spartan_benchmark_history';
const SYSTEM_PROMPT =
  'Eres una IA táctica Spartan del universo Halo al servicio del UNSC. Recibes informes de situaciones de combate y debes responder con análisis táctico estructurado EN ESPAÑOL. Incluye SIEMPRE exactamente estos campos etiquetados en tu respuesta: PRIORIDAD DE AMENAZA (escala 1-10), ARMA/ACCIÓN RECOMENDADA (recomendación específica), PROTOCOLO DE COBERTURA (posicionamiento defensivo), NIVEL DE CONFIANZA (porcentaje). Sé conciso pero completo. Formatea cada campo en su propia línea.';

function generateId(): string {
  return `run_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// ─── Live stream state per model ─────────────────────────────────────────────

interface ModelStreamState {
  text: string;
  ttftMs: number | null;
  elapsedMs: number;
  targetState: TargetState;
  done: boolean;
  error: string | null;
}

function emptyStreamState(): ModelStreamState {
  return { text: '', ttftMs: null, elapsedMs: 0, targetState: 'LOCKED', done: false, error: null };
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function Home() {
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [customScenario, setCustomScenario] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentRun, setCurrentRun] = useState<BenchmarkRun | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showSalaDeGuerra, setShowSalaDeGuerra] = useState(false);
  const [salaDeGuerraRunId, setSalaDeGuerraRunId] = useState<string | undefined>(undefined);
  const [topModel, setTopModel] = useState<string>('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [now, setNow] = useState('');
  const [historyCount, setHistoryCount] = useState(0);
  const [keyActive, setKeyActive] = useState(false);
  const [holomesaModelId, setHolomesaModelId] = useState<string>('');
  const [currentWave, setCurrentWave] = useState<number>(0);
  const [totalWaves] = useState(3);
  const [streamStates, setStreamStates] = useState<Record<string, ModelStreamState>>({});
  const [cortanaAnalysis, setCortanaAnalysis] = useState<string | null>(null);
  const [cortanaLoading, setCortanaLoading] = useState(false);
  const [cortanaTimestamp, setCortanaTimestamp] = useState<string | null>(null);
  const [retryLoading, setRetryLoading] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timerDuration, setTimerDuration] = useState(60);
  const [timerExpired, setTimerExpired] = useState(false);
  const [spartanClass, setSpartanClass] = useState<SpartanClass['id']>('spartan-ii');

  const startTimesRef = useRef<Record<string, number>>({});
  const mainRef = useRef<HTMLDivElement>(null);
  const arena3DRef = useRef<HTMLDivElement>(null);

  const hasFailedModels =
    currentRun !== null &&
    currentRun.results.some((r) => r.linkStatus !== 'ONLINE' || r.error !== null);

  useEffect(() => {
    setNow(new Date().toLocaleTimeString());
    const interval = setInterval(() => setNow(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const k = getSessionKey();
    setKeyActive(!!k);
  }, [showKeyModal]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as BenchmarkRun[];
        setHistoryCount(parsed.length);
        const lb = computeLeaderboard(parsed);
        if (lb.length > 0) setTopModel(lb[0].callsign);
      }
    } catch {
      setHistoryCount(0);
    }
  }, [currentRun]);

  const scenarioDef =
    selectedScenario !== null
      ? PREDEFINED_SCENARIOS.find((s) => s.id === selectedScenario) ?? null
      : null;

  const scenarioText =
    selectedScenario !== null
      ? (scenarioDef?.waves[0] ?? '')
      : customScenario;

  const scenarioName =
    selectedScenario !== null
      ? (scenarioDef?.name ?? 'Custom')
      : 'Custom Scenario';

  const canExecute = selectedModels.length >= 2 && scenarioText.trim().length > 0;

  function buildHeaders(): HeadersInit {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const sessionKey = getSessionKey();
    if (sessionKey) headers['x-openrouter-key'] = sessionKey;
    return headers;
  }

  const runWaveSSE = useCallback(
    async (
      wavePrompt: string,
      modelIds: string[],
      waveHistoryPerModel: Array<[string, string][]>,
      onWaveDone: (waveResults: Record<string, { text: string; ttft: number | null; total: number; promptTokens: number; completionTokens: number; cost: number | null }>) => void,
      dynamicSystemPrompt: string
    ) => {
      const initial: Record<string, ModelStreamState> = {};
      const starts: Record<string, number> = {};
      for (const id of modelIds) {
        initial[id] = emptyStreamState();
        starts[id] = Date.now();
      }
      startTimesRef.current = starts;
      setStreamStates(initial);

      const waveHistoryMatrix = modelIds.map((id) => {
        const idx = modelIds.indexOf(id);
        return waveHistoryPerModel[idx] ?? [];
      });

      const response = await fetch('/api/stream', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          models: modelIds,
          scenario: wavePrompt,
          systemPrompt: dynamicSystemPrompt,
          waveHistory: waveHistoryMatrix.map((pairs) =>
            pairs.map(([u, a]) => [u, a])
          ),
          scenarioId: selectedScenario,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Stream API error: HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      const waveResults: Record<
        string,
        { text: string; ttft: number | null; total: number; promptTokens: number; completionTokens: number; cost: number | null }
      > = {};
      for (const id of modelIds) {
        waveResults[id] = { text: '', ttft: null, total: 0, promptTokens: 0, completionTokens: 0, cost: null };
      }

      const tickInterval = setInterval(() => {
        setStreamStates((prev) => {
          const next = { ...prev };
          for (const id of modelIds) {
            if (!next[id]?.done) {
              next[id] = {
                ...(next[id] ?? emptyStreamState()),
                elapsedMs: Date.now() - (startTimesRef.current[id] ?? Date.now()),
              };
            }
          }
          return next;
        });
      }, 100);

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (value) {
            buffer += decoder.decode(value, { stream: !done });
          }
          if (done && buffer.trim()) {
            // flush remaining buffer — all lines including final done event
          }
          const lines = buffer.split('\n');
          buffer = done ? '' : (lines.pop() ?? '');

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const raw = line.slice(6).trim();
            if (!raw) continue;

            let evt: SseEvent;
            try {
              evt = JSON.parse(raw) as SseEvent;
            } catch {
              continue;
            }

            const modelId = evt.modelId;
            if (!modelId) continue;

            if (evt.type === 'ttft') {
              waveResults[modelId] = { ...waveResults[modelId], ttft: evt.ttft_ms };
              setStreamStates((prev) => ({
                ...prev,
                [modelId]: { ...(prev[modelId] ?? emptyStreamState()), ttftMs: evt.ttft_ms, targetState: 'IMPACT' },
              }));
              if (audioEnabled) playTTFT();
            } else if (evt.type === 'chunk') {
              waveResults[modelId] = { ...waveResults[modelId], text: (waveResults[modelId]?.text ?? '') + evt.text };
              setStreamStates((prev) => ({
                ...prev,
                [modelId]: {
                  ...(prev[modelId] ?? emptyStreamState()),
                  text: (prev[modelId]?.text ?? '') + evt.text,
                  targetState: prev[modelId]?.targetState === 'LOCKED' ? 'IMPACT' : prev[modelId]?.targetState ?? 'IMPACT',
                },
              }));
            } else if (evt.type === 'done') {
              waveResults[modelId] = {
                ...waveResults[modelId],
                total: evt.totalMs,
                promptTokens: evt.promptTokens,
                completionTokens: evt.completionTokens,
                cost: evt.cost,
              };
              setStreamStates((prev) => ({
                ...prev,
                [modelId]: {
                  ...(prev[modelId] ?? emptyStreamState()),
                  done: true,
                  targetState: 'NEUTRALIZED',
                  elapsedMs: evt.totalMs,
                },
              }));
            } else if (evt.type === 'error') {
              setStreamStates((prev) => ({
                ...prev,
                [modelId]: {
                  ...(prev[modelId] ?? emptyStreamState()),
                  done: true,
                  error: evt.error,
                  targetState: 'MIA',
                },
              }));
            }
          }

          if (done) break;
        }
      } finally {
        clearInterval(tickInterval);
      }

      onWaveDone(waveResults);
    },
    [selectedScenario] // eslint-disable-line react-hooks/exhaustive-deps
  );

  async function executeMission() {
    if (!canExecute || isLoading) return;
    setIsLoading(true);
    setCurrentRun(null);
    setCortanaAnalysis(null);
    setTimerExpired(false);
    if (audioEnabled) playMissionStart();

    const waveHistoryPerModel: Array<[string, string][]> = selectedModels.map(() => []);
    const allWaveResults: Record<string, WaveResult[]> = {};
    for (const id of selectedModels) allWaveResults[id] = [];

    const wavesToRun = scenarioDef ? 3 : 1;

    const activeSpartanClass = SPARTAN_CLASSES.find(c => c.id === spartanClass)!
    const dynamicSystemPrompt = SYSTEM_PROMPT + '\n\n' + activeSpartanClass.promptBonus

    try {
      for (let waveIdx = 0; waveIdx < wavesToRun; waveIdx++) {
        setCurrentWave(waveIdx);

        const wavePrompt = scenarioDef
          ? scenarioDef.waves[waveIdx]
          : scenarioText;

        await new Promise<void>((resolve, reject) => {
          runWaveSSE(wavePrompt, selectedModels, waveHistoryPerModel, (waveData) => {
            for (const modelId of selectedModels) {
              const d = waveData[modelId];
              const streamState = streamStates[modelId];
              const text = d?.text ?? streamState?.text ?? '';
              const fields = parseTacticalFields(text);
              const quality = computeQualityScore(fields, text);
              const wr: WaveResult = {
                waveIndex: waveIdx,
                responseText: text,
                latencyMs: d?.total ?? 0,
                ttftMs: d?.ttft ?? null,
                promptTokens: d?.promptTokens ?? 0,
                completionTokens: d?.completionTokens ?? 0,
                estimatedCostUsd: d?.cost ?? null,
                finishReason: 'stop',
                tacticalFields: fields,
                qualityScore: quality,
                hallucinationPenalties: [],
                error: streamStates[modelId]?.error ?? null,
              };
              allWaveResults[modelId] = [...(allWaveResults[modelId] ?? []), wr];

              waveHistoryPerModel[selectedModels.indexOf(modelId)] = [
                ...(waveHistoryPerModel[selectedModels.indexOf(modelId)] ?? []),
                [wavePrompt, text],
              ];
            }
            resolve();
          }, dynamicSystemPrompt).catch(reject);
        });
      }

      const results: ModelResult[] = selectedModels.map((modelId) => {
        const waves = allWaveResults[modelId] ?? [];
        const lastWave = waves[waves.length - 1];
        const totalLatency = waves.reduce((s, w) => s + w.latencyMs, 0);
        const totalPromptTokens = waves.reduce((s, w) => s + w.promptTokens, 0);
        const totalCompletionTokens = waves.reduce((s, w) => s + w.completionTokens, 0);
        const totalCost = waves.some((w) => w.estimatedCostUsd !== null)
          ? waves.reduce((s, w) => s + (w.estimatedCostUsd ?? 0), 0)
          : null;
        const errorWave = waves.find((w) => w.error !== null);
        const finalText = lastWave?.responseText ?? '';
        const finalFields = lastWave?.tacticalFields ?? {
          threatPriority: null,
          recommendedWeapon: null,
          coverProtocol: null,
          confidenceLevel: null,
        };

        const streamFinal = streamStates[modelId];
        const hasError = !!errorWave || !!streamFinal?.error;
        const linkStatus: LinkStatus = hasError
          ? (streamFinal?.targetState === 'MIA' ? 'MIA' : 'MIA')
          : totalLatency > 10_000
          ? 'DEGRADED'
          : 'ONLINE';

        return {
          modelId,
          callsign: PREDEFINED_SCENARIOS.find((s) => s.id === selectedScenario)?.id
            ? (PREDEFINED_SCENARIOS[0]?.id ?? modelId)
            : modelId,
          responseText: finalText,
          latencyMs: totalLatency,
          ttftMs: waves[0]?.ttftMs ?? null,
          promptTokens: totalPromptTokens,
          completionTokens: totalCompletionTokens,
          estimatedCostUsd: totalCost,
          finishReason: errorWave ? 'error' : 'stop',
          tacticalFields: finalFields,
          qualityScore: lastWave?.qualityScore ?? 0,
          error: hasError ? (errorWave?.error ?? streamFinal?.error ?? null) : null,
          hallucinationPenalties: lastWave?.hallucinationPenalties ?? [],
          spartanIndex: 0,
          linkStatus,
          waveResults: waves,
        };
      });

      const { AVAILABLE_MODELS } = await import('@/lib/models');
      for (const r of results) {
        const m = AVAILABLE_MODELS.find((m) => m.id === r.modelId);
        if (m) r.callsign = m.callsign;
      }

      for (const r of results) {
        if (!r.error) {
          r.spartanIndex = computeSpartanIndex(r.qualityScore, r.latencyMs, r.estimatedCostUsd, results);
        }
      }

      const run: BenchmarkRun = {
        id: generateId(),
        timestamp: new Date().toISOString(),
        scenarioName,
        scenarioPrompt: scenarioText,
        modelsUsed: selectedModels,
        results,
      };

      setCurrentRun(run);
      if (audioEnabled) playMissionComplete();

      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const history: BenchmarkRun[] = raw ? (JSON.parse(raw) as BenchmarkRun[]) : [];
        history.push(run);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      } catch {
        // localStorage unavailable
      }

      // Auto-trigger Cortana analysis 1.5 s after waves complete
      setTimeout(() => {
        void runCortanaAnalysis(run);
      }, 1500);
    } catch (err) {
      console.error('Mission failed:', err);
    } finally {
      setIsLoading(false);
      setCurrentWave(0);
    }
  }

  async function retryFailed() {
    if (!currentRun || retryLoading) return;
    const failedIds = currentRun.results
      .filter((r) => r.linkStatus !== 'ONLINE' || r.error !== null)
      .map((r) => r.modelId);
    if (failedIds.length === 0) return;

    setRetryLoading(true);
    try {
      const response = await fetch('/api/benchmark', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          models: failedIds,
          scenario: scenarioText,
          systemPrompt: SYSTEM_PROMPT,
          scenarioId: selectedScenario,
        }),
      });

      if (!response.ok) {
        const err = (await response.json()) as { error?: string };
        throw new Error(err.error ?? 'API error');
      }

      const retryResults = (await response.json()) as ModelResult[];

      setCurrentRun((prev) => {
        if (!prev) return prev;
        const merged = prev.results.map((existing) => {
          const retried = retryResults.find((r) => r.modelId === existing.modelId);
          return retried ?? existing;
        });
        return { ...prev, results: merged };
      });
    } catch (err) {
      console.error('Retry failed:', err);
    } finally {
      setRetryLoading(false);
    }
  }

  async function runCortanaAnalysis(runOverride?: BenchmarkRun) {
    const targetRun = runOverride ?? currentRun;
    if (!targetRun || cortanaLoading) return;
    setCortanaLoading(true);
    setCortanaAnalysis(null);
    if (audioEnabled) playCortanaActivate();

    try {
      const response = await fetch('/api/cortana-analysis', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          scenarioName: targetRun.scenarioName,
          scenarioPrompt: targetRun.scenarioPrompt,
          modelResults: targetRun.results.map((r) => ({
            callsign: r.callsign,
            responseText: r.responseText,
            qualityScore: r.qualityScore,
            latencyMs: r.latencyMs,
            spartanIndex: r.spartanIndex,
            error: r.error,
          })),
        }),
      });

      if (!response.ok) {
        const err = (await response.json()) as { error?: string };
        throw new Error(err.error ?? 'Cortana analysis failed');
      }

      const data = (await response.json()) as { analysis: string };
      setCortanaAnalysis(data.analysis);
      setCortanaTimestamp(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Cortana analysis error:', err);
      setCortanaAnalysis('CORTANA UPLINK FAILED: ' + String(err instanceof Error ? err.message : err));
      setCortanaTimestamp(new Date().toLocaleTimeString());
    } finally {
      setCortanaLoading(false);
    }
  }

  const sortedResults = currentRun
    ? [...currentRun.results].sort((a, b) => b.spartanIndex - a.spartanIndex)
    : [];

  const mvpModelId =
    sortedResults.length > 0 && !sortedResults[0].error ? sortedResults[0].modelId : undefined;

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

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <HeroSection
        onScrollToApp={() => mainRef.current?.scrollIntoView({ behavior: 'smooth' })}
        onScrollTo3D={() => arena3DRef.current?.scrollIntoView({ behavior: 'smooth' })}
      />
      <FeatureCards />
      <div ref={mainRef}>
    <div className="min-h-screen relative" style={{ background: 'var(--color-bg)' }}>
      <div className="scanlines pointer-events-none" />

      {/* ═══ Header ═══ */}
      <header
        className="border-b px-6 py-4"
        style={{
          borderColor: '#1e3a5f',
          background: 'linear-gradient(180deg, #0a1628 0%, #070d1a 100%)',
          borderBottom: '1px solid #00d4ff22',
        }}
      >
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-start gap-3">
              {/* Tiny helmet SVG */}
              <svg
                viewBox="0 0 200 240"
                width="32"
                height="38"
                xmlns="http://www.w3.org/2000/svg"
                style={{ filter: 'drop-shadow(0 0 6px #00d4ff66)', flexShrink: 0, marginTop: '2px' }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="hdr-body" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2a4a1a" />
                    <stop offset="100%" stopColor="#0d1a08" />
                  </linearGradient>
                  <linearGradient id="hdr-visor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff8c00" />
                    <stop offset="100%" stopColor="#ffd700" />
                  </linearGradient>
                </defs>
                <path d="M100 8 C60 8, 28 32, 24 72 L20 148 C20 168, 32 184, 52 192 L60 220 L140 220 L148 192 C168 184, 180 168, 180 148 L176 72 C172 32, 140 8, 100 8 Z" fill="url(#hdr-body)" stroke="#00d4ff" strokeWidth="2" />
                <path d="M100 8 L100 90" stroke="#00d4ff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
                <path d="M56 72 C56 64, 62 58, 72 56 L128 56 C138 56, 144 62, 144 72 L142 100 C142 108, 136 114, 126 116 L74 116 C64 116, 58 110, 58 100 Z" fill="url(#hdr-visor)" opacity="0.95" />
              </svg>
              <div>
                <h1
                  className="font-mono font-bold tracking-widest"
                  style={{
                    color: 'var(--color-accent)',
                    fontSize: 'clamp(0.9rem, 2vw, 1.3rem)',
                    textShadow: '0 0 20px rgba(0,212,255,0.6), 0 0 40px rgba(0,212,255,0.3)',
                    animation: 'hud-flicker 8s infinite',
                  }}
                >
                  SPARTAN // CORTANA TACTICAL BENCHMARK
                </h1>
                {/* Cyan gradient underline */}
                <div
                  style={{
                    height: '1px',
                    background: 'linear-gradient(90deg, transparent 0%, #00d4ff 40%, #00d4ff 60%, transparent 100%)',
                    marginTop: '3px',
                    opacity: 0.5,
                  }}
                />
                <p className="font-mono text-xs mt-1" style={{ color: '#6b7280', fontStyle: 'italic' }}>
                  El Benchmark Táctico para IAs en el Universo Halo
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {/* Status dot with double-ring pulse */}
              <div className="flex items-center gap-1.5 relative">
                <span className="relative flex items-center justify-center w-4 h-4">
                  <span
                    className="absolute inline-flex rounded-full"
                    style={{
                      width: '14px',
                      height: '14px',
                      background: 'rgba(74,222,128,0.2)',
                      animation: 'ring-pulse 1.5s ease-out infinite',
                    }}
                  />
                  <span
                    className="relative w-2 h-2 rounded-full"
                    style={{
                      background: '#4ade80',
                      boxShadow: '0 0 8px #4ade80',
                      animation: 'status-pulse 1.2s infinite',
                    }}
                  />
                </span>
                <span className="font-mono text-xs" style={{ color: '#4ade80' }}>
                  ONLINE
                </span>
              </div>

              <button
                onClick={() => setShowKeyModal(true)}
                className="font-mono text-xs px-3 py-1.5 rounded border hover:opacity-80 transition-opacity"
                style={{
                  borderColor: keyActive ? '#4ade80' : '#1e3a5f',
                  color: keyActive ? '#4ade80' : '#6b7280',
                  background: keyActive ? 'rgba(74,222,128,0.08)' : 'transparent',
                }}
              >
                🔑 {keyActive ? 'KEY ACTIVE' : 'API KEY'}
              </button>

              <button
                onClick={() => setShowLeaderboard((v) => !v)}
                className="font-mono text-xs px-3 py-1.5 rounded border hover:opacity-80 transition-opacity"
                style={{
                  borderColor: '#fbbf24',
                  color: '#fbbf24',
                  background: 'rgba(251,191,36,0.08)',
                }}
              >
                🏆 RANKING
              </button>

              <button
                onClick={() => { setSalaDeGuerraRunId(undefined); setShowSalaDeGuerra(true); }}
                className="font-mono text-xs px-3 py-1.5 rounded border hover:opacity-80 transition-opacity"
                style={{
                  borderColor: '#00d4ff',
                  color: '#00d4ff',
                  background: 'rgba(0,212,255,0.08)',
                }}
              >
                🗺 SALA DE GUERRA
              </button>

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
              <AudioToggle enabled={audioEnabled} onToggle={setAudioEnabled} />
            </div>
          </div>

          {/* Telemetry bar */}
          <div
            className="flex items-center gap-4 font-mono text-xs flex-wrap"
            style={{ color: '#6b7280', animation: 'data-scroll 4s ease-in-out infinite', fontFamily: 'var(--font-geist-mono)' }}
          >
            <span style={{ color: '#4ade80' }}>[AI UPLINK: ACTIVE]</span>
            <span>|</span>
            <span>[{now}]</span>
            <span>|</span>
            <span>[MISSION COUNT: {historyCount}]</span>
            {isLoading && (
              <>
                <span>|</span>
                <span style={{ color: 'var(--color-warn)' }}>
                  [WAVE {currentWave + 1}/{totalWaves} ACTIVE]
                </span>
              </>
            )}
            {keyActive && (
              <>
                <span>|</span>
                <span style={{ color: '#4ade80' }}>[USING SESSION KEY]</span>
              </>
            )}
          </div>
        </div>
      </header>

      <hr className="spartan-divider" style={{ margin: '0' }} />

      {/* ═══ Main Dashboard ═══ */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left column */}
          <div className="space-y-6">
            <div
              className="rounded border p-4"
              style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f', boxShadow: 'var(--hud-glow)' }}
            >
              <SpartanClassSelector selected={spartanClass} onChange={setSpartanClass} />
            </div>

            <div
              className="rounded border p-4"
              style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f', boxShadow: 'var(--hud-glow)' }}
            >
              <ModelSelector selected={selectedModels} onChange={setSelectedModels} />
            </div>

            <div
              className="rounded border p-4"
              style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f', boxShadow: 'var(--hud-glow)' }}
            >
              <ScenarioPanel
                selected={selectedScenario}
                customText={customScenario}
                onSelect={setSelectedScenario}
                onCustomChange={setCustomScenario}
              />
            </div>

            <Contrarreloj
              enabled={timerEnabled}
              duration={timerDuration}
              running={isLoading}
              onExpire={() => { setTimerExpired(true); setIsLoading(false); }}
              onToggle={setTimerEnabled}
              onDurationChange={setTimerDuration}
            />
            <GenerateMission onGenerated={(p: string) => { setSelectedScenario(null); setCustomScenario(p); }} />
            <button
              onClick={executeMission}
              disabled={!canExecute || isLoading}
              className="w-full py-3 rounded font-mono font-bold tracking-widest transition-all"
              style={{
                background: canExecute && !isLoading ? 'var(--color-accent)' : '#1e3a5f',
                color: canExecute && !isLoading ? '#000' : '#4b5563',
                cursor: canExecute && !isLoading ? 'pointer' : 'not-allowed',
                fontSize: '0.85rem',
                boxShadow: canExecute && !isLoading ? '0 0 20px rgba(0,212,255,0.4)' : undefined,
              }}
            >
              {isLoading
                ? `WAVE ${currentWave + 1}/${totalWaves} IN PROGRESS...`
                : '[ EXECUTE MISSION ]'}
            </button>

            {/* Active Spartan class badge */}
            {(() => {
              const sc = SPARTAN_CLASSES.find(c => c.id === spartanClass)!
              return (
                <div className="font-mono text-xs text-center tracking-widest" style={{ color: sc.color }}>
                  [{sc.name} — {sc.codename}]
                </div>
              )
            })()}

            {!canExecute && !isLoading && (
              <p className="font-mono text-xs text-center" style={{ color: '#4b5563' }}>
                {selectedModels.length < 2
                  ? 'Select at least 2 units'
                  : 'Select or enter a scenario'}
              </p>
            )}
          </div>

          {/* Right column */}
          <div>
            <hr className="spartan-divider lg:hidden" />
            {isLoading && (
              <div
                className="rounded border p-8 flex flex-col items-center justify-center gap-4"
                style={{
                  background: 'var(--color-surface)',
                  borderColor: 'var(--color-accent)',
                  minHeight: '300px',
                  boxShadow: 'var(--hud-glow)',
                }}
              >
                <div className="font-mono text-sm" style={{ color: 'var(--color-accent)' }}>
                  WAVE {currentWave + 1}/{totalWaves} — PROCESSING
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
                {Object.keys(streamStates).length > 0 && (
                  <div className="w-full space-y-2">
                    {selectedModels.map((modelId) => {
                      const ss = streamStates[modelId];
                      if (!ss) return null;
                      const { AVAILABLE_MODELS: models } =
                        require('@/lib/models') as typeof import('@/lib/models');
                      const callsign = models.find((m) => m.id === modelId)?.callsign ?? modelId;
                      return (
                        <div
                          key={modelId}
                          className="rounded border p-2 font-mono text-xs"
                          style={{ borderColor: '#1e3a5f', background: 'var(--color-surface-2)' }}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span style={{ color: 'var(--color-accent)' }}>{callsign}</span>
                            <span
                              style={{
                                color:
                                  ss.targetState === 'NEUTRALIZED'
                                    ? '#4ade80'
                                    : ss.targetState === 'IMPACT'
                                    ? '#ef4444'
                                    : ss.targetState === 'MIA'
                                    ? '#ef4444'
                                    : '#f59e0b',
                              }}
                            >
                              {ss.targetState}
                              {ss.ttftMs !== null && ss.targetState !== 'LOCKED'
                                ? ` ⚡${ss.ttftMs}ms`
                                : ''}
                            </span>
                          </div>
                          {ss.text && (
                            <div
                              className="overflow-hidden"
                              style={{ color: '#d1d5db', maxHeight: '60px', fontSize: '0.65rem' }}
                            >
                              {ss.text.slice(-200)}
                              <span
                                style={{
                                  display: 'inline-block',
                                  width: '5px',
                                  height: '10px',
                                  background: 'var(--color-accent)',
                                  marginLeft: '1px',
                                  animation: 'pulse 0.5s infinite',
                                  verticalAlign: 'middle',
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {!isLoading && !currentRun && (
              <div
                className="rounded border p-8 flex flex-col items-center justify-center"
                style={{
                  background: 'var(--color-surface)',
                  borderColor: '#1e3a5f',
                  minHeight: '300px',
                }}
              >
                <div className="font-mono text-xs text-center" style={{ color: '#4b5563' }}>
                  <div className="text-4xl mb-4" style={{ color: '#1e3a5f' }}>
                    ⬡
                  </div>
                  AWAITING MISSION PARAMETERS
                  <br />
                  <span style={{ color: '#374151' }}>
                    Select units and scenario, then execute
                  </span>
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
                    isMvp={result.modelId === mvpModelId}
                  />
                ))}

                {hasFailedModels && (
                  <button
                    onClick={retryFailed}
                    disabled={retryLoading}
                    className="w-full py-2 rounded border font-mono text-xs font-bold tracking-widest transition-all hover:opacity-80"
                    style={{
                      borderColor: 'var(--color-warn)',
                      color: 'var(--color-warn)',
                      background: 'rgba(245,158,11,0.08)',
                    }}
                  >
                    {retryLoading ? '🔁 RETRYING...' : '🔁 RETRY FAILED UNITS'}
                  </button>
                )}

                <div
                  className="rounded border p-4"
                  style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f', boxShadow: 'var(--hud-glow)' }}
                >
                  <h2
                    className="font-mono text-xs mb-3 tracking-widest"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    COMPARATIVE ANALYSIS
                  </h2>
                  <ComparisonTable results={currentRun.results} mvpModelId={mvpModelId} />
                </div>

                <div
                  className="rounded border p-4"
                  style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f', boxShadow: 'var(--hud-glow)' }}
                >
                  <h2
                    className="font-mono text-xs mb-3 tracking-widest"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    PERFORMANCE CHARTS
                  </h2>
                  <BenchmarkCharts results={currentRun.results} />
                </div>

                <div
                  className="rounded border p-4"
                  style={{ background: 'var(--color-surface)', borderColor: '#1e3a5f', boxShadow: 'var(--hud-glow)' }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h2
                      className="font-mono text-xs tracking-widest"
                      style={{ color: 'var(--color-accent)' }}
                    >
                      CORTANA INTEL REPORT
                    </h2>
                    <button
                      onClick={() => void runCortanaAnalysis()}
                      disabled={cortanaLoading}
                      className="font-mono text-xs px-3 py-1.5 rounded border hover:opacity-80 transition-opacity"
                      style={{
                        borderColor: '#a855f7',
                        color: '#a855f7',
                        background: 'rgba(168,85,247,0.08)',
                      }}
                    >
                      {cortanaLoading ? '⏳ ANALIZANDO...' : cortanaAnalysis ? '🔄 REANALIZAR' : '🤖 CORTANA ANALYSIS'}
                    </button>
                  </div>
                  {cortanaLoading && (
                    <div
                      className="rounded p-3 font-mono text-xs mb-3 flex items-center gap-2"
                      style={{
                        background: 'rgba(0,212,255,0.08)',
                        border: '1px solid #00d4ff55',
                        color: '#00d4ff',
                        boxShadow: '0 0 12px rgba(0,212,255,0.25)',
                      }}
                    >
                      <span style={{ animation: 'hud-flicker 1s infinite' }}>◈</span>
                      <span>CORTANA PROCESANDO DATOS TÁCTICOS</span>
                      <span className="inline-flex gap-0.5 ml-1">
                        {[0, 1, 2].map((i) => (
                          <span
                            key={i}
                            style={{
                              animation: `pulse ${0.5 + i * 0.15}s infinite`,
                              color: '#00d4ff',
                            }}
                          >
                            .
                          </span>
                        ))}
                      </span>
                    </div>
                  )}
                  {cortanaAnalysis ? (
                    <>
                      {/* Cortana avatar header */}
                      <div
                        className="flex items-center gap-2 mb-2 pb-2 font-mono text-xs"
                        style={{ borderBottom: '1px solid #00d4ff33' }}
                      >
                        <div
                          className="flex items-center justify-center rounded-full font-bold"
                          style={{
                            width: '28px',
                            height: '28px',
                            background: '#001a2a',
                            border: '2px solid #00d4ff',
                            color: '#00d4ff',
                            fontSize: '0.75rem',
                            boxShadow: '0 0 10px rgba(0,212,255,0.6)',
                            flexShrink: 0,
                          }}
                        >
                          C
                        </div>
                        <div>
                          <div style={{ color: '#00d4ff' }}>CORTANA — IA CLASE SMART, UNSC INFINITY</div>
                          {cortanaTimestamp && (
                            <div style={{ color: '#4b5563', fontSize: '0.65rem' }}>
                              Generado a las {cortanaTimestamp}
                            </div>
                          )}
                        </div>
                      </div>
                      <div
                        className="rounded p-4 font-mono text-xs overflow-y-auto"
                        style={{
                          background: 'var(--color-surface-2)',
                          border: '2px solid',
                          borderImage: 'linear-gradient(135deg, #00d4ff, #a855f7) 1',
                          maxHeight: '400px',
                          color: '#d1d5db',
                          whiteSpace: 'pre-wrap',
                          lineHeight: 1.6,
                        }}
                      >
                        {cortanaAnalysis}
                      </div>
                    </>
                  ) : (
                    <div
                      className="rounded p-3 font-mono text-xs"
                      style={{ color: '#4b5563', background: 'var(--color-surface-2)' }}
                    >
                      Click CORTANA ANALYSIS to get an AI audit of all tactical decisions.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ═══ 3D COMBAT SIM — always visible below dashboard ═══ */}
      <div ref={arena3DRef}>
      <section style={{ background: 'var(--color-bg)', borderTop: '1px solid #00d4ff33' }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-mono text-xs tracking-widest" style={{ color: 'var(--color-accent)' }}>
              ◈ SIMULACIÓN DE COMBATE 3D — ARENA HOLOGRÁFICA
            </h2>
          </div>
          <HolomesaView
            missionActive={isLoading}
            currentWave={currentWave + 1}
            waveComplete={[
              !isLoading && (currentRun?.results.length ?? 0) > 0,
              !isLoading && (currentRun?.results.length ?? 0) > 0 && (currentRun?.results[0]?.waveResults?.length ?? 0) >= 2,
              !isLoading && (currentRun?.results.length ?? 0) > 0 && (currentRun?.results[0]?.waveResults?.length ?? 0) >= 3,
            ]}
            modelResults={currentRun?.results ?? []}
            selectedModelId={holomesaModelId || (currentRun?.results[0]?.modelId ?? '')}
            onModelSelect={setHolomesaModelId}
            isCortanaSpeaking={cortanaLoading}
            spartanArmorColor={SPARTAN_CLASSES.find(c => c.id === spartanClass)?.armorColor}
          />
        </div>
      </section>
      </div>{/* end arena3DRef */}

      {/* History Modal */}
      {showLeaderboard && (
        <Leaderboard onClose={() => setShowLeaderboard(false)} />
      )}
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
            <MissionHistory
                onReplay={(run) => {
                  setSalaDeGuerraRunId(run.id);
                  setShowHistory(false);
                  setShowSalaDeGuerra(true);
                }}
              />
          </div>
        </div>
      )}

      {showSalaDeGuerra && (
        <SalaDeGuerra
          onClose={() => setShowSalaDeGuerra(false)}
          initialRunId={salaDeGuerraRunId}
        />
      )}

      {showKeyModal && (
        <KeyModal
          onClose={() => {
            setShowKeyModal(false);
            setKeyActive(!!getSessionKey());
          }}
        />
      )}

      <OnboardingTour />

      <style jsx global>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        @keyframes flash {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
      `}</style>
    </div>
      </div>{/* end mainRef wrapper */}
      <Footer />
    </>
  );
}
