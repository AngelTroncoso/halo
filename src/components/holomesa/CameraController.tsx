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
      camera.position.set(0, 18, 3);
      camera.lookAt(0, 0, -1);
    } else {
      // ORBIT: close enough to see Spartan large
      camera.position.set(0, 4, 9);
      camera.lookAt(0, 2, 0);
    }
    controlsRef.current?.update();
  }, [mode, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      minDistance={mode === 'TACTICAL' ? 8 : 4}
      maxDistance={mode === 'TACTICAL' ? 22 : 18}
      minPolarAngle={Math.PI / 8}
      maxPolarAngle={Math.PI / 2.1}
      enableRotate={mode !== 'TACTICAL'}
      enableZoom={true}
      target={new THREE.Vector3(0, 2, 0)}
    />
  );
}
