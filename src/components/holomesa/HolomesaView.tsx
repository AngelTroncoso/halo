'use client';
import { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import TacticalArena from './TacticalArena';
import SpartanUnit, { type SpartanAnimState } from './SpartanUnit';
import EnemyTargets, { type EnemyState } from './EnemyTargets';
import HUDOverlay3D from './HUDOverlay3D';
import CameraController, { type CameraMode } from './CameraController';
import Projectile from './Projectile';
import CortanaHologram from './CortanaHologram';
import type { ModelResult } from '@/types';

interface HolomesaViewProps {
  missionActive: boolean;
  currentWave: number;
  waveComplete: boolean[];
  modelResults: ModelResult[];
  selectedModelId: string;
  onModelSelect: (id: string) => void;
  isCortanaSpeaking: boolean;
  spartanArmorColor?: string;
}

function WebGLFallback() {
  return (
    <div className="flex items-center justify-center h-full bg-[#0a0f1a] border border-cyan-900 rounded">
      <div className="text-center font-mono">
        <div className="text-red-400 text-2xl mb-2">⚠</div>
        <div className="text-cyan-400 text-sm tracking-widest">HOLOGRAPHIC DISPLAY UNAVAILABLE</div>
        <div className="text-gray-500 text-xs mt-1">WebGL not supported on this terminal</div>
      </div>
    </div>
  );
}

export default function HolomesaView({
  missionActive,
  currentWave,
  waveComplete,
  modelResults,
  selectedModelId,
  onModelSelect,
  isCortanaSpeaking,
  spartanArmorColor = '#2d4a1e',
}: HolomesaViewProps) {
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [cameraMode, setCameraMode] = useState<CameraMode>('ORBIT');
  const [projectileActive, setProjectileActive] = useState(false);
  const [waveCompleteMsg, setWaveCompleteMsg] = useState<string | null>(null);
  const prevWaveRef = useRef(currentWave);
  const prevActiveRef = useRef(missionActive);

  // Check WebGL
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl');
      if (!ctx) setWebGLSupported(false);
    } catch {
      setWebGLSupported(false);
    }
  }, []);

  const selectedResult = modelResults.find((r) => r.modelId === selectedModelId) ?? modelResults[0] ?? null;

  // Derive Spartan anim state
  let spartanAnim: SpartanAnimState = 'IDLE';
  if (selectedResult) {
    const hasAlert =
      (selectedResult.hallucinationPenalties?.length ?? 0) > 0 ||
      selectedResult.linkStatus === 'MIA' ||
      selectedResult.linkStatus === 'TIMEOUT';
    if (hasAlert) {
      spartanAnim = 'ALERT';
    } else if (missionActive && currentWave > 0) {
      spartanAnim = 'AIMING';
    } else if (!missionActive && modelResults.length > 0) {
      spartanAnim = 'IDLE';
    }
  } else if (missionActive) {
    spartanAnim = 'AIMING';
  }

  // Derive enemy states per wave
  const enemyStates: EnemyState[] = [0, 1, 2].map((waveIdx) => {
    if (!missionActive && modelResults.length === 0) return 'ACTIVE';
    if (currentWave > waveIdx) {
      const wr = selectedResult?.waveResults?.[waveIdx];
      if (!wr) return 'ACTIVE';
      if (wr.error || wr.qualityScore <= 60) return 'ESCAPED';
      return 'NEUTRALIZED';
    }
    if (currentWave === waveIdx + 1) return 'IMPACTED';
    return 'ACTIVE';
  });

  // Fire projectile when wave advances
  useEffect(() => {
    if (currentWave > prevWaveRef.current && missionActive) {
      setProjectileActive(true);
    }
    prevWaveRef.current = currentWave;
  }, [currentWave, missionActive]);

  // Show wave complete banner
  useEffect(() => {
    if (waveComplete.length > 0) {
      const completedCount = waveComplete.filter(Boolean).length;
      if (completedCount > 0) {
        const waveIdx = completedCount - 1;
        const wr = selectedResult?.waveResults?.[waveIdx];
        const neutralized = wr && !wr.error && wr.qualityScore > 60;
        const msg = neutralized
          ? `✓ WAVE ${completedCount} COMPLETE — ENEMY NEUTRALIZED`
          : `⚠ WAVE ${completedCount} COMPLETE — TARGET ESCAPED`;
        setWaveCompleteMsg(msg);
        setTimeout(() => setWaveCompleteMsg(null), 2500);
      }
    }
  }, [waveComplete, selectedResult]);

  // Reset on new mission
  useEffect(() => {
    if (missionActive && !prevActiveRef.current) {
      setProjectileActive(false);
      setWaveCompleteMsg(null);
    }
    prevActiveRef.current = missionActive;
  }, [missionActive]);

  const shieldStatus =
    selectedResult
      ? (selectedResult.waveResults?.[0]?.hallucinationPenalties?.some(
          (p) => p.rule === 'shield_contradiction'
        )
          ? 'DOWN'
          : 'FULL')
      : 'FULL';

  const showAlert =
    !!selectedResult &&
    ((selectedResult.hallucinationPenalties?.length ?? 0) > 0 ||
      selectedResult.linkStatus === 'MIA' ||
      selectedResult.linkStatus === 'TIMEOUT');

  if (!webGLSupported) return <WebGLFallback />;

  return (
    <div className="w-full">
      {/* Canvas */}
      <div className="relative w-full" style={{ height: 'min(70vh, 680px)' }}>
        {/* Standing by label */}
        {modelResults.length === 0 && !missionActive && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 font-mono text-xs text-cyan-700 tracking-widest animate-pulse">
            ◈ AWAITING MISSION ORDERS ◈
          </div>
        )}

        <Canvas
          shadows
          camera={{ position: [0, 4, 9], fov: 52 }}
          style={{ background: '#070d1a', borderRadius: 8, border: '1px solid #00d4ff22' }}
          className="w-full h-full"
          gl={{ antialias: true }}
        >
          <TacticalArena />
          <SpartanUnit
            animState={spartanAnim}
            onFireComplete={() => setProjectileActive(false)}
            armorColor={spartanArmorColor}
          />
          <EnemyTargets
            waveStates={enemyStates}
            shieldStatus={shieldStatus}
          />
          <Projectile
            active={projectileActive}
            onComplete={() => setProjectileActive(false)}
          />
          <HUDOverlay3D
            modelName={selectedResult?.callsign ?? selectedResult?.modelId?.split('/').pop() ?? ''}
            currentWave={currentWave}
            ttftMs={selectedResult?.ttftMs ?? null}
            totalMs={selectedResult?.latencyMs ?? null}
            spartanIndex={selectedResult?.spartanIndex ?? null}
            linkStatus={selectedResult?.linkStatus ?? null}
            showAlert={showAlert}
            waveCompleteMsg={waveCompleteMsg}
            enemyCount={enemyStates.filter((s) => s === 'ACTIVE' || s === 'IMPACTED').length}
          />
          <CameraController mode={cameraMode} />
          <CortanaHologram
            isActive={missionActive}
            isSpeaking={isCortanaSpeaking}
            visible={true}
          />
        </Canvas>
      </div>

      {/* Controls bar — below canvas */}
      <div
        className="flex gap-2 mt-2 items-center justify-between font-mono text-xs"
        style={{ borderTop: '1px solid #00d4ff22', paddingTop: '8px' }}
      >
        {/* Camera mode toggle */}
        <div className="flex items-center gap-1 bg-gray-900/90 border border-cyan-900 rounded px-1 py-1">
          <button
            onClick={() => setCameraMode('ORBIT')}
            className={`px-2 py-1 rounded text-xs font-mono tracking-widest transition-all ${
              cameraMode === 'ORBIT' ? 'bg-cyan-500 text-black' : 'text-gray-400 hover:text-cyan-400'
            }`}
          >
            🌐 ORBIT
          </button>
          <button
            onClick={() => setCameraMode('TACTICAL')}
            className={`px-2 py-1 rounded text-xs font-mono tracking-widest transition-all ${
              cameraMode === 'TACTICAL' ? 'bg-cyan-500 text-black' : 'text-gray-400 hover:text-cyan-400'
            }`}
          >
            🗺 TACTICAL
          </button>
        </div>

        {/* Model selector */}
        {modelResults.length > 0 && (
          <select
            value={selectedModelId}
            onChange={(e) => onModelSelect(e.target.value)}
            className="bg-gray-900/90 border border-cyan-900 text-cyan-400 text-xs font-mono px-2 py-1 rounded tracking-wide"
          >
            {modelResults.map((r) => (
              <option key={r.modelId} value={r.modelId}>
                {r.callsign || r.modelId.split('/').pop() || r.modelId}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
