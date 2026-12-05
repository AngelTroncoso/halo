'use client';
import { Suspense, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import ModelErrorBoundary from './ModelErrorBoundary';
import GltfEnemy from './GltfEnemy';

export type EnemyState = 'ACTIVE' | 'IMPACTED' | 'NEUTRALIZED' | 'ESCAPED';

interface EnemyProps {
  position: [number, number, number];
  state: EnemyState;
  waveLabel: string;
  shieldStatus: 'FULL' | 'PARTIAL' | 'DOWN';
}

function EnemyPrimitive({ position, state, waveLabel, shieldStatus }: EnemyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const shieldRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const flickerRef = useRef(0);
  const [localPos, setLocalPos] = useState<[number, number, number]>(position);

  useEffect(() => {
    setLocalPos(position);
  }, [position]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();

    if (state === 'ACTIVE') {
      groupRef.current.rotation.y += delta * 0.4;
      groupRef.current.position.y = position[1] + Math.sin(t * 1.5) * 0.08;
      if (shieldRef.current && shieldStatus !== 'DOWN') {
        const mat = shieldRef.current.material as THREE.MeshPhysicalMaterial;
        const base = shieldStatus === 'FULL' ? 0.18 : 0.09;
        mat.opacity = base + Math.sin(t * 2) * 0.03;
      }
    }

    if (state === 'IMPACTED') {
      flickerRef.current += delta * 20;
      if (shieldRef.current) {
        const mat = shieldRef.current.material as THREE.MeshPhysicalMaterial;
        mat.opacity = Math.abs(Math.sin(flickerRef.current)) * 0.4;
      }
      if (bodyRef.current) {
        const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.35 + Math.sin(t * 15) * 0.2;
      }
    }

    if (state === 'NEUTRALIZED') {
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x, -Math.PI / 2, delta * 2
      );
      if (bodyRef.current) {
        const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
        mat.color.lerp(new THREE.Color('#2a2a2a'), delta * 2);
        mat.emissiveIntensity = 0;
      }
      if (shieldRef.current) {
        const mat = shieldRef.current.material as THREE.MeshPhysicalMaterial;
        mat.opacity = Math.max(0, mat.opacity - delta * 2);
      }
    }

    if (state === 'ESCAPED') {
      groupRef.current.position.z = THREE.MathUtils.lerp(
        groupRef.current.position.z, position[2] - 12, delta * 1.5
      );
      if (bodyRef.current) {
        const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
        mat.emissive.set('#f59e0b');
        mat.emissiveIntensity = 0.5 + Math.sin(t * 8) * 0.3;
      }
    }
  });

  const shieldOpacity = shieldStatus === 'FULL' ? 0.18 : shieldStatus === 'PARTIAL' ? 0.09 : 0;
  const hpPercent = state === 'NEUTRALIZED' ? 0 : state === 'IMPACTED' ? 50 : 100;
  const hpColor = hpPercent > 60 ? '#8b5cf6' : hpPercent > 30 ? '#f59e0b' : '#ef4444';

  return (
    <group ref={groupRef} position={localPos} scale={[1.4, 1.4, 1.4]}>
      {/* Body — Covenant Elite */}
      <mesh ref={bodyRef} position={[0, 1.2, 0]} castShadow>
        <capsuleGeometry args={[0.3, 1.4, 4, 8]} />
        <meshStandardMaterial
          color="#1e0a35"
          roughness={0.3}
          metalness={0.85}
          emissive="#6b21a8"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Head */}
      <mesh position={[0, 2.3, 0]} castShadow>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshStandardMaterial
          color="#160726"
          roughness={0.2}
          metalness={0.9}
          emissive="#7c3aed"
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Angular shoulder fins */}
      <mesh position={[-0.5, 1.6, 0]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[0.5, 0.15, 0.4]} />
        <meshStandardMaterial
          color="#2d1a4a"
          roughness={0.25}
          metalness={0.95}
          emissive="#8b5cf6"
          emissiveIntensity={0.2}
        />
      </mesh>
      <mesh position={[0.5, 1.6, 0]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.5, 0.15, 0.4]} />
        <meshStandardMaterial
          color="#2d1a4a"
          roughness={0.25}
          metalness={0.95}
          emissive="#8b5cf6"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Energy shield — MeshPhysicalMaterial */}
      {shieldStatus !== 'DOWN' && state !== 'NEUTRALIZED' && (
        <mesh ref={shieldRef}>
          <sphereGeometry args={[0.9, 16, 12]} />
          <meshPhysicalMaterial
            color="#00d4ff"
            transparent
            opacity={shieldOpacity}
            roughness={0.0}
            metalness={0.0}
            transmission={0.85}
            thickness={0.3}
            emissive="#00d4ff"
            emissiveIntensity={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* HP/Shield bar */}
      <Html position={[0, 3.1, 0]} center>
        <div style={{ pointerEvents: 'none', textAlign: 'center', minWidth: 80 }}>
          <div style={{ fontSize: 9, color: '#8b5cf6', fontFamily: 'monospace', letterSpacing: 2, marginBottom: 2 }}>
            {waveLabel}
          </div>
          <div style={{ width: 72, height: 6, background: '#1a0a2e', border: '1px solid #8b5cf6', borderRadius: 2, overflow: 'hidden' }}>
            <div
              style={{
                width: `${hpPercent}%`,
                height: '100%',
                background: hpColor,
                transition: 'width 0.5s, background 0.5s',
                boxShadow: `0 0 4px ${hpColor}`,
              }}
            />
          </div>
          {state === 'NEUTRALIZED' && (
            <div style={{ fontSize: 8, color: '#00ff88', fontFamily: 'monospace', marginTop: 2 }}>☠ NEUTRALIZED</div>
          )}
          {state === 'ESCAPED' && (
            <div style={{ fontSize: 8, color: '#f59e0b', fontFamily: 'monospace', marginTop: 2 }}>⚠ ESCAPED</div>
          )}
        </div>
      </Html>
    </group>
  );
}

