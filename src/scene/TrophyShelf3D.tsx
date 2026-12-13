import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';
import { ACHIEVEMENTS } from '../data/portfolio';
import type { AchievementItem, CameraView } from '../types/portfolio';
import { InkEdges } from './InkEdges';
import { RoomTag } from './RoomTag';
import { createPlaqueTexture } from './textures';

interface TrophyShelf3DProps {
  view: CameraView;
  selectedAchievementId: AchievementItem['id'] | null;
  onOpenAchievements: () => void;
  onSelectAchievement: (id: AchievementItem['id']) => void;
}

interface SingleTrophyProps {
  item: AchievementItem;
  position: [number, number, number];
  isShelfView: boolean;
  isSelected: boolean;
  shelfHovered: boolean;
  onClick: () => void;
  onHoverChange: (hovered: boolean) => void;
}

function SingleTrophy({
  item,
  position,
  isShelfView,
  isSelected,
  shelfHovered,
  onClick,
  onHoverChange,
}: SingleTrophyProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const glowRingRef = useRef<THREE.Mesh>(null);
  const bouncePulseRef = useRef(0);

  const plaqueTex = useMemo(
    () => createPlaqueTexture(item.shortLabel, item.plaqueText),
    [item.shortLabel, item.plaqueText],
  );

  // 5-pointed star extruded shape for the Code Relay Crystal Star trophy
  const starGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const outerR = 0.115;
    const innerR = 0.052;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
  }, []);

  const isHighlighted = (isShelfView && (hovered || isSelected)) || shelfHovered;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (bouncePulseRef.current > 0) {
      bouncePulseRef.current = Math.max(0, bouncePulseRef.current - dt * 3.2);
    }

    if (groupRef.current) {
      const hoverFloat =
        isShelfView && (hovered || isSelected)
          ? 0.065 + Math.sin(t * 4.2) * 0.014
          : 0;
      const clickBounce = Math.sin(bouncePulseRef.current * Math.PI) * 0.08;
      const targetY = position[1] + hoverFloat + clickBounce;
      const targetScale =
        isShelfView && isSelected ? 1.1 : isShelfView && hovered ? 1.07 : 1.0;

      easing.damp(groupRef.current.position, 'y', targetY, 0.14, dt);
      easing.damp3(
        groupRef.current.scale,
        [targetScale, targetScale, targetScale],
        0.16,
        dt,
      );
    }

    if (glowRingRef.current) {
      const mat = glowRingRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity = isShelfView && (hovered || isSelected) ? 0.72 : 0;
      easing.damp(mat, 'opacity', targetOpacity, 0.15, dt);
      const pulse = 1 + Math.sin(t * 5) * 0.06;
      glowRingRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const goldEmissive = isHighlighted ? '#ffb938' : '#5e3b00';
  const goldEmissiveIntensity = isSelected ? 0.52 : hovered ? 0.44 : shelfHovered ? 0.25 : 0.06;

  return (
    <group>
      {/* Glowing warm golden spotlight halo ring on the shelf surface */}
      <mesh
        ref={glowRingRef}
        position={[position[0], position[1] + 0.006, position[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.17, 0.25, 28]} />
        <meshBasicMaterial
          color="#ffd166"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <group
        ref={groupRef}
        position={position}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHoverChange(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          onHoverChange(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          bouncePulseRef.current = 1;
          onClick();
        }}
      >
        {item.trophyStyle === 'crystal-star' ? (
          /* ==================== CRYSTAL / STAR AWARD (CODE RELAY) ==================== */
          <group>
            {/* Polished marble-crystal base */}
            <mesh position={[0, 0.04, 0]} castShadow>
              <boxGeometry args={[0.32, 0.08, 0.18]} />
              <meshStandardMaterial
                color="#dce8f2"
                emissive={isHighlighted ? '#9bd6ff' : '#000000'}
                emissiveIntensity={isHighlighted ? 0.35 : 0}
                roughness={0.22}
                metalness={0.18}
              />
              <InkEdges color="#3f5364" />
            </mesh>
            {/* Angled crystal obelisk body */}
            <mesh position={[0, 0.23, 0]} rotation={[0, 0, -0.04]} castShadow>
              <boxGeometry args={[0.25, 0.32, 0.08]} />
              <meshStandardMaterial
                color="#e5f2fa"
                emissive={isHighlighted ? '#b4e4ff' : '#334d5c'}
                emissiveIntensity={isHighlighted ? 0.45 : 0.1}
                roughness={0.14}
                metalness={0.22}
                transparent
                opacity={0.92}
              />
              <InkEdges color="#486478" />
            </mesh>
            {/* Etched front plaque */}
            <mesh position={[0, 0.21, 0.044]} rotation={[0, 0, -0.04]}>
              <planeGeometry args={[0.21, 0.085]} />
              <meshStandardMaterial map={plaqueTex} roughness={0.35} />
            </mesh>
            {/* Golden 5-point star perched atop the crystal prism */}
            <mesh
              geometry={starGeo}
              position={[0.01, 0.44, -0.018]}
              rotation={[0, 0, 0.06]}
              castShadow
            >
              <meshStandardMaterial
                color="#f7c948"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity + 0.15}
                roughness={0.25}
                metalness={0.72}
              />
              <InkEdges color="#5c3a0e" />
            </mesh>
          </group>
        ) : (
          /* ==================== CLASSIC GOLDEN HACKATHON CUP ==================== */
          <group>
            {/* Stepped wooden trophy pedestal */}
            <mesh position={[0, 0.045, 0]} castShadow>
              <boxGeometry args={[0.34, 0.09, 0.26]} />
              <meshStandardMaterial color="#683b1e" roughness={0.68} />
              <InkEdges />
            </mesh>
            <mesh position={[0, 0.125, 0]} castShadow>
              <boxGeometry args={[0.27, 0.08, 0.21]} />
              <meshStandardMaterial color="#7d4825" roughness={0.64} />
              <InkEdges />
            </mesh>
            {/* Brass nameplate plaque */}
            <mesh position={[0, 0.065, 0.132]}>
              <planeGeometry args={[0.24, 0.072]} />
              <meshStandardMaterial map={plaqueTex} roughness={0.35} metalness={0.4} />
            </mesh>

            {/* Cup pedestal stem */}
            <mesh position={[0, 0.21, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.09, 0.12, 16]} />
              <meshStandardMaterial
                color="#f4c44e"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity}
                roughness={0.26}
                metalness={0.75}
              />
            </mesh>

            {/* Main sculpted chalice bowl */}
            <mesh
              position={[0, item.trophyStyle === 'gold-cup-tall' ? 0.42 : 0.4, 0]}
              castShadow
            >
              <cylinderGeometry
                args={[
                  item.trophyStyle === 'gold-cup-tall' ? 0.175 : 0.195,
                  0.075,
                  item.trophyStyle === 'gold-cup-tall' ? 0.34 : 0.3,
                  20,
                ]}
              />
              <meshStandardMaterial
                color="#f7ca54"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity}
                roughness={0.24}
                metalness={0.78}
              />
              <InkEdges color="#664010" threshold={28} />
            </mesh>

            {/* Top decorative golden rim */}
            <mesh
              position={[0, item.trophyStyle === 'gold-cup-tall' ? 0.59 : 0.55, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry
                args={[
                  item.trophyStyle === 'gold-cup-tall' ? 0.175 : 0.195,
                  0.018,
                  10,
                  22,
                ]}
              />
              <meshStandardMaterial
                color="#ffe07d"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity}
                roughness={0.2}
                metalness={0.82}
              />
            </mesh>

            {/* Left & Right classic curved cup handles */}
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[
                  side * (item.trophyStyle === 'gold-cup-tall' ? 0.175 : 0.19),
                  0.43,
                  0,
                ]}
                rotation={[0, 0, side === -1 ? Math.PI / 2 : -Math.PI / 2]}
              >
                <torusGeometry args={[0.095, 0.018, 8, 16, Math.PI]} />
                <meshStandardMaterial
                  color="#f0bc42"
                  emissive={goldEmissive}
                  emissiveIntensity={goldEmissiveIntensity}
                  roughness={0.26}
                  metalness={0.76}
                />
              </mesh>
            ))}

            {/* Cup front engraved badge */}
            <mesh position={[0, 0.43, item.trophyStyle === 'gold-cup-tall' ? 0.145 : 0.16]}>
              <planeGeometry args={[0.2, 0.068]} />
              <meshStandardMaterial map={plaqueTex} roughness={0.32} metalness={0.3} />
            </mesh>
          </group>
        )}

        {/* Small floating label above trophy in shelf zoom view */}
        <RoomTag
          position={[0, 0.72, 0.06]}
          label={item.shortLabel}
          active={hovered || isSelected}
          visible={isShelfView && (hovered || isSelected)}
          onClick={onClick}
        />
      </group>
    </group>
  );
}

