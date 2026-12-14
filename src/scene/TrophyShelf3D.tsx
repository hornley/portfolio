import { useEffect, useMemo, useRef, useState } from 'react';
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
  reducedMotion: boolean;
  onOpenAchievements: () => void;
  onSelectAchievement: (id: AchievementItem['id']) => void;
}

interface SingleTrophyProps {
  item: AchievementItem;
  position: [number, number, number];
  isShelfView: boolean;
  isSelected: boolean;
  shelfHovered: boolean;
  reducedMotion: boolean;
  onClick: () => void;
  onHoverChange: (hovered: boolean) => void;
}

function createCupEngravingTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle etched double-line accent & dark-gold engraved text directly on the metal cup
  ctx.strokeStyle = 'rgba(72, 42, 8, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(96, 36);
  ctx.lineTo(416, 36);
  ctx.moveTo(116, 124);
  ctx.lineTo(396, 124);
  ctx.stroke();

  ctx.fillStyle = '#472907';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(label, 256, 82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function SingleTrophy({
  item,
  position,
  isShelfView,
  isSelected,
  shelfHovered,
  reducedMotion,
  onClick,
  onHoverChange,
}: SingleTrophyProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const glowRingRef = useRef<THREE.Mesh>(null);
  const bouncePulseRef = useRef(0);

  const isTall = item.trophyStyle === 'gold-cup-tall';
  const cupTopR = isTall ? 0.175 : 0.192;
  const cupBotR = 0.078;
  const cupH = isTall ? 0.34 : 0.3;
  const cupCenterY = isTall ? 0.42 : 0.4;
  const cupTopY = cupCenterY + cupH / 2;
  const cupBotY = cupCenterY - cupH / 2;

  const plaqueTex = useMemo(
    () => createPlaqueTexture(item.shortLabel, item.plaqueText),
    [item.shortLabel, item.plaqueText],
  );

  const cupEngraveTex = useMemo(
    () => createCupEngravingTexture(item.shortLabel),
    [item.shortLabel],
  );

  // Sculpted S-curve handles whose top AND bottom ends embed solidly inside the tapered cup body
  const { leftHandleGeo, rightHandleGeo, cupLabelGeo } = useMemo(() => {
    const buildHandle = (side: -1 | 1) => {
      const yTop = cupTopY - 0.035;
      const yMidUpper = cupCenterY + cupH * 0.24;
      const yMidLower = cupCenterY - cupH * 0.06;
      const yBot = cupBotY + 0.048;

      // Radius of the tapered cup at top & bottom attachment heights (inset by 0.02 to fuse seamlessly)
      const rAt = (y: number) => {
        const t = (y - cupBotY) / cupH;
        return THREE.MathUtils.lerp(cupBotR, cupTopR, t);
      };

      const pts = [
        new THREE.Vector3(side * (rAt(yTop) - 0.02), yTop, 0),
        new THREE.Vector3(side * (rAt(yTop) + 0.075), yMidUpper + 0.03, 0),
        new THREE.Vector3(side * (rAt(yMidLower) + 0.105), yMidLower + 0.02, 0),
        new THREE.Vector3(side * (rAt(yBot) + 0.042), yBot - 0.01, 0),
        new THREE.Vector3(side * (rAt(yBot) - 0.022), yBot + 0.008, 0),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 24, 0.0175, 10, false);
    };

    // Conical label arc hugging the exact outer slope of the chalice bowl (no floating flat card!)
    const labelH = cupH * 0.34;
    const labelCenterY = cupCenterY + cupH * 0.08;
    const tTop = (labelCenterY + labelH / 2 - cupBotY) / cupH;
    const tBot = (labelCenterY - labelH / 2 - cupBotY) / cupH;
    const rLabelTop = THREE.MathUtils.lerp(cupBotR, cupTopR, tTop) + 0.003;
    const rLabelBot = THREE.MathUtils.lerp(cupBotR, cupTopR, tBot) + 0.003;
    const arcSpan = 1.15;
    const labelGeo = new THREE.CylinderGeometry(
      rLabelTop,
      rLabelBot,
      labelH,
      24,
      1,
      true,
      -arcSpan / 2,
      arcSpan,
    );

    return {
      leftHandleGeo: buildHandle(-1),
      rightHandleGeo: buildHandle(1),
      cupLabelGeo: labelGeo,
    };
  }, [cupBotR, cupBotY, cupCenterY, cupH, cupTopR, cupTopY]);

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

  useEffect(() => {
    return () => {
      leftHandleGeo.dispose();
      rightHandleGeo.dispose();
      cupLabelGeo.dispose();
      starGeo.dispose();
      plaqueTex.dispose();
      cupEngraveTex.dispose();
    };
  }, [leftHandleGeo, rightHandleGeo, cupLabelGeo, starGeo, plaqueTex, cupEngraveTex]);

  const isHighlighted = (isShelfView && (hovered || isSelected)) || shelfHovered;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (reducedMotion) {
      bouncePulseRef.current = 0;
      if (groupRef.current) {
        groupRef.current.position.y = position[1];
        groupRef.current.scale.setScalar(isShelfView && isSelected ? 1.1 : 1);
      }
      if (glowRingRef.current) {
        const mat = glowRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = isShelfView && (hovered || isSelected) ? 0.72 : 0;
        glowRingRef.current.scale.set(1, 1, 1);
      }
      return;
    }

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
  const goldEmissiveIntensity = isSelected
    ? 0.52
    : hovered
      ? 0.44
      : shelfHovered
        ? 0.25
        : 0.06;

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
            <mesh position={[0, 0.21, 0.044]} rotation={[0, 0, -0.04]}>
              <planeGeometry args={[0.21, 0.085]} />
              <meshStandardMaterial map={plaqueTex} roughness={0.35} />
            </mesh>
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
          /* ==================== UNIFIED SCULPTED GOLDEN HACKATHON CUP ==================== */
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
            {/* Brass nameplate flush on pedestal front */}
            <mesh position={[0, 0.055, 0.132]}>
              <planeGeometry args={[0.24, 0.072]} />
              <meshStandardMaterial map={plaqueTex} roughness={0.35} metalness={0.4} />
            </mesh>

            {/* Pedestal collar ring + stem fusing cleanly into the cup bowl */}
            <mesh position={[0, 0.172, 0]} castShadow>
              <cylinderGeometry args={[0.095, 0.105, 0.025, 18]} />
              <meshStandardMaterial
                color="#e8b33b"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity}
                roughness={0.28}
                metalness={0.76}
              />
            </mesh>
            <mesh position={[0, 0.225, 0]} castShadow>
              <cylinderGeometry args={[0.052, 0.086, 0.13, 18]} />
              <meshStandardMaterial
                color="#f4c44e"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity}
                roughness={0.26}
                metalness={0.76}
              />
            </mesh>
            {/* Rounded collar ring where bowl meets stem */}
            <mesh position={[0, cupBotY + 0.008, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[cupBotR - 0.004, 0.016, 10, 20]} />
              <meshStandardMaterial
                color="#f6c952"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity}
                roughness={0.24}
                metalness={0.78}
              />
            </mesh>

            {/* Main sculpted chalice bowl */}
            <mesh position={[0, cupCenterY, 0]} castShadow>
              <cylinderGeometry args={[cupTopR, cupBotR, cupH, 24]} />
              <meshStandardMaterial
                color="#f7ca54"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity}
                roughness={0.24}
                metalness={0.78}
              />
              <InkEdges color="#664010" threshold={28} />
            </mesh>

            {/* Curved engraved label hugging the chalice wall cleanly */}
            <mesh
              geometry={cupLabelGeo}
              position={[0, cupCenterY + cupH * 0.08, 0]}
            >
              <meshStandardMaterial
                map={cupEngraveTex}
                transparent
                depthWrite={false}
                roughness={0.35}
                metalness={0.5}
              />
            </mesh>

            {/* Top decorative golden lip rim */}
            <mesh position={[0, cupTopY, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[cupTopR, 0.019, 12, 24]} />
              <meshStandardMaterial
                color="#ffe07d"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity}
                roughness={0.2}
                metalness={0.82}
              />
            </mesh>

            {/* Seamlessly connected left & right S-curved cup handles */}
            <mesh geometry={leftHandleGeo} castShadow>
              <meshStandardMaterial
                color="#f0bc42"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity}
                roughness={0.26}
                metalness={0.76}
              />
            </mesh>
            <mesh geometry={rightHandleGeo} castShadow>
              <meshStandardMaterial
                color="#f0bc42"
                emissive={goldEmissive}
                emissiveIntensity={goldEmissiveIntensity}
                roughness={0.26}
                metalness={0.76}
              />
            </mesh>
          </group>
        )}

        {/* Small floating hover label above trophy in shelf zoom view */}
        <RoomTag
          position={[0, 0.72, 0.06]}
          label={item.shortLabel}
          active={hovered}
          visible={isShelfView && hovered && !isSelected}
          onClick={onClick}
        />
      </group>
    </group>
  );
}

export function TrophyShelf3D({
  view,
  selectedAchievementId,
  reducedMotion,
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
          reducedMotion={reducedMotion}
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
