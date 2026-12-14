import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { lofiAudio } from './audio/lofiSynth';
import { CorkboardOverlay } from './components/CorkboardOverlay';
import { Mobile2DPortfolio } from './components/Mobile2DPortfolio';
import { PhotoLightbox } from './components/PhotoLightbox';
import { ProjectDeskControls } from './components/ProjectDeskControls';
import { TopNav } from './components/TopNav';
import { TrophyModalOverlay } from './components/TrophyModalOverlay';
import { ACHIEVEMENTS, PROJECTS } from './data/portfolio';
import { useReducedMotion } from './hooks/useReducedMotion';
import type { AchievementItem, CameraView, LightboxState } from './types/portfolio';

const StudioScene = lazy(() =>
  import('./scene/StudioScene').then((module) => ({ default: module.StudioScene })),
);

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

export function App() {
  const [view, setView] = useState<CameraView>('home');
  const [overlayReadyView, setOverlayReadyView] = useState<CameraView>('home');
  const [projectIndex, setProjectIndex] = useState(0);
  const [pageTurnToken, setPageTurnToken] = useState(0);
  const [pageTurnDirection, setPageTurnDirection] = useState<'next' | 'prev'>('next');
  const [selectedAchievementId, setSelectedAchievementId] = useState<
    AchievementItem['id'] | null
  >(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioVolume, setAudioVolume] = useState(() => lofiAudio.getVolume());
  const [webglAvailable] = useState(() => detectWebGL());
  const [mode2D, setMode2D] = useState(() => !webglAvailable || window.innerWidth < 768);
  const reducedMotion = useReducedMotion();

  // Gracefully sync overlays with the 3D camera swoop (never unmount corkboard when toggling About <-> Contact!)
  useEffect(() => {
    if (view === 'home' || mode2D || reducedMotion) {
      setOverlayReadyView(view);
      return;
    }
    const isCorkboardSwitch =
      (view === 'about' || view === 'contact') &&
      (overlayReadyView === 'about' || overlayReadyView === 'contact');
    if (isCorkboardSwitch) {
      setOverlayReadyView(view);
      return;
    }
    const delay = view === 'projects' ? 320 : 240;
    const timer = window.setTimeout(() => {
      setOverlayReadyView(view);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [view, mode2D, overlayReadyView, reducedMotion]);

  const handleNavigate = useCallback((nextView: CameraView) => {
    setView(nextView);
    if (nextView !== 'achievements') {
      setSelectedAchievementId(null);
    }
  }, []);

  const handlePrevProject = useCallback(() => {
    setPageTurnDirection('prev');
    setPageTurnToken((n) => n + 1);
    setProjectIndex((i) => (i - 1 + PROJECTS.length) % PROJECTS.length);
  }, []);

  const handleNextProject = useCallback(() => {
    setPageTurnDirection('next');
    setPageTurnToken((n) => n + 1);
    setProjectIndex((i) => (i + 1) % PROJECTS.length);
  }, []);

  const handleJumpProject = useCallback(
    (targetIdx: number) => {
      if (targetIdx === projectIndex) return;
      setPageTurnDirection(targetIdx > projectIndex ? 'next' : 'prev');
      setPageTurnToken((n) => n + 1);
      setProjectIndex(targetIdx);
    },
    [projectIndex],
  );

  const handleOpenProjectInJournal = useCallback((projectId: string) => {
    const idx = PROJECTS.findIndex((p) => p.id === projectId);
    if (idx >= 0) {
      setProjectIndex(idx);
    }
    setSelectedAchievementId(null);
    setView('projects');
  }, []);

  const cycleTrophy = useCallback((delta: number) => {
    setSelectedAchievementId((curr) => {
      const currentIdx = curr ? ACHIEVEMENTS.findIndex((a) => a.id === curr) : -1;
      const nextIdx =
        currentIdx === -1
          ? delta > 0
            ? 0
            : ACHIEVEMENTS.length - 1
          : (currentIdx + delta + ACHIEVEMENTS.length) % ACHIEVEMENTS.length;
      return ACHIEVEMENTS[nextIdx].id;
    });
  }, []);

  const handleToggleAudio = useCallback(() => {
    const playing = lofiAudio.toggle();
    setAudioPlaying(playing);
  }, []);

  // Stop lo-fi audio cleanly on unmount
  useEffect(() => {
    return () => {
      lofiAudio.stop();
    };
  }, []);

  // Global keyboard navigation: Esc to zoom out, Left/Right to flip pages or cycle trophies/photos
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (event.key === 'Escape') {
        if (lightbox) {
          setLightbox(null);
          return;
        }
        if (selectedAchievementId) {
          setSelectedAchievementId(null);
          return;
        }
        if (view !== 'home') {
          handleNavigate('home');
        }
        return;
      }

      if (event.key === 'ArrowLeft') {
        if (lightbox) {
          setLightbox((prev) =>
            prev
              ? {
                  ...prev,
                  index: (prev.index - 1 + prev.photos.length) % prev.photos.length,
                }
              : null,
          );
          return;
        }
        if (view === 'projects') {
          handlePrevProject();
          return;
        }
        if (view === 'achievements') {
          cycleTrophy(-1);
        }
      }

      if (event.key === 'ArrowRight') {
        if (lightbox) {
          setLightbox((prev) =>
            prev
              ? {
                  ...prev,
                  index: (prev.index + 1) % prev.photos.length,
                }
              : null,
          );
          return;
        }
        if (view === 'projects') {
          handleNextProject();
          return;
        }
        if (view === 'achievements') {
          cycleTrophy(1);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    lightbox,
    selectedAchievementId,
    view,
    handleNavigate,
    handlePrevProject,
    handleNextProject,
    cycleTrophy,
  ]);

  return (
    <div className={`studio-app ${mode2D ? 'studio-app--2d' : ''}`}>
      <TopNav
        view={view}
        mode2D={mode2D}
        audioPlaying={audioPlaying}
        onNavigate={handleNavigate}
        onToggleMode2D={() => {
          if (!webglAvailable) return;
          setMode2D((v) => !v);
        }}
        onToggleAudio={handleToggleAudio}
      />

      {!mode2D && webglAvailable ? (
        <>
          <div className="studio-viewport">
            <Suspense
              fallback={<div className="studio-loading" role="status">Loading studio…</div>}
            >
              <StudioScene
                view={view}
                projectIndex={projectIndex}
                selectedAchievementId={selectedAchievementId}
                pageTurnToken={pageTurnToken}
                pageTurnDirection={pageTurnDirection}
                audioPlaying={audioPlaying}
                reducedMotion={reducedMotion}
                onNavigate={handleNavigate}
                onSelectAchievement={(id) => setSelectedAchievementId(id)}
                onOpenLightbox={setLightbox}
                onToggleAudio={handleToggleAudio}
              />
            </Suspense>
          </div>

          {/* Subtle Home exploration badge */}
          {view === 'home' && (
            <div className="home-hud">
              <div className="home-hud__intro">
                <span className="home-hud__dot" />
                <span>
                  Click the <strong>Sketchbook</strong>, <strong>Trophy Shelf</strong>,{' '}
                  <strong>Corkboard</strong>, or <strong>Studio Speaker</strong> to explore
                </span>
              </div>
            </div>
          )}

          {/* PROJECTS — Pure 3D Book on Desk with Side Page-Flip Arrows & Slim Bottom Dock */}
          <ProjectDeskControls
            visible={view === 'projects'}
            projectIndex={projectIndex}
            onPrev={handlePrevProject}
            onNext={handleNextProject}
            onJumpTo={handleJumpProject}
            onBackToRoom={() => handleNavigate('home')}
            onOpenLightbox={setLightbox}
          />

          {/* ACHIEVEMENTS — Trophy Shelf Summary & Taped Polaroid Floating Modal */}
          <TrophyModalOverlay
            visible={view === 'achievements' && overlayReadyView === 'achievements'}
            selectedId={selectedAchievementId}
            onSelect={setSelectedAchievementId}
            onPrevTrophy={() => cycleTrophy(-1)}
            onNextTrophy={() => cycleTrophy(1)}
            onBackToRoom={() => handleNavigate('home')}
            onOpenProjectInJournal={handleOpenProjectInJournal}
            onOpenLightbox={setLightbox}
          />

          {/* ABOUT & CONTACT — Corkboard Focus Overlay (smoothly zooms onto Contact without closing) */}
          <CorkboardOverlay
            view={
              (view === 'about' || view === 'contact') &&
              (overlayReadyView === 'about' || overlayReadyView === 'contact')
                ? view
                : 'home'
            }
            onFocusAbout={() => handleNavigate('about')}
            onFocusContact={() => handleNavigate('contact')}
            onBackToRoom={() => handleNavigate('home')}
          />
        </>
      ) : (
        <Mobile2DPortfolio
          activeSection={view}
          projectIndex={projectIndex}
          onPrevProject={handlePrevProject}
          onNextProject={handleNextProject}
          onOpenLightbox={setLightbox}
        />
      )}

      {/* Subtle bottom-right ambient lo-fi audio toggle + volume slider */}
      <div className={`audio-control ${audioPlaying ? 'audio-control--playing' : ''}`}>
        <button
          type="button"
          className={`audio-toggle ${audioPlaying ? 'audio-toggle--playing' : ''}`}
          onClick={handleToggleAudio}
          aria-pressed={audioPlaying}
          aria-label={audioPlaying ? 'Mute ambient lo-fi music' : 'Play ambient lo-fi music'}
        >
          {audioPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{audioPlaying ? 'Lo-Fi On' : 'Lo-Fi Off'}</span>
          {audioPlaying && (
            <span className="audio-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
        </button>

        {audioPlaying && (
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={audioVolume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setAudioVolume(v);
              lofiAudio.setVolume(v);
            }}
            className="audio-volume-slider"
            aria-label="Lo-fi music volume"
          />
        )}
      </div>

      {/* Shared Polaroid / Project Preview Lightbox */}
      <PhotoLightbox
        state={lightbox}
        onClose={() => setLightbox(null)}
        onPrev={() =>
          setLightbox((prev) =>
            prev
              ? {
                  ...prev,
                  index: (prev.index - 1 + prev.photos.length) % prev.photos.length,
                }
              : null,
          )
        }
        onNext={() =>
          setLightbox((prev) =>
            prev
              ? {
                  ...prev,
                  index: (prev.index + 1) % prev.photos.length,
                }
              : null,
          )
        }
      />
    </div>
  );
}

export default App;
