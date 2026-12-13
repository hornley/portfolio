import { useMemo, useState } from 'react';
import { InkEdges } from './InkEdges';
import { RoomTag } from './RoomTag';
import { createCorkTexture } from './textures';
import type { CameraView } from '../types/portfolio';

interface Corkboard3DProps {
  view: CameraView;
  onOpenAbout: () => void;
}

export function Corkboard3D({ view, onOpenAbout }: Corkboard3DProps) {
  const [hovered, setHovered] = useState(false);
  const corkTex = useMemo(() => createCorkTexture(), []);

  const isHome = view === 'home';

  return (
    <group
      position={[3.51, 2.18, -1.35]}
      rotation={[0, -Math.PI / 2, 0]}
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
        onOpenAbout();
      }}
    >
      {/* Wooden outer corkboard frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.92, 1.28, 0.075]} />
        <meshStandardMaterial
          color={hovered && isHome ? '#c7884e' : '#a86b38'}
          emissive={hovered && isHome ? '#ffad42' : '#000000'}
          emissiveIntensity={hovered && isHome ? 0.28 : 0}
          roughness={0.74}
        />
        <InkEdges />
      </mesh>

      {/* Textured cork backing (cleanly proud of outer frame front face at z=0.0375) */}
      <mesh position={[0, 0, 0.042]}>
        <planeGeometry args={[1.74, 1.1]} />
        <meshStandardMaterial map={corkTex} roughness={0.94} />
      </mesh>

      {/* Pinned Cream Note 1: ABOUT ME (top-left) */}
      <group position={[-0.46, 0.16, 0.056]} rotation={[0, 0, 0.04]}>
        <mesh castShadow>
          <boxGeometry args={[0.58, 0.52, 0.012]} />
          <meshStandardMaterial color="#fbf2de" roughness={0.9} />
          <InkEdges color="#6c4d32" />
        </mesh>
        {/* Decorative text lines on 3D paper note */}
        <mesh position={[0, 0.16, 0.008]}>
          <planeGeometry args={[0.36, 0.045]} />
          <meshBasicMaterial color="#3b2618" />
        </mesh>
        {[0.06, -0.01, -0.08, -0.15].map((y, idx) => (
          <mesh key={idx} position={[-0.02, y, 0.008]}>
            <planeGeometry args={[idx === 3 ? 0.28 : 0.42, 0.022]} />
            <meshBasicMaterial color="#7d6148" />
          </mesh>
        ))}
        {/* Red pushpin */}
        <mesh position={[0, 0.22, 0.022]}>
          <sphereGeometry args={[0.026, 10, 10]} />
          <meshStandardMaterial color="#d44b3e" roughness={0.4} />
        </mesh>
      </group>

      {/* Pinned Terminal Sticker (top-center) */}
      <group position={[0.14, 0.24, 0.056]} rotation={[0, 0, -0.08]}>
        <mesh castShadow>
          <boxGeometry args={[0.32, 0.3, 0.012]} />
          <meshStandardMaterial color="#faf6ee" roughness={0.8} />
          <InkEdges color="#4a3728" />
        </mesh>
        <mesh position={[0, 0, 0.008]}>
          <planeGeometry args={[0.26, 0.24]} />
          <meshBasicMaterial color="#252830" />
        </mesh>
        <mesh position={[-0.04, 0.01, 0.01]}>
          <planeGeometry args={[0.09, 0.024]} />
          <meshBasicMaterial color="#f5d08a" />
        </mesh>
        <mesh position={[0, 0.12, 0.02]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshStandardMaterial color="#e6a83c" roughness={0.4} />
        </mesh>
      </group>

      {/* Pinned Polaroid Snapshot (top-right) */}
      <group position={[0.56, 0.25, 0.056]} rotation={[0, 0, 0.07]}>
        <mesh castShadow>
          <boxGeometry args={[0.32, 0.34, 0.012]} />
          <meshStandardMaterial color="#fffaf0" roughness={0.88} />
          <InkEdges color="#5d422a" />
        </mesh>
        <mesh position={[0, 0.03, 0.008]}>
          <planeGeometry args={[0.25, 0.22]} />
          <meshBasicMaterial color="#c9653f" />
        </mesh>
        <mesh position={[0, 0.14, 0.02]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshStandardMaterial color="#4a8db7" roughness={0.4} />
        </mesh>
      </group>

      {/* Enamel Tech Stack Pins (bottom-left / center) */}
      {[
        { pos: [-0.55, -0.28, 0.058] as [number, number, number], color: '#3776ab', rot: -0.08 },
        { pos: [-0.25, -0.24, 0.058] as [number, number, number], color: '#e8b931', rot: 0.06 },
        { pos: [0.02, -0.18, 0.058] as [number, number, number], color: '#38bdf8', rot: -0.05 },
        { pos: [-0.04, -0.37, 0.058] as [number, number, number], color: '#d4563b', rot: 0.12 },
      ].map((pin, idx) => (
        <mesh key={idx} position={pin.pos} rotation={[0, 0, pin.rot]} castShadow>
          <boxGeometry args={[0.18, 0.18, 0.022]} />
          <meshStandardMaterial color={pin.color} roughness={0.35} metalness={0.2} />
          <InkEdges color="#2c1d12" />
        </mesh>
      ))}

      {/* Pinned Cream Note 2: GET IN TOUCH (bottom-right) */}
      <group position={[0.48, -0.22, 0.056]} rotation={[0, 0, -0.04]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.44, 0.012]} />
          <meshStandardMaterial color="#fbf2de" roughness={0.9} />
          <InkEdges color="#6c4d32" />
        </mesh>
        <mesh position={[0, 0.12, 0.008]}>
          <planeGeometry args={[0.38, 0.04]} />
          <meshBasicMaterial color="#3b2618" />
        </mesh>
        {[0.02, -0.06, -0.14].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0.008]}>
            <planeGeometry args={[0.36, 0.024]} />
            <meshBasicMaterial color="#6e533b" />
          </mesh>
        ))}
        <mesh position={[0, 0.18, 0.022]}>
          <sphereGeometry args={[0.024, 10, 10]} />
          <meshStandardMaterial color="#d44b3e" roughness={0.4} />
        </mesh>
      </group>

      {/* Floating ABOUT ME callout tag in HOME view */}
      <RoomTag
        position={[-0.75, 0.48, 0.25]}
        label="ABOUT ME"
        active={hovered}
        visible={isHome}
        onClick={onOpenAbout}
      />
    </group>
  );
}
