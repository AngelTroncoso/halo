'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type SpartanAnimState = 'IDLE' | 'AIMING' | 'FIRING' | 'ALERT';

interface SpartanUnitProps {
  animState: SpartanAnimState;
  onFireComplete?: () => void;
}

export default function SpartanUnit({ animState, onFireComplete }: SpartanUnitProps) {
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
        mat.emissiveIntensity = 0.25 + Math.sin(t * 2) * 0.05;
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
        mat.emissiveIntensity = 0.4 + Math.sin(t * 4) * 0.1;
      }
    }

    if (animState === 'FIRING') {
      fireProgressRef.current = Math.min(fireProgressRef.current + delta * 3, 1);
      const p = fireProgressRef.current;
      // Lunge forward then recoil
      groupRef.current.position.z = 4 - Math.sin(p * Math.PI) * 0.4;
      groupRef.current.position.y = Math.sin(p * Math.PI * 2) * 0.08;
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -1.1 + Math.sin(p * Math.PI) * 0.5;
      }
      if (bodyRef.current) {
        const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.8;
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
        mat.emissive.set(0.5 + Math.sin(t * 10) * 0.5 > 0.5 ? '#ff2200' : '#440000');
        mat.emissiveIntensity = 0.6 + Math.sin(t * 10) * 0.4;
      }
      if (visorRef.current) {
        const mat = visorRef.current.material as THREE.MeshStandardMaterial;
        mat.emissive.set('#ff4400');
        mat.emissiveIntensity = 1.0;
      }
    } else {
      if (visorRef.current) {
        const mat = visorRef.current.material as THREE.MeshStandardMaterial;
        mat.emissive.set('#00d4ff');
        mat.emissiveIntensity = 0.9;
      }
    }

    // Reset fire progress when not firing
    if (animState !== 'FIRING') {
      fireProgressRef.current = 0;
      firedRef.current = false;
    }
  });

  const bodyColor = '#1a3a2a';
  const armorColor = '#0d2a1a';
  const accentEmissive = '#00ff88';

  return (
    <group ref={groupRef} position={[0, 0, 4]}>
      {/* Legs */}
      <mesh position={[-0.25, 0.6, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.8, 4, 8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.4} metalness={0.7} emissive={accentEmissive} emissiveIntensity={0.1} />
      </mesh>
      <mesh position={[0.25, 0.6, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.8, 4, 8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.4} metalness={0.7} emissive={accentEmissive} emissiveIntensity={0.1} />
      </mesh>

      {/* Torso */}
      <mesh ref={bodyRef} position={[0, 1.7, 0]} castShadow>
        <boxGeometry args={[0.9, 1.0, 0.55]} />
        <meshStandardMaterial color={armorColor} roughness={0.3} metalness={0.8} emissive={accentEmissive} emissiveIntensity={0.25} />
      </mesh>

      {/* Chest plate detail */}
      <mesh position={[0, 1.75, 0.28]}>
        <boxGeometry args={[0.65, 0.6, 0.05]} />
        <meshStandardMaterial color="#0a2a1a" roughness={0.2} metalness={0.9} emissive="#00ff88" emissiveIntensity={0.15} />
      </mesh>

      {/* Shoulder pads */}
      <mesh position={[-0.65, 2.0, 0]} castShadow>
        <boxGeometry args={[0.35, 0.25, 0.6]} />
        <meshStandardMaterial color={armorColor} roughness={0.3} metalness={0.8} emissive={accentEmissive} emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0.65, 2.0, 0]} castShadow>
        <boxGeometry args={[0.35, 0.25, 0.6]} />
        <meshStandardMaterial color={armorColor} roughness={0.3} metalness={0.8} emissive={accentEmissive} emissiveIntensity={0.2} />
      </mesh>

      {/* Left arm */}
      <mesh position={[-0.65, 1.55, 0]} castShadow>
        <capsuleGeometry args={[0.14, 0.7, 4, 8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.4} metalness={0.7} emissive={accentEmissive} emissiveIntensity={0.1} />
      </mesh>

      {/* Right arm (raising for aim) */}
      <mesh ref={rightArmRef} position={[0.65, 1.55, 0]} castShadow>
        <capsuleGeometry args={[0.14, 0.7, 4, 8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.4} metalness={0.7} emissive={accentEmissive} emissiveIntensity={0.1} />
      </mesh>

      {/* Helmet */}
      <mesh position={[0, 2.55, 0]} castShadow>
        <sphereGeometry args={[0.38, 12, 10]} />
        <meshStandardMaterial color={armorColor} roughness={0.2} metalness={0.9} emissive={accentEmissive} emissiveIntensity={0.15} />
      </mesh>

      {/* Visor */}
      <mesh ref={visorRef} position={[0, 2.55, 0.32]}>
        <boxGeometry args={[0.52, 0.18, 0.05]} />
        <meshStandardMaterial color="#00d4ff" roughness={0.0} metalness={1.0} emissive="#00d4ff" emissiveIntensity={0.9} transparent opacity={0.85} />
      </mesh>
    </group>
  );
}
