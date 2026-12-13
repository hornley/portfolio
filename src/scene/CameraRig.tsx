import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';
import type { AchievementItem, CameraView } from '../types/portfolio';

interface CameraRigProps {
  view: CameraView;
  selectedAchievementId: AchievementItem['id'] | null;
}

interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

function getPreset(
  view: CameraView,
  selectedAchievementId: AchievementItem['id'] | null,
): CameraPreset {
  switch (view) {
    case 'projects':
      return {
        position: [-1.92, 1.98, -1.34],
        target: [-1.92, 0.92, -1.84],
        fov: 40,
      };
    case 'achievements':
      if (selectedAchievementId) {
        return {
          position: [0.22, 2.75, -0.28],
          target: [0.34, 2.58, -2.72],
          fov: 40,
        };
      }
      return {
        position: [-0.48, 2.74, -0.34],
        target: [-0.48, 2.58, -2.72],
        fov: 42,
      };
    case 'about':
      return {
        position: [0.82, 2.2, -1.32],
        target: [3.51, 2.16, -1.35],
        fov: 42,
      };
    case 'contact':
      return {
        position: [1.05, 2.1, -1.04],
        target: [3.51, 2.06, -1.04],
        fov: 40,
      };
    case 'home':
    default:
      return {
        position: [-4.45, 4.18, 4.82],
        target: [0.32, 1.32, -0.35],
        fov: 42,
      };
  }
}

export function CameraRig({ view, selectedAchievementId }: CameraRigProps) {
  const { camera } = useThree();
  const currentLookAt = useRef(new THREE.Vector3(0.32, 1.32, -0.35));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    const preset = getPreset(view, selectedAchievementId);

    // Subtle responsive parallax for depth without making UI targets wobble
    const px = view === 'home' ? pointer.x * 0.28 : pointer.x * 0.04;
    const py = view === 'home' ? pointer.y * 0.16 : pointer.y * 0.03;

    desiredPos.current.set(
      preset.position[0] + px,
      preset.position[1] + py,
      preset.position[2],
    );
    desiredTarget.current.set(
      preset.target[0],
      preset.target[1],
      preset.target[2],
    );

    const smoothTime = view === 'home' ? 0.34 : 0.28;
    easing.damp3(camera.position, desiredPos.current, smoothTime, dt);
    easing.damp3(currentLookAt.current, desiredTarget.current, smoothTime, dt);

    if (camera instanceof THREE.PerspectiveCamera) {
      easing.damp(camera, 'fov', preset.fov, 0.3, dt);
      camera.updateProjectionMatrix();
    }

    camera.lookAt(currentLookAt.current);
  });

  return null;
}
