'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function TacticalArena() {
  const gridRef = useRef<THREE.GridHelper>(null);

  useFrame(({ clock }) => {
    if (gridRef.current) {
      // Subtle pulse on grid opacity
      const mat = gridRef.current.material as THREE.Material;
      if ('opacity' in mat) {
        (mat as THREE.MeshBasicMaterial).opacity =
          0.25 + Math.sin(clock.getElapsedTime() * 0.8) * 0.08;
      }
    }
  });

  const pillarPositions: [number, number, number][] = [
    [-4, 1.5, -3],
    [4, 1.5, -3],
    [-5, 1.5, 1],
    [5, 1.5, 1],
    [-2.5, 1.5, -6],
    [2.5, 1.5, -6],
  ];

  return (
    <group>
      {/* Fog */}
      <fogExp2 attach="fog" args={['#0a0f1a', 0.035]} />

      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial
          color="#050a12"
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>

      {/* Cyan grid */}
      <gridHelper
        ref={gridRef}
        args={[30, 30, '#00d4ff', '#003344']}
        position={[0, 0.01, 0]}
      />

      {/* Cover pillars */}
      {pillarPositions.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.2, 3, 1.2]} />
            <meshStandardMaterial
              color="#0d1b2a"
              roughness={0.7}
              metalness={0.5}
              emissive="#00d4ff"
              emissiveIntensity={0.08}
            />
          </mesh>
          {/* Edge glow strip */}
          <mesh position={[0, 1.5, 0.61]}>
            <planeGeometry args={[0.08, 3]} />
            <meshBasicMaterial color="#00d4ff" transparent opacity={0.6} />
          </mesh>
          <mesh position={[0, 1.5, -0.61]}>
            <planeGeometry args={[0.08, 3]} />
            <meshBasicMaterial color="#00d4ff" transparent opacity={0.6} />
          </mesh>
        </group>
      ))}

      {/* Lighting */}
      <ambientLight color="#0a1a2a" intensity={1.5} />
      <directionalLight
        position={[5, 12, 5]}
        intensity={1.2}
        color="#b0d8ff"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[0, 4, 0]} color="#00d4ff" intensity={1.5} distance={18} />
      <pointLight position={[-6, 3, -4]} color="#3b82f6" intensity={0.8} distance={12} />
      <pointLight position={[6, 3, -4]} color="#3b82f6" intensity={0.8} distance={12} />
    </group>
  );
}
