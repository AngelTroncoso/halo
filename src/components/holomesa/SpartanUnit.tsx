'use client';
import { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import ModelErrorBoundary from './ModelErrorBoundary';
import GltfSpartan from './GltfSpartan';

export type SpartanAnimState = 'IDLE' | 'AIMING' | 'FIRING' | 'ALERT';

interface SpartanUnitProps {
  animState: SpartanAnimState;
  onFireComplete?: () => void;
  armorColor?: string;
}

function SpartanPrimitive({ animState, onFireComplete, armorColor = '#2d4a1e' }: SpartanUnitProps) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const visorRef = useRef<THREE.Mesh>(null);
  const fireProgressRef = useRef(0);
  const firedRef = useRef(false);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();

    if (animState === 'IDLE') {
      groupRef.current.position.y = Math.sin(t * 1.2) * 0.05;
      groupRef.current.rotation.y = 0;
      if (rightArmRef.current) rightArmRef.current.rotation.x = 0;
      if (bodyRef.current) {
        const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.4 + Math.sin(t * 2) * 0.02;
      }
    }

    if (animState === 'AIMING') {
      groupRef.current.position.y = Math.sin(t * 1.2) * 0.03;
      groupRef.current.rotation.y = Math.sin(t * 0.5) * 0.05;
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x, -1.1, delta * 4
        );
      }
      if (bodyRef.current) {
        const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.08 + Math.sin(t * 4) * 0.03;
      }
    }

    if (animState === 'FIRING') {
      fireProgressRef.current = Math.min(fireProgressRef.current + delta * 3, 1);
      const p = fireProgressRef.current;
      groupRef.current.position.z = 4 - Math.sin(p * Math.PI) * 0.4;
      groupRef.current.position.y = Math.sin(p * Math.PI * 2) * 0.08;
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -1.1 + Math.sin(p * Math.PI) * 0.5;
      }
      if (bodyRef.current) {
        const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.5;
      }
      if (fireProgressRef.current >= 1 && !firedRef.current) {
        firedRef.current = true;
        onFireComplete?.();
      }
    }

    if (animState === 'ALERT') {
      groupRef.current.position.y = Math.sin(t * 8) * 0.06;
      if (bodyRef.current) {
        const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
        const pulse = 0.5 + Math.sin(t * 10) * 0.5;
        mat.emissive.set(pulse > 0.5 ? '#cc2200' : '#440000');
        mat.emissiveIntensity = 0.7 + Math.sin(t * 10) * 0.3;
      }
      if (visorRef.current) {
        const mat = visorRef.current.material as THREE.MeshPhysicalMaterial;
        mat.emissive.set('#ff4400');
        mat.emissiveIntensity = 1.5;
      }
    } else {
      if (visorRef.current) {
        const mat = visorRef.current.material as THREE.MeshPhysicalMaterial;
        mat.emissive.set('#ff7700');
        mat.emissiveIntensity = 1.2;
      }
    }

    if (animState !== 'FIRING') {
      fireProgressRef.current = 0;
      firedRef.current = false;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 4]}>
      <group scale={[2.2, 2.2, 2.2]}>
      {/* Legs */}
      <mesh position={[-0.25, 0.6, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.8, 4, 8]} />
        <meshStandardMaterial color={armorColor} roughness={0.45} metalness={0.85} emissive="#1a3a10" emissiveIntensity={0.075} />
      </mesh>
      <mesh position={[0.25, 0.6, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.8, 4, 8]} />
        <meshStandardMaterial color={armorColor} roughness={0.45} metalness={0.85} emissive="#1a3a10" emissiveIntensity={0.075} />
      </mesh>

      {/* Torso */}
      <mesh ref={bodyRef} position={[0, 1.7, 0]} castShadow>
        <boxGeometry args={[0.9, 1.0, 0.55]} />
        <meshStandardMaterial color={armorColor} roughness={0.45} metalness={0.85} emissive="#1a3a10" emissiveIntensity={0.4} />
      </mesh>

      {/* Chest plate detail */}
      <mesh position={[0, 1.75, 0.28]}>
        <boxGeometry args={[0.65, 0.6, 0.05]} />
        <meshStandardMaterial color={armorColor} roughness={0.3} metalness={0.95} emissive="#00ff88" emissiveIntensity={0.18} />
      </mesh>

      {/* Shoulder pads */}
      <mesh position={[-0.65, 2.0, 0]} castShadow>
        <boxGeometry args={[0.35, 0.25, 0.6]} />
        <meshStandardMaterial color={armorColor} roughness={0.3} metalness={0.95} emissive="#00ff88" emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[0.65, 2.0, 0]} castShadow>
        <boxGeometry args={[0.35, 0.25, 0.6]} />
        <meshStandardMaterial color={armorColor} roughness={0.3} metalness={0.95} emissive="#00ff88" emissiveIntensity={0.18} />
      </mesh>

      {/* Left arm */}
      <mesh position={[-0.65, 1.55, 0]} castShadow>
        <capsuleGeometry args={[0.14, 0.7, 4, 8]} />
        <meshStandardMaterial color={armorColor} roughness={0.45} metalness={0.85} emissive="#1a3a10" emissiveIntensity={0.075} />
      </mesh>

      {/* Right arm (raising for aim) */}
      <mesh ref={rightArmRef} position={[0.65, 1.55, 0]} castShadow>
        <capsuleGeometry args={[0.14, 0.7, 4, 8]} />
        <meshStandardMaterial color={armorColor} roughness={0.45} metalness={0.85} emissive="#1a3a10" emissiveIntensity={0.075} />
      </mesh>

      {/* Helmet */}
      <mesh position={[0, 2.55, 0]} castShadow>
        <sphereGeometry args={[0.38, 12, 10]} />
        <meshStandardMaterial color={armorColor} roughness={0.35} metalness={0.9} emissive="#102208" emissiveIntensity={0.075} />
      </mesh>

      {/* Visor — amber/gold MeshPhysicalMaterial */}
      <mesh ref={visorRef} position={[0, 2.55, 0.32]}>
        <boxGeometry args={[0.52, 0.18, 0.05]} />
        <meshPhysicalMaterial
          color="#ff9500"
          roughness={0.0}
          metalness={0.0}
          transmission={0.3}
          thickness={0.5}
          emissive="#ff7700"
          emissiveIntensity={2.5}
          transparent
          opacity={0.92}
        />
      </mesh>
      </group>
    </group>
  );
}

export default function SpartanUnit({ animState, onFireComplete, armorColor = '#2d4a1e' }: SpartanUnitProps) {
  return (
    <ModelErrorBoundary fallback={<SpartanPrimitive animState={animState} onFireComplete={onFireComplete} armorColor={armorColor} />}>
      <Suspense fallback={<SpartanPrimitive animState={animState} onFireComplete={onFireComplete} armorColor={armorColor} />}>
        <GltfSpartan animState={animState} onFireComplete={onFireComplete} />
      </Suspense>
    </ModelErrorBoundary>
  );
}
