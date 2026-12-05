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

    if (state === 'IMPACTED') {
      // Shield flicker: rapid Y oscillation and emit amber on the loaded meshes
      groupRef.current.position.y = position[1] + Math.sin(t * 20) * 0.06;
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material;
          if (mat && !Array.isArray(mat)) {
            const std = mat as THREE.MeshStandardMaterial;
            if (std.emissive) {
              std.emissive.set('#ff4400');
              std.emissiveIntensity = 0.4 + Math.sin(t * 15) * 0.3;
            }
          }
        }
      });
    }

    if (state === 'NEUTRALIZED') {
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x, -Math.PI / 2, delta * 2
      );
      // Desaturate meshes to grey
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material;
          if (mat && !Array.isArray(mat)) {
            const std = mat as THREE.MeshStandardMaterial;
            if (std.color) std.color.lerp(new THREE.Color('#2a2a2a'), delta * 2);
            if (std.emissive) std.emissiveIntensity = Math.max(0, (std.emissiveIntensity ?? 0) - delta * 2);
          }
        }
      });
    }

    if (state === 'ESCAPED') {
      groupRef.current.position.z = THREE.MathUtils.lerp(
        groupRef.current.position.z, position[2] - 12, delta * 1.5
      );
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material;
          if (mat && !Array.isArray(mat)) {
            const std = mat as THREE.MeshStandardMaterial;
            if (std.emissive) {
              std.emissive.set('#f59e0b');
              std.emissiveIntensity = 0.5 + Math.sin(t * 8) * 0.3;
            }
          }
        }
      });
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <primitive object={scene} />
    </group>
  );
}
