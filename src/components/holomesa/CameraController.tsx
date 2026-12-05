'use client';
import { useRef, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';

export type CameraMode = 'ORBIT' | 'TACTICAL';

interface CameraControllerProps {
  mode: CameraMode;
}

export default function CameraController({ mode }: CameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (mode === 'TACTICAL') {
      camera.position.set(0, 20, 0.1);
      camera.lookAt(0, 0, 0);
    } else {
      camera.position.set(0, 8, 14);
      camera.lookAt(0, 1, 0);
    }
    controlsRef.current?.update();
  }, [mode, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      minDistance={6}
      maxDistance={25}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={Math.PI / 2.2}
      enableRotate={mode !== 'TACTICAL'}
      enableZoom={mode !== 'TACTICAL'}
      target={new THREE.Vector3(0, 1, 0)}
    />
  );
}
