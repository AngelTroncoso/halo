'use client';
import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ProjectileProps {
  active: boolean;
  onComplete: () => void;
}

export default function Projectile({ active, onComplete }: ProjectileProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);
  const [visible, setVisible] = useState(false);

  const start = new THREE.Vector3(0, 1.8, 3.6);
  const end = new THREE.Vector3(0, 1.2, -4.5);

  useEffect(() => {
    if (active) {
      progressRef.current = 0;
      setVisible(true);
    }
  }, [active]);

  useFrame((_state, delta) => {
    if (!visible || !meshRef.current) return;
    progressRef.current += delta * 2.5;
    if (progressRef.current >= 1) {
      setVisible(false);
      progressRef.current = 0;
      onComplete();
      return;
    }
    const pos = start.clone().lerp(end, progressRef.current);
    meshRef.current.position.copy(pos);
  });

  if (!visible) return null;

  return (
    <mesh ref={meshRef} position={start.toArray()}>
      <sphereGeometry args={[0.08, 8, 6]} />
      <meshBasicMaterial color="#00d4ff" />
      <pointLight color="#00d4ff" intensity={2} distance={3} />
    </mesh>
  );
}
