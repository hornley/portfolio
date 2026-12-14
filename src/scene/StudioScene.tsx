import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import type { AchievementItem, CameraView, LightboxState } from '../types/portfolio';
import { CameraRig } from './CameraRig';
import { Corkboard3D } from './Corkboard3D';
import { ProjectJournal3D } from './ProjectJournal3D';
import { RoomEnvironment } from './RoomEnvironment';
import { TrophyShelf3D } from './TrophyShelf3D';

interface StudioSceneProps {
  view: CameraView;
  projectIndex: number;
  selectedAchievementId: AchievementItem['id'] | null;
  pageTurnToken: number;
  pageTurnDirection: 'next' | 'prev';
  audioPlaying: boolean;
  reducedMotion: boolean;
  onNavigate: (view: CameraView) => void;
  onSelectAchievement: (id: AchievementItem['id']) => void;
  onOpenLightbox: (state: LightboxState) => void;
  onToggleAudio: () => void;
}

export function StudioScene({
  view,
  projectIndex,
  selectedAchievementId,
  pageTurnToken,
  pageTurnDirection,
  audioPlaying,
  reducedMotion,
  onNavigate,
  onSelectAchievement,
  onOpenLightbox,
  onToggleAudio,
}: StudioSceneProps) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
        powerPreference: 'high-performance',
      }}
      camera={{ position: [-4.45, 4.18, 4.82], fov: 42, near: 0.1, far: 45 }}
      className="studio-canvas"
    >
      {/* Warm cream afternoon atmosphere */}
      <color attach="background" args={['#f3e3c6']} />
      <fog attach="fog" args={['#f3e3c6', 14, 28]} />

      {/* Warm illustrated studio lighting rig */}
      <hemisphereLight args={['#fff5df', '#c4834c', 1.15]} />
      <ambientLight intensity={0.32} color="#ffebd0" />

      {/* Primary golden sunlight streaming from the right window */}
      <directionalLight
        position={[7.5, 6.2, 2.2]}
        intensity={1.75}
        color="#ffe6b5"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-5.5}
      />

      {/* Soft cool-cream bounce fill from front-left so shadows stay cozy, never muddy */}
      <directionalLight position={[-5.5, 4.5, 5]} intensity={0.42} color="#fff1dc" />

      {/* Warm amber desk lamp pool light */}
      <pointLight
        position={[-2.42, 1.38, -2.28]}
        intensity={1.65}
        distance={3.6}
        decay={2}
        color="#ffaa4c"
      />

      {/* Gentle warm fairy-light wash over trophy shelf */}
      <pointLight
        position={[-0.45, 3.1, -2.2]}
        intensity={1.25}
        distance={4.8}
        decay={2}
        color="#ffd27a"
      />

      {/* Warm reading fill light over the open 3D book when reading projects */}
      {view === 'projects' && (
        <pointLight
          position={[-1.78, 1.92, -1.68]}
          intensity={1.35}
          distance={2.6}
          decay={2}
          color="#fff4de"
        />
      )}

      <Suspense fallback={null}>
        <RoomEnvironment
          view={view}
          audioPlaying={audioPlaying}
          reducedMotion={reducedMotion}
          onToggleAudio={onToggleAudio}
        />
        <ProjectJournal3D
          view={view}
          projectIndex={projectIndex}
          pageTurnToken={pageTurnToken}
          pageTurnDirection={pageTurnDirection}
          reducedMotion={reducedMotion}
          onOpenProjects={() => onNavigate('projects')}
          onOpenLightbox={onOpenLightbox}
        />
        <TrophyShelf3D
          view={view}
          selectedAchievementId={selectedAchievementId}
          reducedMotion={reducedMotion}
          onOpenAchievements={() => onNavigate('achievements')}
          onSelectAchievement={onSelectAchievement}
        />
        <Corkboard3D view={view} onOpenAbout={() => onNavigate('about')} />

        {/* Subtle golden sunlit dust motes drifting near window & trophy shelf */}
        {!reducedMotion && (
          <Sparkles
            position={[2.0, 2.1, 0.9]}
            scale={[2.4, 2.2, 2.2]}
            count={26}
            size={1.8}
            speed={0.22}
            opacity={0.42}
            color="#ffe7a8"
          />
        )}
        {!reducedMotion && view === 'achievements' && (
          <Sparkles
            position={[-0.48, 2.7, -2.6]}
            scale={[2.8, 0.9, 0.6]}
            count={22}
            size={2.2}
            speed={0.35}
            opacity={0.65}
            color="#ffd166"
          />
        )}
      </Suspense>

      <CameraRig
        view={view}
        selectedAchievementId={selectedAchievementId}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
