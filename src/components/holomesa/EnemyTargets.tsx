'use client';
import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

export type EnemyState = 'ACTIVE' | 'IMPACTED' | 'NEUTRALIZED' | 'ESCAPED';

interface EnemyProps {
  position: [number, number, number];
  state: EnemyState;
  waveLabel: string;
  shieldStatus: 'FULL' | 'PARTIAL' | 'DOWN';
}

function Enemy({ position, state, waveLabel, shieldStatus }: EnemyProps) {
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
        const mat = shieldRef.current.material as THREE.MeshStandardMaterial;
        mat.opacity = (shieldStatus === 'FULL' ? 0.3 : 0.15) + Math.sin(t * 2) * 0.05;
      }
    }

    if (state === 'IMPACTED') {
      flickerRef.current += delta * 20;
      if (shieldRef.current) {
        const mat = shieldRef.current.material as THREE.MeshStandardMaterial;
        mat.opacity = Math.abs(Math.sin(flickerRef.current)) * 0.4;
      }
      if (bodyRef.current) {
        const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.5 + Math.sin(t * 15) * 0.3;
      }
    }

    if (state === 'NEUTRALIZED') {
      // Tip over
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x, -Math.PI / 2, delta * 2
      );
      if (bodyRef.current) {
        const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
        mat.color.lerp(new THREE.Color('#333333'), delta * 2);
        mat.emissiveIntensity = 0;
      }
      if (shieldRef.current) {
        const mat = shieldRef.current.material as THREE.MeshStandardMaterial;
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

  const shieldOpacity = shieldStatus === 'FULL' ? 0.3 : shieldStatus === 'PARTIAL' ? 0.15 : 0;
  const hpPercent = state === 'NEUTRALIZED' ? 0 : state === 'IMPACTED' ? 50 : 100;
  const hpColor = hpPercent > 60 ? '#8b5cf6' : hpPercent > 30 ? '#f59e0b' : '#ef4444';

  return (
    <group ref={groupRef} position={localPos}>
      {/* Body — Covenant Elite style */}
      <mesh ref={bodyRef} position={[0, 1.2, 0]} castShadow>
        <capsuleGeometry args={[0.3, 1.4, 4, 8]} />
        <meshStandardMaterial
          color="#1a0a2e"
          roughness={0.3}
          metalness={0.8}
          emissive="#8b5cf6"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Head */}
      <mesh position={[0, 2.3, 0]} castShadow>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshStandardMaterial color="#1a0a2e" roughness={0.2} metalness={0.9} emissive="#8b5cf6" emissiveIntensity={0.5} />
      </mesh>

      {/* Angular shoulder fins */}
      <mesh position={[-0.5, 1.6, 0]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[0.5, 0.15, 0.4]} />
        <meshStandardMaterial color="#2d1a4a" roughness={0.3} metalness={0.9} emissive="#8b5cf6" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0.5, 1.6, 0]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.5, 0.15, 0.4]} />
        <meshStandardMaterial color="#2d1a4a" roughness={0.3} metalness={0.9} emissive="#8b5cf6" emissiveIntensity={0.3} />
      </mesh>

      {/* Energy shield sphere */}
      {shieldStatus !== 'DOWN' && state !== 'NEUTRALIZED' && (
        <mesh ref={shieldRef}>
          <sphereGeometry args={[0.9, 16, 12]} />
          <meshStandardMaterial
            color="#00d4ff"
            transparent
            opacity={shieldOpacity}
            roughness={0.0}
            metalness={0.0}
            side={THREE.DoubleSide}
            emissive="#00d4ff"
            emissiveIntensity={0.3}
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
        <Enemy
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