export function TrophyShelf3D({
  view,
  selectedAchievementId,
  onOpenAchievements,
  onSelectAchievement,
}: TrophyShelf3DProps) {
  const [shelfHovered, setShelfHovered] = useState(false);

  const isHome = view === 'home';
  const isShelfView = view === 'achievements';

  const trophyPositions: [number, number, number][] = [
    [-0.95, 0.048, 0.04],
    [0.0, 0.048, 0.04],
    [0.92, 0.048, 0.04],
  ];

  return (
    <group position={[-0.48, 2.26, -2.72]}>
      {/* Floating honey-oak wooden shelf */}
      <mesh
        castShadow
        receiveShadow
        onPointerOver={(e) => {
          if (!isHome) return;
          e.stopPropagation();
          setShelfHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setShelfHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          if (!isHome) return;
          e.stopPropagation();
          onOpenAchievements();
        }}
      >
        <boxGeometry args={[2.95, 0.095, 0.46]} />
        <meshStandardMaterial
          color={shelfHovered && isHome ? '#ce8d50' : '#b8763e'}
          emissive={shelfHovered && isHome ? '#ffad42' : '#000000'}
          emissiveIntensity={shelfHovered && isHome ? 0.25 : 0}
          roughness={0.72}
        />
        <InkEdges />
      </mesh>

      {/* Sturdy wooden wall brackets under shelf */}
      {[-1.08, 1.08].map((x, idx) => (
        <mesh key={idx} position={[x, -0.1, -0.08]}>
          <boxGeometry args={[0.09, 0.14, 0.26]} />
          <meshStandardMaterial color="#8c5429" roughness={0.78} />
          <InkEdges />
        </mesh>
      ))}

      {/* Three custom clickable 3D trophies */}
      {ACHIEVEMENTS.map((item, idx) => (
        <SingleTrophy
          key={item.id}
          item={item}
          position={trophyPositions[idx]}
          isShelfView={isShelfView}
          isSelected={selectedAchievementId === item.id}
          shelfHovered={shelfHovered && isHome}
          onHoverChange={(h) => {
            if (isHome) setShelfHovered(h);
          }}
          onClick={() => {
            if (isHome) {
              onOpenAchievements();
            } else {
              onSelectAchievement(item.id);
            }
          }}
        />
      ))}

      {/* Floating ACHIEVEMENTS callout tag in HOME view */}
      <RoomTag
        position={[0.72, 0.88, 0.15]}
        label="ACHIEVEMENTS"
        active={shelfHovered}
        visible={isHome}
        onClick={onOpenAchievements}
      />
    </group>
  );
}
