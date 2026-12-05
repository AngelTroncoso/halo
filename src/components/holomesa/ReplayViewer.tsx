'use client';
import { useRef, useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { useFrame } from '@react-three/fiber';
import TacticalArena from './TacticalArena';
import SpartanUnit from './SpartanUnit';
import type { SpartanAnimState } from './SpartanUnit';
import EnemyTargets from './EnemyTargets';
import type { EnemyState } from './EnemyTargets';
import HUDOverlay3D from './HUDOverlay3D';
import CameraController from './CameraController';
import Projectile from './Projectile';
import CortanaHologram from './CortanaHologram';
import type { BenchmarkRun } from '@/types';

// ─── Replay timeline types ───────────────────────────────────────────────────

interface ReplayEvent {
  timeMs: number;
  type: 'wave-start' | 'ttft' | 'wave-complete' | 'mission-complete';
  waveIndex: number;
  modelId: string;
  qualityScore?: number;
  latencyMs?: number;
}

// ─── Build timeline from run ─────────────────────────────────────────────────

function buildTimeline(run: BenchmarkRun): ReplayEvent[] {
  // Find featured model (MVP = highest spartanIndex)
  const featured = run.results.reduce((a, b) =>
    (a.spartanIndex ?? 0) >= (b.spartanIndex ?? 0) ? a : b
  , run.results[0]);

  if (!featured) return [];

  const events: ReplayEvent[] = [];
  let cursor = 0;

  const waveResults = featured.waveResults ?? [];
  const wavesToPlay = Math.min(3, waveResults.length > 0 ? waveResults.length : 1);

  for (let wi = 0; wi < wavesToPlay; wi++) {
    const wr = waveResults[wi];
    const waveStart = cursor;
    const ttftMs = wr?.ttftMs ?? 800;
    const latencyMs = Math.max(wr?.latencyMs ?? 1000, 1000);
    const quality = wr?.qualityScore ?? 0;

    events.push({ timeMs: waveStart, type: 'wave-start', waveIndex: wi, modelId: featured.modelId });
    events.push({ timeMs: waveStart + ttftMs, type: 'ttft', waveIndex: wi, modelId: featured.modelId });
    events.push({
      timeMs: waveStart + latencyMs,
      type: 'wave-complete',
      waveIndex: wi,
      modelId: featured.modelId,
      qualityScore: quality,
      latencyMs,
    });

    cursor = waveStart + latencyMs + 500;
  }

  const totalRaw = cursor;
  events.push({ timeMs: totalRaw, type: 'mission-complete', waveIndex: wavesToPlay - 1, modelId: featured.modelId });

  // Scale so total fits in ~12 seconds
  const speedFactor = Math.max(1, totalRaw / 12000);
  return events.map((e) => ({ ...e, timeMs: e.timeMs / speedFactor }));
}

// ─── ReplayAnimator (runs inside Canvas) ────────────────────────────────────

interface ReplayAnimatorProps {
  timeline: ReplayEvent[];
  replayTimeRef: React.MutableRefObject<number>;
  playingRef: React.MutableRefObject<boolean>;
  eventIndexRef: React.MutableRefObject<number>;
  onWaveStart: (waveIndex: number) => void;
  onTtft: (waveIndex: number) => void;
  onWaveComplete: (waveIndex: number, quality: number) => void;
  onMissionComplete: () => void;
}

function ReplayAnimator({
  timeline,
  replayTimeRef,
  playingRef,
  eventIndexRef,
  onWaveStart,
  onTtft,
  onWaveComplete,
  onMissionComplete,
}: ReplayAnimatorProps) {
  useFrame((_state, delta) => {
    if (!playingRef.current) return;
    replayTimeRef.current += delta * 1000;

    while (
      eventIndexRef.current < timeline.length &&
      replayTimeRef.current >= timeline[eventIndexRef.current].timeMs
    ) {
      const evt = timeline[eventIndexRef.current];
      eventIndexRef.current += 1;

      if (evt.type === 'wave-start') {
        onWaveStart(evt.waveIndex);
      } else if (evt.type === 'ttft') {
        onTtft(evt.waveIndex);
      } else if (evt.type === 'wave-complete') {
        onWaveComplete(evt.waveIndex, evt.qualityScore ?? 0);
      } else if (evt.type === 'mission-complete') {
        onMissionComplete();
      }
    }
  });

  return null;
}

// ─── ReplayViewer ────────────────────────────────────────────────────────────

interface ReplayViewerProps {
  run: BenchmarkRun;
  onBack: () => void;
}

export default function ReplayViewer({ run, onBack }: ReplayViewerProps) {
  const featured = run.results.reduce((a, b) =>
    (a.spartanIndex ?? 0) >= (b.spartanIndex ?? 0) ? a : b
  , run.results[0]);

  const timeline = buildTimeline(run);
  const totalDurationMs = timeline.length > 0 ? timeline[timeline.length - 1].timeMs : 12000;

  // Refs (no re-render on change)
  const replayTimeRef = useRef<number>(0);
  const playingRef = useRef<boolean>(false);
  const eventIndexRef = useRef<number>(0);

  // Display state
  const [playing, setPlaying] = useState(false);
  const [replayTime, setReplayTime] = useState(0);
  const [currentWave, setCurrentWave] = useState(0);
  const [spartanAnim, setSpartanAnim] = useState<SpartanAnimState>('IDLE');
  const [enemyStates, setEnemyStates] = useState<EnemyState[]>(['ACTIVE', 'ACTIVE', 'ACTIVE']);
  const [projectileActive, setProjectileActive] = useState(false);
  const [waveLabel, setWaveLabel] = useState('');
  const [completed, setCompleted] = useState(false);

  // Update display time every 200ms while playing
  const displayIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function startDisplayTimer() {
    if (displayIntervalRef.current) clearInterval(displayIntervalRef.current);
    displayIntervalRef.current = setInterval(() => {
      setReplayTime(replayTimeRef.current);
    }, 200);
  }

  function stopDisplayTimer() {
    if (displayIntervalRef.current) {
      clearInterval(displayIntervalRef.current);
      displayIntervalRef.current = null;
    }
  }

  function play() {
    if (completed) return;
    playingRef.current = true;
    setPlaying(true);
    startDisplayTimer();
  }

  function pause() {
    playingRef.current = false;
    setPlaying(false);
    stopDisplayTimer();
  }

  function reset() {
    playingRef.current = false;
    replayTimeRef.current = 0;
    eventIndexRef.current = 0;
    setPlaying(false);
    setReplayTime(0);
    setCurrentWave(0);
    setSpartanAnim('IDLE');
    setEnemyStates(['ACTIVE', 'ACTIVE', 'ACTIVE']);
    setProjectileActive(false);
    setWaveLabel('');
    setCompleted(false);
    stopDisplayTimer();
  }

  // Callbacks for animator events
  const handleWaveStart = useCallback((waveIndex: number) => {
    setCurrentWave(waveIndex);
    setEnemyStates((prev) => {
      const next = [...prev] as EnemyState[];
      next[waveIndex] = 'ACTIVE';
      return next;
    });
    setSpartanAnim('AIMING');
    setWaveLabel(`OLEADA ${waveIndex + 1}/3`);
  }, []);

  const handleTtft = useCallback((waveIndex: number) => {
    setSpartanAnim('FIRING');
    setProjectileActive(true);
    setEnemyStates((prev) => {
      const next = [...prev] as EnemyState[];
      next[waveIndex] = 'IMPACTED';
      return next;
    });
  }, []);

  const handleWaveComplete = useCallback((waveIndex: number, quality: number) => {
    setEnemyStates((prev) => {
      const next = [...prev] as EnemyState[];
      next[waveIndex] = quality > 60 ? 'NEUTRALIZED' : 'ESCAPED';
      return next;
    });
    setSpartanAnim(quality > 60 ? 'IDLE' : 'ALERT');
  }, []);

  const handleMissionComplete = useCallback(() => {
    setCompleted(true);
    setSpartanAnim('IDLE');
    playingRef.current = false;
    setPlaying(false);
    stopDisplayTimer();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Elapsed / total display
  const elapsedSec = (replayTime / 1000).toFixed(1);
  const totalSec = (totalDurationMs / 1000).toFixed(1);

  // Wave dot indicators
  const waveDots = [0, 1, 2].map((i) => {
    const state = enemyStates[i];
    const color =
      state === 'NEUTRALIZED' ? '#00ff88' :
      state === 'ESCAPED' ? '#f59e0b' :
      state === 'IMPACTED' ? '#ef4444' :
      i === currentWave && playing ? '#00d4ff' : '#1e3a5f';
    return color;
  });

  // Featured model wave data for the info panel
  const waveData = featured?.waveResults ?? [];

  return (
    <div
      style={{
        width: '100%',
        height: 'min(75vh, 700px)',
        background: '#070d1a',
        display: 'flex',
        flexDirection: 'row',
        gap: 0,
        borderRadius: 8,
        overflow: 'hidden',
        border: '1px solid #00d4ff33',
      }}
    >
      {/* Left: canvas + controls */}
      <div style={{ flex: '0 0 70%', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Canvas */}
        <div style={{ flex: 1, minHeight: 0 }}>
          <Canvas
            shadows
            camera={{ position: [0, 4, 9], fov: 52 }}
            style={{ background: '#070d1a', width: '100%', height: '100%' }}
            gl={{ antialias: true }}
          >
            <TacticalArena />
            <SpartanUnit
              animState={spartanAnim}
              armorColor="#2d4a1e"
              onFireComplete={() => { /* projectile handles its own completion */ }}
            />
            <EnemyTargets waveStates={enemyStates} shieldStatus="FULL" />
            <Projectile
              active={projectileActive}
              onComplete={() => setProjectileActive(false)}
            />
            <CortanaHologram isActive={playing} isSpeaking={false} visible={true} />
            <CameraController mode="ORBIT" />
            <HUDOverlay3D
              modelName={featured?.callsign ?? ''}
              currentWave={currentWave + 1}
              ttftMs={featured?.ttftMs ?? null}
              totalMs={featured?.latencyMs ?? null}
              spartanIndex={featured?.spartanIndex ?? null}
              linkStatus={featured?.linkStatus ?? null}
              showAlert={false}
              waveCompleteMsg={completed ? '✓ MISIÓN COMPLETADA' : waveLabel}
              enemyCount={enemyStates.filter((s) => s === 'ACTIVE' || s === 'IMPACTED').length}
            />
            <ReplayAnimator
              timeline={timeline}
              replayTimeRef={replayTimeRef}
              playingRef={playingRef}
              eventIndexRef={eventIndexRef}
              onWaveStart={handleWaveStart}
              onTtft={handleTtft}
              onWaveComplete={handleWaveComplete}
              onMissionComplete={handleMissionComplete}
            />
          </Canvas>
        </div>

        {/* Controls bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            background: 'rgba(4,8,16,0.95)',
            borderTop: '1px solid #00d4ff22',
            flexShrink: 0,
            flexWrap: 'wrap',
          }}
        >
          <button
            onClick={onBack}
            className="font-mono text-xs px-2 py-1 rounded border hover:opacity-80 transition-opacity"
            style={{ borderColor: '#1e3a5f', color: '#6b7280', background: 'transparent' }}
          >
            ◀ VOLVER
          </button>

          <button
            onClick={playing ? pause : play}
            disabled={completed && !playing}
            className="font-mono text-xs px-3 py-1 rounded border hover:opacity-80 transition-opacity"
            style={{
              borderColor: '#00d4ff',
              color: '#00d4ff',
              background: 'rgba(0,212,255,0.1)',
              opacity: completed && !playing ? 0.4 : 1,
            }}
          >
            {playing ? '⏸ PAUSAR' : '▶ REPRODUCIR'}
          </button>

          <button
            onClick={reset}
            className="font-mono text-xs px-2 py-1 rounded border hover:opacity-80 transition-opacity"
            style={{ borderColor: '#1e3a5f', color: '#9ca3af', background: 'transparent' }}
          >
            ⏮ REINICIAR
          </button>

          <span className="font-mono text-xs" style={{ color: '#00d4ff', marginLeft: 4 }}>
            {featured?.callsign ?? '—'}
          </span>

          <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginLeft: 4 }}>
            {waveDots.map((color, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: color,
                  boxShadow: color !== '#1e3a5f' ? `0 0 4px ${color}` : 'none',
                  transition: 'background 0.3s, box-shadow 0.3s',
                }}
              />
            ))}
          </div>

          <span className="font-mono text-xs" style={{ color: '#6b7280', marginLeft: 'auto' }}>
            {elapsedSec}s / {totalSec}s
          </span>

          {completed && (
            <span className="font-mono text-xs" style={{ color: '#00ff88' }}>
              ✓ COMPLETADO
            </span>
          )}
        </div>
      </div>

      {/* Right: model info panel */}
      <div
        style={{
          flex: '0 0 30%',
          display: 'flex',
          flexDirection: 'column',
          borderLeft: '1px solid #00d4ff22',
          background: 'rgba(4,8,16,0.95)',
          overflowY: 'auto',
          padding: '12px',
          gap: 8,
          minWidth: 0,
        }}
      >
        <div className="font-mono text-xs tracking-widest" style={{ color: '#3b82f6', marginBottom: 4 }}>
          ◈ DATOS DE COMBATE
        </div>

        {/* Callsign */}
        <div
          className="font-mono text-sm font-bold"
          style={{ color: '#00d4ff', textShadow: '0 0 8px #00d4ff66', letterSpacing: 2 }}
        >
          {featured?.callsign ?? '—'}
        </div>

        {/* Scenario */}
        <div className="font-mono" style={{ color: '#6b7280', fontSize: '0.65rem' }}>
          {run.scenarioName}
        </div>

        <div style={{ height: '1px', background: '#1e3a5f', margin: '4px 0' }} />

        {/* Per-wave stats */}
        {waveData.length === 0 && (
          <div className="font-mono text-xs" style={{ color: '#4b5563' }}>
            SIN DATOS DE OLEADA
          </div>
        )}
        {waveData.map((wr, wi) => {
          const maxBar = 300;
          const barW = Math.min(100, ((wr.latencyMs ?? 0) / maxBar) * 100);
          const qColor =
            wr.qualityScore >= 70 ? '#00ff88' :
            wr.qualityScore >= 40 ? '#f59e0b' : '#ef4444';

          return (
            <div key={wi} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.6rem',
                    padding: '1px 5px',
                    borderRadius: 2,
                    background: '#1e3a5f',
                    color: '#00d4ff',
                    letterSpacing: 1,
                  }}
                >
                  W{wi + 1}
                </span>
                <span className="font-mono" style={{ fontSize: '0.65rem', color: '#9ca3af' }}>
                  {wr.latencyMs}ms
                </span>
                {wr.ttftMs !== null && (
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '0.6rem',
                      padding: '1px 4px',
                      borderRadius: 2,
                      background: 'rgba(0,212,255,0.1)',
                      color: '#00d4ff',
                      border: '1px solid #00d4ff33',
                    }}
                  >
                    ⚡{wr.ttftMs}ms
                  </span>
                )}
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.6rem',
                    padding: '1px 4px',
                    borderRadius: 2,
                    background: `${qColor}18`,
                    color: qColor,
                    border: `1px solid ${qColor}44`,
                    marginLeft: 'auto',
                  }}
                >
                  {wr.qualityScore}/100
                </span>
              </div>

              {/* Latency bar */}
              <div
                style={{
                  width: '100%',
                  height: 4,
                  background: '#1e3a5f',
                  borderRadius: 2,
                  overflow: 'hidden',
                  marginBottom: 4,
                }}
              >
                <div
                  style={{
                    width: `${barW}%`,
                    height: '100%',
                    background: '#00d4ff',
                    borderRadius: 2,
                    transition: 'width 0.5s',
                  }}
                />
              </div>

              {/* Response snippet */}
              {wr.responseText && (
                <div
                  className="font-mono"
                  style={{
                    fontSize: '0.6rem',
                    color: '#6b7280',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    lineHeight: 1.5,
                  }}
                >
                  {wr.responseText.slice(0, 150)}
                  {wr.responseText.length > 150 ? '…' : ''}
                </div>
              )}
            </div>
          );
        })}

        <div style={{ height: '1px', background: '#1e3a5f', margin: '4px 0' }} />

        {/* Total Spartan Index */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="font-mono text-xs" style={{ color: '#6b7280' }}>SPARTAN INDEX</span>
          <span
            className="font-mono font-bold"
            style={{
              fontSize: '1.1rem',
              color:
                (featured?.spartanIndex ?? 0) >= 70 ? '#fbbf24' :
                (featured?.spartanIndex ?? 0) >= 50 ? '#00d4ff' : '#6b7280',
              textShadow: '0 0 8px currentColor',
            }}
          >
            {featured?.spartanIndex?.toFixed(0) ?? '—'}
          </span>
        </div>
      </div>
    </div>
  );
}
