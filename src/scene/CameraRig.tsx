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

const TROPHY_WORLD_X: Record<AchievementItem['id'], number> = {
  'hack-it-up': -1.43,
  codekada: -0.48,
  'acm-comp': 0.44,
};

function getPreset(
  view: CameraView,
  selectedAchievementId: AchievementItem['id'] | null,
  viewportWidth: number,
  viewportHeight: number,
): CameraPreset {
  switch (view) {
    case 'projects':
      return {
        position: [-1.78, 2.14, -1.36],
        target: [-1.78, 0.94, -1.75],
        fov: 38,
      };
    case 'achievements':
      if (selectedAchievementId) {
        // Center the clicked trophy in the open left space beside the right-side Polaroid modal.
        const trophyX = TROPHY_WORLD_X[selectedAchievementId];
        const trophyZ = -2.68;
        const camZ = -0.35;
        const fov = 38;
        const dist = camZ - trophyZ;
        const aspect = viewportHeight > 0 ? viewportWidth / viewportHeight : 16 / 9;
        const halfH = dist * Math.tan(THREE.MathUtils.degToRad(fov / 2));
        const halfW = halfH * aspect;

        let targetNdcX = 0;
        if (viewportWidth > 820) {
          const modalWidth =
            viewportWidth <= 1024
              ? Math.min(500, viewportWidth * 0.6)
              : Math.min(560, viewportWidth * 0.5);
          const rightPadding = 28;
          const openLeftWidth = Math.max(0, viewportWidth - modalWidth - rightPadding);
          const leftCenterFrac = (openLeftWidth * 0.5) / viewportWidth;
          targetNdcX = leftCenterFrac * 2 - 1;
        }

        const camX = trophyX - targetNdcX * halfW;
        return {
          position: [camX, 2.74, camZ],
          target: [camX, 2.63, trophyZ],
          fov,
        };
      }
      return {
        position: [-0.95, 2.76, 0.65],
        target: [-0.95, 2.56, -2.72],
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
        position: [1.38, 1.98, -0.86],
        target: [3.51, 1.96, -0.88],
        fov: 35,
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
  const { camera, size } = useThree();
  const currentLookAt = useRef(new THREE.Vector3(0.32, 1.32, -0.35));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    const preset = getPreset(view, selectedAchievementId, size.width, size.height);

    // Subtle responsive parallax in overview; keep book rock-steady while reading
    const px = view === 'home' ? pointer.x * 0.28 : view === 'projects' ? 0 : pointer.x * 0.03;
    const py = view === 'home' ? pointer.y * 0.16 : view === 'projects' ? 0 : pointer.y * 0.02;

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
