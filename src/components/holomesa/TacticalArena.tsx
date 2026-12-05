'use client';
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function TacticalArena() {
  const gridRef = useRef<THREE.GridHelper>(null);

  // Particle geometry — 600 random points in a sphere of radius 20
  const particlePositions = useMemo(() => {
    const count = 600;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 10 + Math.random() * 10;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    return positions;
  }, []);

  useFrame(({ clock }) => {
    if (gridRef.current) {
      const mat = gridRef.current.material as THREE.Material;
      if ('opacity' in mat) {
        (mat as THREE.MeshBasicMaterial).opacity = 1.0;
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
      {/* Minimal fog — almost no fog so units are clearly visible */}
      <fogExp2 attach="fog" args={['#0a0f1a', 0.008]} />

      {/* Ground plane — dark PBR base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial
          color="#040810"
          roughness={0.1}
          metalness={0.6}
          emissive="#001122"
          emissiveIntensity={0.15}
        />
      </mesh>

      {/* Cyan grid on top — much brighter */}
      <gridHelper
        ref={gridRef}
        args={[30, 30, '#00ffff', '#005566']}
        position={[0, 0.005, 0]}
      />

      {/* Floor border ring — primary */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[11, 0.08, 8, 64]} />
        <meshStandardMaterial
          color="#00d4ff"
          emissive="#00d4ff"
          emissiveIntensity={3.0}
          roughness={0.0}
          metalness={0.5}
        />
      </mesh>

      {/* Floor border ring — secondary outer glow */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[12.5, 0.06, 8, 64]} />
        <meshStandardMaterial
          color="#00d4ff"
          emissive="#00d4ff"
          emissiveIntensity={1.5}
          roughness={0.0}
          metalness={0.5}
        />
      </mesh>

      {/* Point light inside the ring for bloom-like glow */}
      <pointLight position={[0, 0.1, 0]} color="#00d4ff" intensity={1.2} distance={14} />

      {/* Cover pillars */}
      {pillarPositions.map((pos, i) => (
        <group key={i} position={pos}>
          {/* Pillar body — carbon-fiber dark */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.2, 3, 1.2]} />
            <meshStandardMaterial
              color="#080c10"
              roughness={0.15}
              metalness={0.95}
              emissive="#00d4ff"
              emissiveIntensity={0.04}
            />
          </mesh>
          {/* Vertical cyan accent strip — front */}
          <mesh position={[0, 0, 0.61]}>
            <boxGeometry args={[0.06, 3, 0.02]} />
            <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={0.8} roughness={0.0} metalness={0.5} />
          </mesh>
          {/* Vertical cyan accent strip — back */}
          <mesh position={[0, 0, -0.61]}>
            <boxGeometry args={[0.06, 3, 0.02]} />
            <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={0.8} roughness={0.0} metalness={0.5} />
          </mesh>
          {/* Point light at pillar base */}
          <pointLight position={[0, -1.4, 0]} color="#00d4ff" intensity={0.4} distance={3} />
        </group>
      ))}

      {/* Background panels (data wall effect) — taller with higher emissive */}
      <mesh position={[-8, 3, -12]}>
        <boxGeometry args={[5, 9, 0.1]} />
        <meshStandardMaterial color="#030608" roughness={0.1} metalness={0.9} emissive="#001833" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[8, 3, -12]}>
        <boxGeometry args={[5, 9, 0.1]} />
        <meshStandardMaterial color="#030608" roughness={0.1} metalness={0.9} emissive="#001833" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 4.5, -13]}>
        <boxGeometry args={[4, 6, 0.1]} />
        <meshStandardMaterial color="#030608" roughness={0.1} metalness={0.9} emissive="#001833" emissiveIntensity={0.6} />
      </mesh>

      {/* Particle field */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial color="#00aaff" size={0.07} transparent opacity={0.5} sizeAttenuation />
      </points>

      {/* === VISIBILITY LIGHTING SETUP === */}
      {/* Ambient — much brighter so units are visible */}
      <ambientLight color="#1a3a5a" intensity={2.5} />
      {/* Main directional — strong white light */}
      <directionalLight
        position={[2, 10, 6]}
        intensity={3.5}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.001}
      />
      {/* Rim LEFT — cyan */}
      <pointLight position={[-6, 5, 3]} color="#00d4ff" intensity={4.0} distance={22} />
      {/* Rim RIGHT — blue */}
      <pointLight position={[6, 5, 3]} color="#4488ff" intensity={3.0} distance={20} />
      {/* Fill front — illuminates Spartan directly */}
      <pointLight position={[0, 2, 7]} color="#00aaff" intensity={2.5} distance={15} />
    </group>
  );
}
