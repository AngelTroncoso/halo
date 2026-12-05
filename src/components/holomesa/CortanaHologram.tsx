'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CortanaHologramProps {
  isActive: boolean;
  isSpeaking: boolean;
  visible: boolean;
}

const BASE_COLOR = new THREE.Color('#001a2a');
const EMISSIVE_COLOR = new THREE.Color('#00d4ff');

const MAT: Omit<THREE.MeshPhysicalMaterialParameters, 'emissiveIntensity'> = {
  color: BASE_COLOR,
  emissive: EMISSIVE_COLOR,
  transparent: true,
  roughness: 0.0,
  metalness: 0.1,
  wireframe: false,
};

export default function CortanaHologram({ isActive, isSpeaking }: CortanaHologramProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoGroupRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);

  // All body material refs collected in an array
  const m0 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m1 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m2 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m3 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m4 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m5 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m6 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m7 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m8 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m9 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m10 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m11 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m12 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m13 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m14 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m15 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m16 = useRef<THREE.MeshPhysicalMaterial>(null);
  const m17 = useRef<THREE.MeshPhysicalMaterial>(null);

  const allMats = [m0, m1, m2, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12, m13, m14, m15, m16, m17];

  useFrame((_, delta) => {
    const t = performance.now() / 1000;

    // Hover — entire group y
    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 0.6 * Math.PI * 2) * 0.15;
    }

    // Breathing — torso group scale y
    if (torsoGroupRef.current) {
      torsoGroupRef.current.scale.y = 1 + Math.sin(t * 1.2 * Math.PI * 2) * 0.02;
    }

    // Right arm gesture
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = -0.6 + Math.sin(t * 0.8 * Math.PI * 2) * 0.15;
    }

    // Rings rotation
    if (ring1Ref.current) ring1Ref.current.rotation.z += 0.3 * delta;
    if (ring2Ref.current) ring2Ref.current.rotation.y += -0.2 * delta;
    if (ring3Ref.current) ring3Ref.current.rotation.x += 0.15 * delta;

    // Emissive intensity
    let intensity = 0.9;
    if (isActive) intensity = 1.4 + Math.sin(t * 2 * Math.PI * 2) * 0.1;
    if (isSpeaking) {
      intensity = 0.6 + (Math.sin(t * 4 * Math.PI * 2) * 0.5 + 0.5) * 1.2;
    }
    for (const matRef of allMats) {
      if (matRef.current) matRef.current.emissiveIntensity = intensity;
    }
  });

  return (
    <group position={[2.5, 0, -1]}>
      {/* Point light */}
      <pointLight color="#00d4ff" intensity={2.0} distance={6} position={[0, 0, 0]} />

      {/* Light column */}
      <mesh position={[0, 4, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 8, 8]} />
        <meshPhysicalMaterial {...MAT} emissiveIntensity={0.9} opacity={0.3} />
      </mesh>

      {/* Orbit ring 1 */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 2, 0, 0]} position={[0, 2.5, 0]}>
        <torusGeometry args={[1.8, 0.015, 8, 64]} />
        <meshPhysicalMaterial {...MAT} emissiveIntensity={0.9} opacity={0.4} />
      </mesh>
      {/* Orbit ring 2 */}
      <mesh ref={ring2Ref} rotation={[Math.PI / 4, Math.PI / 4, 0]} position={[0, 2.5, 0]}>
        <torusGeometry args={[2.0, 0.012, 8, 64]} />
        <meshPhysicalMaterial {...MAT} emissiveIntensity={0.9} opacity={0.3} />
      </mesh>
      {/* Orbit ring 3 */}
      <mesh ref={ring3Ref} rotation={[0, 0, Math.PI / 3]} position={[0, 2.5, 0]}>
        <torusGeometry args={[1.6, 0.01, 8, 64]} />
        <meshPhysicalMaterial {...MAT} emissiveIntensity={0.9} opacity={0.25} />
      </mesh>

      {/* Animated root group for hover */}
      <group ref={rootRef}>
        {/* Base / feet */}
        <mesh position={[-0.12, 0.075, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.15, 8]} />
          <meshPhysicalMaterial ref={m0} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
        </mesh>
        <mesh position={[0.12, 0.075, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.15, 8]} />
          <meshPhysicalMaterial ref={m1} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
        </mesh>

        {/* Legs */}
        <mesh position={[-0.14, 0.75, 0]}>
          <capsuleGeometry args={[0.09, 0.9, 4, 8]} />
          <meshPhysicalMaterial ref={m2} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
        </mesh>
        <mesh position={[0.14, 0.75, 0]}>
          <capsuleGeometry args={[0.09, 0.9, 4, 8]} />
          <meshPhysicalMaterial ref={m3} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
        </mesh>

        {/* Hips */}
        <mesh position={[0, 1.6, 0]}>
          <sphereGeometry args={[0.22, 10, 8]} />
          <meshPhysicalMaterial ref={m4} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
        </mesh>

        {/* Torso group for breathing */}
        <group ref={torsoGroupRef}>
          {/* Torso */}
          <mesh position={[0, 2.5, 0]}>
            <capsuleGeometry args={[0.16, 0.9, 4, 8]} />
            <meshPhysicalMaterial ref={m5} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
          </mesh>
          {/* Belt ring */}
          <mesh position={[0, 2.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.19, 0.025, 6, 32]} />
            <meshPhysicalMaterial ref={m6} {...MAT} emissiveIntensity={0.9} opacity={0.6} />
          </mesh>
        </group>

        {/* Shoulders */}
        <mesh position={[-0.32, 3.4, 0]}>
          <sphereGeometry args={[0.1, 8, 6]} />
          <meshPhysicalMaterial ref={m7} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
        </mesh>
        <mesh position={[0.32, 3.4, 0]}>
          <sphereGeometry args={[0.1, 8, 6]} />
          <meshPhysicalMaterial ref={m8} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
        </mesh>

        {/* Left arm */}
        <mesh position={[-0.42, 2.8, 0]} rotation={[0, 0, 0.18]}>
          <capsuleGeometry args={[0.07, 0.75, 4, 8]} />
          <meshPhysicalMaterial ref={m9} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
        </mesh>

        {/* Right arm — gesturing */}
        <group ref={rightArmRef} position={[0.42, 3.1, 0]}>
          <mesh rotation={[0, 0, -0.18]}>
            <capsuleGeometry args={[0.07, 0.75, 4, 8]} />
            <meshPhysicalMaterial ref={m10} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
          </mesh>
        </group>

        {/* Neck */}
        <mesh position={[0, 3.8, 0]}>
          <cylinderGeometry args={[0.06, 0.07, 0.25, 8]} />
          <meshPhysicalMaterial ref={m11} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 4.2, 0]}>
          <sphereGeometry args={[0.18, 10, 8]} />
          <meshPhysicalMaterial ref={m12} {...MAT} emissiveIntensity={0.9} opacity={0.55} />
        </mesh>

        {/* Hair / crown */}
        <mesh position={[-0.07, 4.47, 0]} rotation={[0, 0, 0.3]}>
          <cylinderGeometry args={[0.015, 0.015, 0.2, 5]} />
          <meshPhysicalMaterial ref={m13} {...MAT} emissiveIntensity={0.9} opacity={0.5} />
        </mesh>
        <mesh position={[0, 4.5, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.22, 5]} />
          <meshPhysicalMaterial ref={m14} {...MAT} emissiveIntensity={0.9} opacity={0.5} />
        </mesh>
        <mesh position={[0.07, 4.47, 0]} rotation={[0, 0, -0.3]}>
          <cylinderGeometry args={[0.015, 0.015, 0.2, 5]} />
          <meshPhysicalMaterial ref={m15} {...MAT} emissiveIntensity={0.9} opacity={0.5} />
        </mesh>
      </group>
    </group>
  );
}