function EnemyUnit({ position, state, waveLabel, shieldStatus }: EnemyProps) {
  return (
    <ModelErrorBoundary fallback={<EnemyPrimitive position={position} state={state} waveLabel={waveLabel} shieldStatus={shieldStatus} />}>
      <Suspense fallback={<EnemyPrimitive position={position} state={state} waveLabel={waveLabel} shieldStatus={shieldStatus} />}>
        <GltfEnemy position={position} state={state} />
        {/* Keep the HTML overlay — rendered outside GLB */}
        <EnemyHUD position={position} state={state} waveLabel={waveLabel} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

function EnemyHUD({ position, state, waveLabel }: { position: [number, number, number]; state: EnemyState; waveLabel: string }) {
  const hpPercent = state === 'NEUTRALIZED' ? 0 : state === 'IMPACTED' ? 50 : 100;
  const hpColor = hpPercent > 60 ? '#8b5cf6' : hpPercent > 30 ? '#f59e0b' : '#ef4444';

  return (
    <Html position={[position[0], position[1] + 3.1, position[2]]} center>
      <div style={{ pointerEvents: 'none', textAlign: 'center', minWidth: 80 }}>
        <div style={{ fontSize: 9, color: '#8b5cf6', fontFamily: 'monospace', letterSpacing: 2, marginBottom: 2 }}>
          {waveLabel}
        </div>
        <div style={{ width: 72, height: 6, background: '#1a0a2e', border: '1px solid #8b5cf6', borderRadius: 2, overflow: 'hidden' }}>
          <div
            style={{
              width: `${hpPercent}%`,
              height: '100%',
              background: hpColor,
              transition: 'width 0.5s, background 0.5s',
              boxShadow: `0 0 4px ${hpColor}`,
            }}
          />
        </div>
        {state === 'NEUTRALIZED' && (
          <div style={{ fontSize: 8, color: '#00ff88', fontFamily: 'monospace', marginTop: 2 }}>☠ NEUTRALIZED</div>
        )}
        {state === 'ESCAPED' && (
          <div style={{ fontSize: 8, color: '#f59e0b', fontFamily: 'monospace', marginTop: 2 }}>⚠ ESCAPED</div>
        )}
      </div>
    </Html>
  );
}

interface EnemyTargetsProps {
  waveStates: EnemyState[];
  shieldStatus: 'FULL' | 'PARTIAL' | 'DOWN';
}

export default function EnemyTargets({ waveStates, shieldStatus }: EnemyTargetsProps) {
  const positions: [number, number, number][] = [
    [-2.5, 0, -4],
    [0, 0, -5],
    [2.5, 0, -4],
  ];

  return (
    <group>
      {waveStates.map((state, i) => (
        <EnemyUnit
          key={i}
          position={positions[i]}
          state={state}
          waveLabel={`WAVE ${i + 1}`}
          shieldStatus={i === 0 ? shieldStatus : i === 1 ? (shieldStatus === 'FULL' ? 'PARTIAL' : 'DOWN') : 'DOWN'}
        />
      ))}
    </group>
  );
}
