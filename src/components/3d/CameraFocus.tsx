import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useAsteroid } from '../../context/AsteroidContext';

export const CameraFocus: React.FC<{ controlsRef: React.RefObject<OrbitControlsImpl | null> }> = ({ controlsRef }) => {
  const { cameraTarget, cameraLookAt } = useAsteroid();
  const { camera } = useThree();
  const isTransitioningRef = useRef(false);
  const targetPosRef = useRef(new THREE.Vector3(0, 22, 32));
  const lookAtPosRef = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    if (cameraTarget && cameraLookAt) {
      targetPosRef.current.set(cameraTarget[0], cameraTarget[1], cameraTarget[2]);
      lookAtPosRef.current.set(cameraLookAt[0], cameraLookAt[1], cameraLookAt[2]);
      isTransitioningRef.current = true;
    }
  }, [cameraTarget, cameraLookAt]);

  useFrame((_, delta) => {
    if (isTransitioningRef.current) {
      const controls = controlsRef.current;
      const step = Math.min(delta * 2.8, 1);

      camera.position.lerp(targetPosRef.current, step);

      if (controls) {
        controls.target.lerp(lookAtPosRef.current, step);
        controls.update();
      } else {
        camera.lookAt(lookAtPosRef.current);
      }

      // Check if close enough to conclude smooth transition
      const distCam = camera.position.distanceTo(targetPosRef.current);
      const distTarget = controls ? controls.target.distanceTo(lookAtPosRef.current) : 0;

      if (distCam < 0.2 && distTarget < 0.1) {
        isTransitioningRef.current = false;
      }
    }
  });

  return null;
};
