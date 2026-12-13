import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';
import { InkEdges } from './InkEdges';
import { RoomTag } from './RoomTag';
import { createJournalPageTexture } from './textures';
import type { CameraView } from '../types/portfolio';

interface ProjectJournal3DProps {
  view: CameraView;
  pageTurnToken: number;
  pageTurnDirection: 'next' | 'prev';
  onOpenProjects: () => void;
}

export function ProjectJournal3D({
  view,
  pageTurnToken,
  pageTurnDirection,
  onOpenProjects,
}: ProjectJournal3DProps) {
  const [hovered, setHovered] = useState(false);
  const rootRef = useRef<THREE.Group>(null);
  const coverPivotRef = useRef<THREE.Group>(null);
  const flipPivotRef = useRef<THREE.Group>(null);
  const flipProgressRef = useRef(1);
  const flipDirRef = useRef<'next' | 'prev'>('next');

  const isProjects = view === 'projects';
  const isHome = view === 'home';

  const { leftPageTex, rightPageTex } = useMemo(
    () => ({
      leftPageTex: createJournalPageTexture('left'),
      rightPageTex: createJournalPageTexture('right'),
    }),
    [],
  );

  useEffect(() => {
    if (pageTurnToken > 0) {
      flipProgressRef.current = 0;
      flipDirRef.current = pageTurnDirection;
    }
  }, [pageTurnToken, pageTurnDirection]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (rootRef.current) {
      // Slightly lift on hover in home view; center cleanly when open in projects view
      const targetY = isProjects ? 0.922 : hovered && isHome ? 0.945 : 0.916;
      const targetRotY = isProjects ? 0 : 0.22;
      const targetScale = isProjects ? 1.24 : hovered && isHome ? 1.05 : 1.0;

      easing.damp(rootRef.current.position, 'y', targetY, 0.18, dt);
      easing.damp(rootRef.current.rotation, 'y', targetRotY, 0.22, dt);
      easing.damp3(
        rootRef.current.scale,
        [targetScale, targetScale, targetScale],
        0.2,
        dt,
      );
    }

    // Animate leather front cover opening cleanly to a flat two-page spread
    if (coverPivotRef.current) {
      const targetCoverAngle = isProjects ? Math.PI - 0.04 : 0.06;
      easing.damp(coverPivotRef.current.rotation, 'z', targetCoverAngle, 0.22, dt);
    }

    // Animate 3D flipping paper sheet across the spine on page change
    if (flipPivotRef.current) {
      if (flipProgressRef.current < 1) {
        flipProgressRef.current = Math.min(1, flipProgressRef.current + dt * 2.15);
        const t = flipProgressRef.current;
        // Smooth cubic ease-in-out
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const angle =
          flipDirRef.current === 'next'
            ? eased * Math.PI
            : (1 - eased) * Math.PI;
        flipPivotRef.current.visible = true;
        flipPivotRef.current.rotation.z = angle;
        flipPivotRef.current.position.y = 0.038 + Math.sin(eased * Math.PI) * 0.04;
      } else {
        flipPivotRef.current.visible = false;
      }
    }
  });

  const pageW = 0.44;
  const pageD = 0.58;

  return (
    <group
      ref={rootRef}
      position={[-1.92, 0.916, -1.84]}
      rotation={[0, 0.22, 0]}
      onPointerOver={(e) => {
        if (!isHome) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        if (!isHome) return;
        e.stopPropagation();
        onOpenProjects();
      }}
    >
      {/* Back leather cover (right side when open) */}
      <mesh position={[pageW / 2 + 0.01, 0.008, 0]} castShadow receiveShadow>
        <boxGeometry args={[pageW + 0.04, 0.018, pageD + 0.04]} />
        <meshStandardMaterial
          color={hovered && isHome ? '#9f5732' : '#7b4125'}
          emissive={hovered && isHome ? '#ff9b42' : '#000000'}
          emissiveIntensity={hovered && isHome ? 0.35 : 0}
          roughness={0.78}
        />
        <InkEdges />
      </mesh>

      {/* Center leather spine */}
      <mesh position={[0, 0.022, 0]} castShadow>
        <boxGeometry args={[0.046, 0.046, pageD + 0.042]} />
        <meshStandardMaterial color="#67341c" roughness={0.78} />
        <InkEdges />
      </mesh>

      {/* Right page block resting on back cover */}
      <mesh position={[pageW / 2 + 0.006, 0.028, 0]} castShadow receiveShadow>
        <boxGeometry args={[pageW, 0.028, pageD]} />
        <meshStandardMaterial color="#f5ebd4" roughness={0.92} />
        <InkEdges color="#7b5d3f" />
      </mesh>

      {/* Right open page top illustration */}
      <mesh position={[pageW / 2 + 0.006, 0.043, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[pageW - 0.012, pageD - 0.012]} />
        <meshStandardMaterial map={rightPageTex} roughness={0.92} />
      </mesh>

      {/* Red satin ribbon bookmark trailing from bottom spine */}
      <mesh position={[0.02, 0.02, pageD / 2 + 0.06]} rotation={[0.1, 0.16, 0]}>
        <boxGeometry args={[0.035, 0.004, 0.15]} />
        <meshStandardMaterial color="#c43b31" roughness={0.75} />
        <InkEdges color="#591812" />
      </mesh>

      {/* Hinged front leather cover + left page block (pivots from x = 0 spine) */}
      <group ref={coverPivotRef} position={[0, 0.036, 0]}>
        {/* Front leather cover */}
        <mesh position={[pageW / 2 + 0.01, 0.016, 0]} castShadow receiveShadow>
          <boxGeometry args={[pageW + 0.04, 0.018, pageD + 0.04]} />
          <meshStandardMaterial
            color={hovered && isHome ? '#a85d36' : '#854628'}
            emissive={hovered && isHome ? '#ff9b42' : '#000000'}
            emissiveIntensity={hovered && isHome ? 0.35 : 0}
            roughness={0.74}
          />
          <InkEdges />
        </mesh>

        {/* Gold embossed emblem on exterior of front cover */}
        <mesh position={[pageW / 2 + 0.01, 0.027, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.06, 0.085, 24]} />
          <meshStandardMaterial color="#e5b95c" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[pageW / 2 + 0.01, 0.0265, -0.14]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.24, 0.035]} />
          <meshStandardMaterial color="#e5b95c" metalness={0.5} roughness={0.35} />
        </mesh>

        {/* Left page block attached inside front cover */}
        <mesh position={[pageW / 2 + 0.006, 0.0, 0]}>
          <boxGeometry args={[pageW, 0.016, pageD]} />
          <meshStandardMaterial color="#f6ecd6" roughness={0.92} />
        </mesh>

        {/* Left open page texture (visible facing up when cover opens to PI) */}
        <mesh position={[pageW / 2 + 0.006, -0.009, 0]} rotation={[Math.PI / 2, 0, Math.PI]}>
          <planeGeometry args={[pageW - 0.012, pageD - 0.012]} />
          <meshStandardMaterial map={leftPageTex} roughness={0.92} />
        </mesh>
      </group>

      {/* Real 3D animated flipping sheet */}
      <group ref={flipPivotRef} position={[0, 0.044, 0]} visible={false}>
        <mesh position={[pageW / 2, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
          <planeGeometry args={[pageW - 0.01, pageD - 0.01, 10, 1]} />
          <meshStandardMaterial
            color="#fdf6e7"
            side={THREE.DoubleSide}
            roughness={0.88}
          />
        </mesh>
      </group>

      {/* Floating diegetic callout tag */}
      <RoomTag
        position={[-0.08, 0.34, 0.16]}
        label="PROJECTS"
        active={hovered}
        visible={isHome}
        onClick={onOpenProjects}
      />
    </group>
  );
}
