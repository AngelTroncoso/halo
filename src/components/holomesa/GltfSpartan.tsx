'use client';
import { useRef, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SpartanAnimState } from './SpartanUnit';

interface GltfSpartanProps {
  animState: SpartanAnimState;
  onFireComplete?: () => void;
}

useGLTF.preload('/models/spartan.glb');

export default function GltfSpartan({ animState, onFireComplete }: GltfSpartanProps) {
  const { scene } = useGLTF('/models/spartan.glb');
  const groupRef = useRef<THREE.Group>(null);
  const fireProgressRef = useRef(0);
  const firedRef = useRef(false);

  // Normalize: center and scale to height ~3
  useEffect(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const scale = 3 / size.y;
    scene.scale.setScalar(scale);
    // Re-compute after scale
    const box2 = new THREE.Box3().setFromObject(scene);
    const min2 = box2.min;
    scene.position.set(-center.x * scale, -min2.y, -center.z * scale);
  }, [scene]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();

    if (animState === 'IDLE') {
      groupRef.current.position.y = Math.sin(t * 1.2) * 0.05;
      groupRef.current.rotation.y = 0;
    }

    if (animState === 'AIMING') {
      groupRef.current.position.y = Math.sin(t * 1.2) * 0.03;
      groupRef.current.rotation.y = Math.sin(t * 0.5) * 0.05;
    }

    if (animState === 'FIRING') {
      fireProgressRef.current = Math.min(fireProgressRef.current + delta * 3, 1);
      const p = fireProgressRef.current;
      groupRef.current.position.z = Math.sin(p * Math.PI) * 0.4;
      groupRef.current.position.y = Math.sin(p * Math.PI * 2) * 0.08;
      if (fireProgressRef.current >= 1 && !firedRef.current) {
        firedRef.current = true;
        onFireComplete?.();
      }
    }

    if (animState === 'ALERT') {
      groupRef.current.position.y = Math.sin(t * 8) * 0.06;
    }

    if (animState !== 'FIRING') {
      fireProgressRef.current = 0;
      firedRef.current = false;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 4]}>
      <primitive object={scene} />
    </group>
  );
}
