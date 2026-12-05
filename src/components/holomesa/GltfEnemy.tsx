'use client';
import { useRef, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { EnemyState } from './EnemyTargets';

interface GltfEnemyProps {
  position: [number, number, number];
  state: EnemyState;
}

useGLTF.preload('/models/enemy.glb');

export default function GltfEnemy({ position, state }: GltfEnemyProps) {
  const { scene: rawScene } = useGLTF('/models/enemy.glb');
  const scene = rawScene.clone(true);
  const groupRef = useRef<THREE.Group>(null);

  // Normalize: center and scale to height ~2.5
  useEffect(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const scale = 2.5 / size.y;
    scene.scale.setScalar(scale);
    const box2 = new THREE.Box3().setFromObject(scene);
    const min2 = box2.min;
    scene.position.set(-center.x * scale, -min2.y, -center.z * scale);
  }, [scene]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();

    if (state === 'ACTIVE') {
      groupRef.current.rotation.y += delta * 0.4;
      groupRef.current.position.y = position[1] + Math.sin(t * 1.5) * 0.08;
    }

    if (state === 'NEUTRALIZED') {
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x, -Math.PI / 2, delta * 2
      );
    }

    if (state === 'ESCAPED') {
      groupRef.current.position.z = THREE.MathUtils.lerp(
        groupRef.current.position.z, position[2] - 12, delta * 1.5
      );
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <primitive object={scene} />
    </group>
  );
}
