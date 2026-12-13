import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InkEdges } from './InkEdges';
import { RoomTag } from './RoomTag';
import {
  createDeskWoodTexture,
  createMonitorCodeTexture,
  createSoftShadowTexture,
  createWallTexture,
  createWoodFloorTexture,
} from './textures';
import type { CameraView } from '../types/portfolio';

interface RoomEnvironmentProps {
  view: CameraView;
  audioPlaying: boolean;
  onToggleAudio: () => void;
}

export function RoomEnvironment({
  view,
  audioPlaying,
  onToggleAudio,
}: RoomEnvironmentProps) {
  const [hoverSetup, setHoverSetup] = useState(false);
  const steamRef = useRef<THREE.Group>(null);
  const speakerConeRef = useRef<THREE.Mesh>(null);
  const fairyLightsRef = useRef<THREE.Group>(null);

  const textures = useMemo(() => {
    return {
      floor: createWoodFloorTexture(),
      backWall: createWallTexture('back'),
      rightWall: createWallTexture('right'),
      deskWood: createDeskWoodTexture(),
      leftScreen: createMonitorCodeTexture('left'),
      rightScreen: createMonitorCodeTexture('right'),
      laptopScreen: createMonitorCodeTexture('laptop'),
      shadow: createSoftShadowTexture(),
    };
  }, []);

  // Fairy light curve points draped across back wall and corner onto right wall
  const { fairyWireGeo, bulbPositions } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    // Back wall swag 1
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = -3.3 + t * 3.5;
      const y = 3.65 - Math.sin(t * Math.PI) * 0.42;
      pts.push(new THREE.Vector3(x, y, -2.92));
    }
    // Back wall swag 2 to corner
    for (let i = 1; i <= 14; i++) {
      const t = i / 14;
      const x = 0.2 + t * 3.32;
      const y = 3.65 - Math.sin(t * Math.PI) * 0.36;
      pts.push(new THREE.Vector3(x, y, -2.92));
    }
    // Right wall swag over corkboard
    for (let i = 1; i <= 14; i++) {
      const t = i / 14;
      const z = -2.92 + t * 3.2;
      const y = 3.62 - Math.sin(t * Math.PI) * 0.34;
      pts.push(new THREE.Vector3(3.52, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, 96, 0.012, 6, false);
    const bulbs: THREE.Vector3[] = [];
    for (let i = 1; i < 25; i++) {
      bulbs.push(curve.getPoint(i / 25));
    }
    return { fairyWireGeo: tube, bulbPositions: bulbs };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (steamRef.current) {
      steamRef.current.children.forEach((child, idx) => {
        const phase = (t * 0.45 + idx * 0.33) % 1;
        child.position.y = phase * 0.26;
        child.position.x = Math.sin(t * 2 + idx * 2) * 0.025;
        child.scale.setScalar(0.6 + phase * 0.7);
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(phase * Math.PI) * 0.38;
      });
    }
    if (speakerConeRef.current) {
      const pulse = audioPlaying ? 1 + Math.sin(t * 9.5) * 0.06 : 1;
      speakerConeRef.current.scale.set(pulse, pulse, 1);
    }
    if (fairyLightsRef.current) {
      fairyLightsRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && 'emissiveIntensity' in mat) {
          mat.emissiveIntensity = 1.45 + Math.sin(t * 2.2 + idx * 0.85) * 0.35;
        }
      });
    }
  });

  const isHome = view === 'home';

  return (
    <group>
      {/* ==================== ROOM SHELL ==================== */}
      {/* Honey-oak wood floor (cleanly separated above slab to prevent Z-fighting) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
        <planeGeometry args={[7.4, 6.2]} />
        <meshStandardMaterial map={textures.floor} roughness={0.78} metalness={0.04} />
      </mesh>

      {/* Thick diorama floor slab edge (top sits at y = -0.02, well below floor plane) */}
      <mesh position={[0, -0.16, 0]}>
        <boxGeometry args={[7.44, 0.28, 6.24]} />
        <meshStandardMaterial color="#8d552b" roughness={0.85} />
        <InkEdges />
      </mesh>

      {/* Back wall (desk & trophy wall) */}
      <mesh position={[0, 2.05, -3.0]} receiveShadow>
        <boxGeometry args={[7.4, 4.1, 0.16]} />
        <meshStandardMaterial map={textures.backWall} roughness={0.92} />
        <InkEdges />
      </mesh>

      {/* Right wall (corkboard & window wall) */}
      <mesh position={[3.62, 2.05, 0]} receiveShadow>
        <boxGeometry args={[0.16, 4.1, 6.16]} />
        <meshStandardMaterial map={textures.rightWall} roughness={0.92} />
        <InkEdges />
      </mesh>

      {/* Wooden baseboards (trimmed cleanly at corner to avoid overlap) */}
      <mesh position={[-0.08, 0.11, -2.89]}>
        <boxGeometry args={[7.14, 0.22, 0.06]} />
        <meshStandardMaterial color="#a46635" roughness={0.75} />
        <InkEdges />
      </mesh>
      <mesh position={[3.51, 0.11, 0.06]}>
        <boxGeometry args={[0.06, 0.22, 5.96]} />
        <meshStandardMaterial color="#a46635" roughness={0.75} />
        <InkEdges />
      </mesh>

      {/* Baked soft contact shadows on floor */}
      {[
        { pos: [-1.15, 0.012, -2.18] as [number, number, number], size: [3.6, 1.8] as [number, number] },
        { pos: [-0.6, 0.012, -0.82] as [number, number, number], size: [1.1, 1.1] as [number, number] },
        { pos: [-2.05, 0.012, -1.25] as [number, number, number], size: [0.85, 0.85] as [number, number] },
        { pos: [1.45, 0.012, -2.28] as [number, number, number], size: [1.15, 1.15] as [number, number] },
        { pos: [2.25, 0.012, 1.52] as [number, number, number], size: [2.9, 2.2] as [number, number] },
        { pos: [3.08, 0.012, -1.48] as [number, number, number], size: [1.0, 1.0] as [number, number] },
        { pos: [-3.1, 0.012, -1.35] as [number, number, number], size: [1.15, 1.15] as [number, number] },
      ].map((s, idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={s.pos}>
          <planeGeometry args={s.size} />
          <meshBasicMaterial
            map={textures.shadow}
            transparent
            opacity={0.72}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      ))}

      {/* ==================== SUNLIT WINDOW & SUNBEAMS ==================== */}
      <group position={[3.51, 2.34, 1.25]}>
        {/* Outer wood frame */}
        <mesh>
          <boxGeometry args={[0.14, 1.85, 1.65]} />
          <meshStandardMaterial color="#9e6132" roughness={0.72} />
          <InkEdges />
        </mesh>
        {/* Warm golden sunlit glass backdrop */}
        <mesh position={[-0.02, 0, 0]}>
          <boxGeometry args={[0.12, 1.63, 1.43]} />
          <meshStandardMaterial
            color="#fff2c2"
            emissive="#ffdf8a"
            emissiveIntensity={1.05}
            roughness={0.2}
          />
        </mesh>
        {/* Soft stylized trees/clouds tint behind glass */}
        <mesh position={[-0.04, -0.42, 0.15]}>
          <boxGeometry args={[0.09, 0.65, 1.38]} />
          <meshBasicMaterial color="#d8e3b0" transparent opacity={0.45} />
        </mesh>
        {/* Cross mullions */}
        <mesh position={[-0.06, 0, 0]}>
          <boxGeometry args={[0.08, 1.68, 0.07]} />
          <meshStandardMaterial color="#8c5328" roughness={0.75} />
          <InkEdges />
        </mesh>
        <mesh position={[-0.06, 0.04, 0]}>
          <boxGeometry args={[0.08, 0.07, 1.48]} />
          <meshStandardMaterial color="#8c5328" roughness={0.75} />
          <InkEdges />
        </mesh>
        {/* Window sill */}
        <mesh position={[-0.1, -0.94, 0]}>
          <boxGeometry args={[0.24, 0.08, 1.78]} />
          <meshStandardMaterial color="#b2703c" roughness={0.72} />
          <InkEdges />
        </mesh>
        {/* Volumetric sunlit rays streaming diagonally into the room */}
        <mesh position={[-1.05, -0.72, 0.06]} rotation={[0, 0, 0.54]}>
          <boxGeometry args={[2.45, 0.02, 1.32]} />
          <meshBasicMaterial
            color="#ffe8a6"
            transparent
            opacity={0.14}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[-0.95, -0.34, 0.06]} rotation={[0, 0, 0.54]}>
          <boxGeometry args={[2.1, 0.02, 1.2]} />
          <meshBasicMaterial
            color="#fff1c2"
            transparent
            opacity={0.1}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* ==================== STRING FAIRY LIGHTS ==================== */}
      <group>
        <mesh geometry={fairyWireGeo}>
          <meshStandardMaterial color="#4a311e" roughness={0.9} />
        </mesh>
        <group ref={fairyLightsRef}>
          {bulbPositions.map((pos, idx) => (
            <mesh key={idx} position={[pos.x, pos.y - 0.035, pos.z]}>
              <sphereGeometry args={[0.036, 10, 10]} />
              <meshStandardMaterial
                color="#fff2bd"
                emissive="#ffbe55"
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* ==================== DESK & WORKSTATION ==================== */}
      <group position={[-1.18, 0, -2.18]}>
        {/* Honey-oak desktop */}
        <mesh position={[0, 0.86, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.45, 0.09, 1.32]} />
          <meshStandardMaterial map={textures.deskWood} roughness={0.68} />
          <InkEdges />
        </mesh>
        {/* Under-desk apron */}
        <mesh position={[0, 0.78, -0.04]}>
          <boxGeometry args={[3.22, 0.08, 1.12]} />
          <meshStandardMaterial color="#a86a38" roughness={0.75} />
          <InkEdges />
        </mesh>
        {/* 4 sturdy wooden desk legs */}
        {[
          [-1.58, 0.41, -0.54],
          [1.58, 0.41, -0.54],
          [-1.58, 0.41, 0.54],
          [1.58, 0.41, 0.54],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]} castShadow>
            <boxGeometry args={[0.1, 0.82, 0.1]} />
            <meshStandardMaterial color="#9e6030" roughness={0.75} />
            <InkEdges />
          </mesh>
        ))}

        {/* Dark warm desk mat under keyboard & monitors */}
        <mesh position={[0.48, 0.912, 0.05]}>
          <boxGeometry args={[1.65, 0.012, 0.72]} />
          <meshStandardMaterial color="#3c3532" roughness={0.92} />
          <InkEdges color="#241c17" />
        </mesh>

        {/* Dual Monitors */}
        {/* Monitor stand base + arm */}
        <mesh position={[0.45, 0.925, -0.36]}>
          <boxGeometry args={[0.52, 0.03, 0.24]} />
          <meshStandardMaterial color="#363230" roughness={0.6} metalness={0.3} />
          <InkEdges />
        </mesh>
        <mesh position={[0.45, 1.15, -0.4]}>
          <cylinderGeometry args={[0.035, 0.042, 0.46, 12]} />
          <meshStandardMaterial color="#2f2c2a" roughness={0.5} metalness={0.35} />
        </mesh>
        <mesh position={[0.45, 1.24, -0.38]}>
          <boxGeometry args={[1.0, 0.045, 0.045]} />
          <meshStandardMaterial color="#2f2c2a" roughness={0.5} metalness={0.35} />
        </mesh>

        {/* Left Monitor */}
        <group position={[0.02, 1.32, -0.32]} rotation={[0, 0.1, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.92, 0.56, 0.048]} />
            <meshStandardMaterial color="#2b2d34" roughness={0.55} />
            <InkEdges />
          </mesh>
          <mesh position={[0, 0, 0.026]}>
            <planeGeometry args={[0.85, 0.49]} />
            <meshStandardMaterial
              map={textures.leftScreen}
              emissive="#ffffff"
              emissiveMap={textures.leftScreen}
              emissiveIntensity={0.65}
              roughness={0.3}
            />
          </mesh>
        </group>

        {/* Right Monitor */}
        <group position={[0.96, 1.32, -0.32]} rotation={[0, -0.1, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.92, 0.56, 0.048]} />
            <meshStandardMaterial color="#2b2d34" roughness={0.55} />
            <InkEdges />
          </mesh>
          <mesh position={[0, 0, 0.026]}>
            <planeGeometry args={[0.85, 0.49]} />
            <meshStandardMaterial
              map={textures.rightScreen}
              emissive="#ffffff"
              emissiveMap={textures.rightScreen}
              emissiveIntensity={0.65}
              roughness={0.3}
            />
          </mesh>
        </group>

        {/* Mechanical Keyboard */}
        <group position={[0.42, 0.935, 0.12]}>
          <mesh castShadow>
            <boxGeometry args={[0.64, 0.032, 0.24]} />
            <meshStandardMaterial color="#3c3a3e" roughness={0.7} />
            <InkEdges />
          </mesh>
          {/* Keycap rows accent */}
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.58, 0.014, 0.19]} />
            <meshStandardMaterial color="#59545c" roughness={0.8} />
          </mesh>
          <mesh position={[-0.25, 0.024, -0.07]}>
            <boxGeometry args={[0.045, 0.015, 0.038]} />
            <meshStandardMaterial color="#d86c44" roughness={0.6} />
          </mesh>
        </group>

        {/* Wireless Mouse */}
        <mesh position={[0.94, 0.932, 0.12]} scale={[0.85, 0.55, 1.25]} castShadow>
          <sphereGeometry args={[0.06, 14, 10]} />
          <meshStandardMaterial color="#39373a" roughness={0.55} />
        </mesh>

        {/* Open Sleek Laptop on back-left of desk */}
        <group position={[-0.96, 0.918, -0.26]} rotation={[0, 0.26, 0]}>
          {/* Base */}
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.024, 0.4]} />
            <meshStandardMaterial color="#b7b4b0" roughness={0.45} metalness={0.4} />
            <InkEdges />
          </mesh>
          {/* Keyboard deck */}
          <mesh position={[0, 0.014, -0.02]}>
            <boxGeometry args={[0.48, 0.006, 0.22]} />
            <meshStandardMaterial color="#38383c" roughness={0.8} />
          </mesh>
          {/* Lid tilted open */}
          <group position={[0, 0.015, -0.195]} rotation={[-0.22, 0, 0]}>
            <mesh position={[0, 0.19, 0]} castShadow>
              <boxGeometry args={[0.58, 0.38, 0.018]} />
              <meshStandardMaterial color="#a9a6a2" roughness={0.45} metalness={0.4} />
              <InkEdges />
            </mesh>
            <mesh position={[0, 0.19, 0.011]}>
              <planeGeometry args={[0.52, 0.33]} />
              <meshStandardMaterial
                map={textures.laptopScreen}
                emissive="#ffffff"
                emissiveMap={textures.laptopScreen}
                emissiveIntensity={0.62}
              />
            </mesh>
          </group>
        </group>

        {/* Glowing Amber Articulated Desk Lamp (far left) */}
        <group position={[-1.46, 0.905, -0.12]} rotation={[0, 0.55, 0]}>
          {/* Base */}
          <mesh position={[0, 0.025, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.15, 0.05, 18]} />
            <meshStandardMaterial color="#c9653b" roughness={0.55} />
            <InkEdges />
          </mesh>
          {/* Lower arm */}
          <mesh position={[-0.04, 0.2, 0]} rotation={[0, 0, 0.24]}>
            <cylinderGeometry args={[0.018, 0.018, 0.38, 10]} />
            <meshStandardMaterial color="#583c28" roughness={0.6} />
          </mesh>
          {/* Upper arm */}
          <mesh position={[0.06, 0.43, 0]} rotation={[0, 0, -0.58]}>
            <cylinderGeometry args={[0.016, 0.016, 0.32, 10]} />
            <meshStandardMaterial color="#583c28" roughness={0.6} />
          </mesh>
          {/* Lamp cone shade */}
          <group position={[0.2, 0.47, 0]} rotation={[0, 0, -0.52]}>
            <mesh castShadow>
              <coneGeometry args={[0.145, 0.2, 18, 1, false]} />
              <meshStandardMaterial color="#d46e42" roughness={0.48} />
              <InkEdges />
            </mesh>
            {/* Glowing bulb */}
            <mesh position={[0, -0.07, 0]}>
              <sphereGeometry args={[0.06, 12, 12]} />
              <meshStandardMaterial
                color="#fff3c4"
                emissive="#ffae42"
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>

        {/* Warm Ceramic Coffee Mug + Steam (framed beside open sketchbook) */}
        <group position={[0.24, 0.905, 0.44]}>
          {/* Coaster */}
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.014, 16]} />
            <meshStandardMaterial color="#a96c3b" roughness={0.85} />
          </mesh>
          {/* Mug body */}
          <mesh position={[0, 0.085, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.062, 0.14, 16]} />
            <meshStandardMaterial color="#f5e9d4" roughness={0.45} />
            <InkEdges />
          </mesh>
          {/* Coffee surface */}
          <mesh position={[0, 0.148, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.058, 14]} />
            <meshStandardMaterial color="#4a2b18" roughness={0.3} />
          </mesh>
          {/* Mug handle */}
          <mesh position={[0.074, 0.085, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.038, 0.012, 8, 14, Math.PI]} />
            <meshStandardMaterial color="#f5e9d4" roughness={0.45} />
          </mesh>
          {/* Gentle animated steam */}
          <group ref={steamRef} position={[0, 0.18, 0]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i}>
                <sphereGeometry args={[0.025, 8, 8]} />
                <meshBasicMaterial color="#fff8eb" transparent opacity={0.28} depthWrite={false} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Pen resting beside sketchbook */}
        <mesh position={[0.06, 0.916, 0.36]} rotation={[0, 0.22, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.011, 0.011, 0.34, 8]} />
          <meshStandardMaterial color="#352d2a" roughness={0.5} />
        </mesh>

        {/* Pen cup on far right corner of desk */}
        <group position={[1.45, 0.905, -0.34]}>
          <mesh position={[0, 0.085, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.06, 0.17, 14]} />
            <meshStandardMaterial color="#7b9682" roughness={0.7} />
            <InkEdges />
          </mesh>
          <mesh position={[-0.015, 0.18, 0.01]} rotation={[0.15, 0, 0.18]}>
            <cylinderGeometry args={[0.008, 0.008, 0.22, 8]} />
            <meshStandardMaterial color="#e09f3e" />
          </mesh>
          <mesh position={[0.02, 0.17, -0.01]} rotation={[-0.12, 0, -0.15]}>
            <cylinderGeometry args={[0.008, 0.008, 0.2, 8]} />
            <meshStandardMaterial color="#d46342" />
          </mesh>
        </group>
      </group>

      {/* ==================== WOODEN STOOL & SWIVEL CHAIR ==================== */}
      {/* Wooden stool tucked on left of desk */}
      <group position={[-2.1, 0, -1.3]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.055, 20]} />
          <meshStandardMaterial color="#c48146" roughness={0.72} />
          <InkEdges />
        </mesh>
        {[
          [-0.14, 0.24, -0.14, 0.09, -0.09],
          [0.14, 0.24, -0.14, 0.09, 0.09],
          [-0.14, 0.24, 0.14, -0.09, -0.09],
          [0.14, 0.24, 0.14, -0.09, 0.09],
        ].map(([x, y, z, rx, rz], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[rx, 0, rz]} castShadow>
            <cylinderGeometry args={[0.024, 0.02, 0.5, 8]} />
            <meshStandardMaterial color="#9a5c2c" roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Ergonomic Swivel Chair */}
      <group position={[-0.64, 0, -0.92]} rotation={[0, -0.35, 0]}>
        {/* 5-star caster base */}
        {[0, 1, 2, 3, 4].map((i) => {
          const angle = (i / 5) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh position={[0, 0.08, 0.18]} rotation={[0.16, 0, 0]}>
                <boxGeometry args={[0.055, 0.04, 0.36]} />
                <meshStandardMaterial color="#3c3734" roughness={0.6} />
              </mesh>
              <mesh position={[0, 0.035, 0.34]}>
                <sphereGeometry args={[0.034, 8, 8]} />
                <meshStandardMaterial color="#2a2624" roughness={0.7} />
              </mesh>
            </group>
          );
        })}
        {/* Pneumatic column */}
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.04, 0.045, 0.42, 12]} />
          <meshStandardMaterial color="#383432" roughness={0.5} metalness={0.3} />
        </mesh>
        {/* Cushioned seat */}
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[0.64, 0.11, 0.6]} />
          <meshStandardMaterial color="#8f6346" roughness={0.82} />
          <InkEdges />
        </mesh>
        {/* Armrests */}
        {[-0.34, 0.34].map((x, idx) => (
          <group key={idx} position={[x, 0.64, 0]}>
            <mesh position={[0, -0.05, 0]}>
              <boxGeometry args={[0.045, 0.18, 0.055]} />
              <meshStandardMaterial color="#3c3734" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.05, 0.02]}>
              <boxGeometry args={[0.08, 0.045, 0.34]} />
              <meshStandardMaterial color="#4b423c" roughness={0.7} />
              <InkEdges />
            </mesh>
          </group>
        ))}
        {/* Curved backrest */}
        <mesh position={[0, 0.94, 0.27]} rotation={[-0.14, 0, 0]} castShadow>
          <boxGeometry args={[0.58, 0.68, 0.09]} />
          <meshStandardMaterial color="#9a6b4b" roughness={0.82} />
          <InkEdges />
        </mesh>
      </group>

      {/* ==================== POTTED PLANTS (LEFT CORNER) ==================== */}
      <group position={[-3.08, 0, -1.52]}>
        {/* Larger terracotta pot */}
        <mesh position={[0, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.18, 0.48, 16]} />
          <meshStandardMaterial color="#c4663f" roughness={0.78} />
          <InkEdges />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.26, 0.24, 0.06, 16]} />
          <meshStandardMaterial color="#b35935" roughness={0.78} />
          <InkEdges />
        </mesh>
        {/* Layered lush illustrated foliage */}
        {[
          [0, 0.72, 0, 0.28, '#55854b'],
          [-0.18, 0.88, 0.1, 0.22, '#649a56'],
          [0.19, 0.86, -0.08, 0.23, '#4b7843'],
          [0.04, 1.06, 0.05, 0.2, '#6ea45f'],
          [-0.14, 0.66, -0.15, 0.18, '#5c8f51'],
        ].map(([x, y, z, r, c], idx) => (
          <mesh
            key={idx}
            position={[x as number, y as number, z as number]}
            scale={[1, 0.75, 1]}
            castShadow
          >
            <dodecahedronGeometry args={[r as number, 1]} />
            <meshStandardMaterial color={c as string} roughness={0.85} />
            <InkEdges color="#253b20" threshold={32} />
          </mesh>
        ))}

        {/* Smaller companion pot */}
        <group position={[0.42, 0, 0.42]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.12, 0.32, 14]} />
            <meshStandardMaterial color="#d27b4f" roughness={0.78} />
            <InkEdges />
          </mesh>
          {[
            [0, 0.44, 0, 0.18, '#669b56'],
            [0.11, 0.52, 0.06, 0.13, '#7bb168'],
            [-0.1, 0.5, -0.04, 0.13, '#4f7f45'],
          ].map(([x, y, z, r, c], idx) => (
            <mesh
              key={idx}
              position={[x as number, y as number, z as number]}
              scale={[0.9, 1.1, 0.9]}
              castShadow
            >
              <dodecahedronGeometry args={[r as number, 1]} />
              <meshStandardMaterial color={c as string} roughness={0.85} />
              <InkEdges color="#253b20" threshold={34} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ==================== HOMELAB SERVER RACK & LO-FI SPEAKER (SETUP & MUSIC) ==================== */}
      <group
        position={[1.45, 0, -2.28]}
        onPointerOver={(e) => {
          if (!isHome) return;
          e.stopPropagation();
          setHoverSetup(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoverSetup(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          if (!isHome) return;
          e.stopPropagation();
          onToggleAudio();
        }}
      >
        {/* Wooden & steel open rack frame */}
        {[
          [-0.4, 0.56, -0.32],
          [0.4, 0.56, -0.32],
          [-0.4, 0.56, 0.32],
          [0.4, 0.56, 0.32],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]} castShadow>
            <boxGeometry args={[0.05, 1.12, 0.05]} />
            <meshStandardMaterial color="#463a33" roughness={0.65} />
            <InkEdges />
          </mesh>
        ))}
        {/* 3 Wooden rack shelves */}
        {[0.14, 0.62, 1.08].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.055, 0.72]} />
            <meshStandardMaterial
              color={hoverSetup ? '#d99a5b' : '#b7773f'}
              emissive={hoverSetup ? '#ffae42' : '#000000'}
              emissiveIntensity={hoverSetup ? 0.25 : 0}
              roughness={0.74}
            />
            <InkEdges />
          </mesh>
        ))}
        {/* Bottom NAS / Homelab Server */}
        <mesh position={[-0.08, 0.34, 0]} castShadow>
          <boxGeometry args={[0.56, 0.34, 0.52]} />
          <meshStandardMaterial color="#383a42" roughness={0.55} metalness={0.25} />
          <InkEdges />
        </mesh>
        {/* Glowing server status LEDs */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[-0.24 + i * 0.08, 0.42, 0.268]}>
            <boxGeometry args={[0.04, 0.018, 0.01]} />
            <meshStandardMaterial
              color={i === 0 ? '#74d680' : '#ffbe55'}
              emissive={i === 0 ? '#74d680' : '#ffbe55'}
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        ))}
        {/* Mid shelf Mac mini / Mini Server */}
        <mesh position={[-0.14, 0.72, 0.02]} castShadow>
          <boxGeometry args={[0.38, 0.13, 0.38]} />
          <meshStandardMaterial color="#cfc9be" roughness={0.4} metalness={0.35} />
          <InkEdges />
        </mesh>
        {/* Mid shelf Router / Tailscale node */}
        <mesh position={[0.24, 0.78, -0.02]} castShadow>
          <boxGeometry args={[0.22, 0.26, 0.28]} />
          <meshStandardMaterial color="#35363c" roughness={0.6} />
          <InkEdges />
        </mesh>
        {/* Top shelf Bookshelf Lo-Fi Speaker */}
        <group position={[0.14, 1.3, 0.02]}>
          <mesh castShadow>
            <boxGeometry args={[0.36, 0.38, 0.32]} />
            <meshStandardMaterial
              color="#583c2a"
              emissive={hoverSetup || audioPlaying ? '#ff9d3b' : '#000000'}
              emissiveIntensity={hoverSetup ? 0.3 : audioPlaying ? 0.14 : 0}
              roughness={0.7}
            />
            <InkEdges />
          </mesh>
          {/* Speaker woofer cone */}
          <mesh ref={speakerConeRef} position={[0, -0.05, 0.165]}>
            <circleGeometry args={[0.1, 18]} />
            <meshStandardMaterial color="#2a2420" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.05, 0.169]}>
            <circleGeometry args={[0.036, 14]} />
            <meshStandardMaterial color="#d4954b" roughness={0.5} />
          </mesh>
          {/* Tweeter */}
          <mesh position={[0, 0.1, 0.165]}>
            <circleGeometry args={[0.044, 14]} />
            <meshStandardMaterial color="#2a2420" roughness={0.7} />
          </mesh>
        </group>
        {/* Small stacked vinyl / audio DAC beside speaker */}
        <mesh position={[-0.24, 1.18, 0.04]} castShadow>
          <boxGeometry args={[0.28, 0.14, 0.3]} />
          <meshStandardMaterial color="#3c3a40" roughness={0.55} />
          <InkEdges />
        </mesh>
        {/* Floating hover tag for Setup & Music */}
        <RoomTag
          position={[0.1, 1.82, 0.2]}
          label={audioPlaying ? 'LO-FI PLAYING ♪' : 'SETUP & MUSIC'}
          active={hoverSetup || audioPlaying}
          visible={isHome}
          onClick={onToggleAudio}
        />
      </group>

      {/* ==================== NIGHTSTAND & ANALOG ALARM CLOCK ==================== */}
      <group position={[3.04, 0, -1.42]}>
        {/* Cabinet */}
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.74, 0.72, 0.76]} />
          <meshStandardMaterial color="#ba7a42" roughness={0.75} />
          <InkEdges />
        </mesh>
        {/* Drawer front */}
        <mesh position={[-0.38, 0.56, 0]}>
          <boxGeometry args={[0.04, 0.24, 0.62]} />
          <meshStandardMaterial color="#c9894f" roughness={0.74} />
          <InkEdges />
        </mesh>
        <mesh position={[-0.41, 0.56, 0]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshStandardMaterial color="#59361c" />
        </mesh>
        {/* Lower shelf recess */}
        <mesh position={[-0.38, 0.26, 0]}>
          <boxGeometry args={[0.04, 0.24, 0.62]} />
          <meshStandardMaterial color="#c9894f" roughness={0.74} />
          <InkEdges />
        </mesh>
        {/* Legs */}
        {[
          [-0.28, 0.04, -0.28],
          [0.28, 0.04, -0.28],
          [-0.28, 0.04, 0.28],
          [0.28, 0.04, 0.28],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]}>
            <boxGeometry args={[0.08, 0.08, 0.08]} />
            <meshStandardMaterial color="#8c5428" />
          </mesh>
        ))}
        {/* Stacked books */}
        <mesh position={[-0.04, 0.835, -0.14]} rotation={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.36, 0.065, 0.26]} />
          <meshStandardMaterial color="#8e4a38" roughness={0.82} />
          <InkEdges />
        </mesh>
        <mesh position={[-0.02, 0.895, -0.12]} rotation={[0, -0.08, 0]} castShadow>
          <boxGeometry args={[0.32, 0.055, 0.23]} />
          <meshStandardMaterial color="#e6cda5" roughness={0.85} />
          <InkEdges />
        </mesh>
        {/* Analog Alarm Clock */}
        <group position={[-0.06, 0.91, 0.16]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.075, 20]} />
            <meshStandardMaterial color="#c57441" roughness={0.55} />
            <InkEdges />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <circleGeometry args={[0.09, 18]} />
            <meshStandardMaterial color="#fff8e8" roughness={0.6} />
          </mesh>
          {/* Clock hands */}
          <mesh position={[0, 0.022, 0.044]}>
            <boxGeometry args={[0.012, 0.05, 0.005]} />
            <meshStandardMaterial color="#382518" />
          </mesh>
          <mesh position={[0.022, 0, 0.044]} rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.01, 0.045, 0.005]} />
            <meshStandardMaterial color="#382518" />
          </mesh>
        </group>
      </group>

      {/* ==================== COZY BED ==================== */}
      <group position={[2.22, 0, 1.48]}>
        {/* Wooden bed frame */}
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.52, 0.24, 1.72]} />
          <meshStandardMaterial color="#a86936" roughness={0.76} />
          <InkEdges />
        </mesh>
        {/* Headboard against right wall */}
        <mesh position={[1.22, 0.72, 0]} castShadow>
          <boxGeometry args={[0.14, 1.12, 1.78]} />
          <meshStandardMaterial color="#9c5e2e" roughness={0.76} />
          <InkEdges />
        </mesh>
        {/* Footboard */}
        <mesh position={[-1.22, 0.44, 0]} castShadow>
          <boxGeometry args={[0.12, 0.64, 1.76]} />
          <meshStandardMaterial color="#9c5e2e" roughness={0.76} />
          <InkEdges />
        </mesh>
        {/* Corner posts */}
        {[
          [-1.22, 0.08, -0.82],
          [-1.22, 0.08, 0.82],
          [1.22, 0.08, -0.82],
          [1.22, 0.08, 0.82],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]}>
            <boxGeometry args={[0.12, 0.18, 0.12]} />
            <meshStandardMaterial color="#7e4a22" />
          </mesh>
        ))}
        {/* Cream mattress */}
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.34, 0.26, 1.6]} />
          <meshStandardMaterial color="#fbf2e1" roughness={0.9} />
          <InkEdges color="#5d422c" />
        </mesh>
        {/* Warm ochre/terracotta quilt covering 70% of bed */}
        <mesh position={[-0.36, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.64, 0.22, 1.66]} />
          <meshStandardMaterial color="#e09c5a" roughness={0.92} />
          <InkEdges color="#5c361a" />
        </mesh>
        {/* Folded terracotta throw blanket near footboard */}
        <mesh position={[-0.86, 0.64, 0]} castShadow>
          <boxGeometry args={[0.56, 0.12, 1.7]} />
          <meshStandardMaterial color="#c96e46" roughness={0.9} />
          <InkEdges color="#5c3018" />
        </mesh>
        {/* Two plush cream pillows */}
        {[-0.38, 0.38].map((z, idx) => (
          <mesh
            key={idx}
            position={[0.84, 0.72, z]}
            rotation={[0, idx === 0 ? 0.08 : -0.06, 0.18]}
            scale={[0.85, 0.52, 1.0]}
            castShadow
          >
            <boxGeometry args={[0.56, 0.36, 0.66]} />
            <meshStandardMaterial color="#fff7e6" roughness={0.92} />
            <InkEdges color="#6c4d34" />
          </mesh>
        ))}
      </group>
    </group>
  );
}
