import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Trophy,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/portfolio';
import type { AchievementItem, LightboxState } from '../types/portfolio';

interface TrophyModalOverlayProps {
  visible: boolean;
  selectedId: AchievementItem['id'] | null;
  onSelect: (id: AchievementItem['id'] | null) => void;
  onPrevTrophy: () => void;
  onNextTrophy: () => void;
  onBackToRoom: () => void;
  onOpenProjectInJournal: (projectId: string) => void;
  onOpenLightbox: (state: LightboxState) => void;
}

export function TrophyModalOverlay({
  visible,
  selectedId,
  onSelect,
  onPrevTrophy,
  onNextTrophy,
  onBackToRoom,
  onOpenProjectInJournal,
  onOpenLightbox,
}: TrophyModalOverlayProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (visible && selectedId) {
      closeBtnRef.current?.focus();
    }
  }, [visible, selectedId]);

  if (!visible) return null;

  const selected = selectedId
    ? ACHIEVEMENTS.find((a) => a.id === selectedId) ?? null
    : null;

  return (
    <div className="trophy-overlay" aria-live="polite">
      {/* Left compact summary card when inspecting the full shelf */}
      {!selected && (
        <aside className="trophy-summary-card">
          <div className="trophy-summary-card__head">
            <Trophy size={18} />
            <h2>Achievements</h2>
          </div>

          <div className="trophy-summary-list">
            {ACHIEVEMENTS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="trophy-summary-item"
                onClick={() => onSelect(item.id)}
              >
                <span className="trophy-summary-item__icon" aria-hidden="true">
                  {item.trophyStyle === 'crystal-star' ? (
                    <Award size={16} />
                  ) : (
                    <Trophy size={16} />
                  )}
                </span>
                <span className="trophy-summary-item__body">
                  <strong>{item.title}</strong>
                  <span>
                    {item.placement} · {item.date}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <p className="trophy-summary-hint">
            Click any 3D trophy on the shelf to view event photos & award details.
          </p>

          <button
            type="button"
            className="studio-pill-btn"
            onClick={onBackToRoom}
          >
            <ArrowLeft size={15} />
            Back to Room
          </button>
        </aside>
      )}

      {/* Detailed warm Polaroid floating modal beside the highlighted trophy */}
      {selected && (
        <article
          className="trophy-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.title} award details`}
        >
          <header className="trophy-modal__header">
            <div className="trophy-modal__title-wrap">
              <span className="trophy-modal__badge" aria-hidden="true">
                {selected.trophyStyle === 'crystal-star' ? (
                  <Award size={20} />
                ) : (
                  <Trophy size={20} />
                )}
              </span>
              <div>
                <h2 className="trophy-modal__title">{selected.title}</h2>
                <p className="trophy-modal__subtitle">
                  {selected.date} · {selected.placement}
                </p>
              </div>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              className="trophy-modal__close"
              onClick={() => onSelect(null)}
              aria-label="Close trophy details"
            >
              <X size={18} />
            </button>
          </header>

          {/* Event Photo Gallery styled as taped Polaroids */}
          <div className="trophy-modal__section">
            <div className="trophy-modal__gallery-head">
              <h3>Event Photo Gallery</h3>
              <span>{selected.photos.length} photos · Click to zoom</span>
            </div>

            <div className="polaroid-strip">
              {selected.photos.map((photo, idx) => (
                <button
                  key={photo.src}
                  type="button"
                  className={`polaroid-card polaroid-card--tilt-${idx % 3}`}
                  onClick={() =>
                    onOpenLightbox({
                      photos: selected.photos,
                      index: idx,
                      title: selected.title,
                    })
                  }
                  aria-label={`Zoom photo: ${photo.caption}`}
                >
                  <span className="polaroid-tape" aria-hidden="true" />
                  <div className="polaroid-frame">
                    <img src={photo.src} alt={photo.alt} loading="lazy" />
                    <span className="polaroid-zoom-pill">
                      <Maximize2 size={12} />
                    </span>
                  </div>
                  <span className="polaroid-caption">{photo.caption}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Winning Project Details */}
          <div className="trophy-modal__section">
            <h3>Details</h3>
            <p className="trophy-modal__summary">{selected.summary}</p>

            <div className="trophy-meta-grid">
              <div className="trophy-meta-box">
                <span>Team / Entry</span>
                <strong>{selected.team}</strong>
              </div>
              <div className="trophy-meta-box">
                <span>Tech Stack</span>
                <strong>{selected.techStack.slice(0, 3).join(', ')}</strong>
              </div>
              <div className="trophy-meta-box">
                <span>Recognition</span>
                <strong>{selected.prize}</strong>
              </div>
            </div>
          </div>

          {/* Actions & Trophy Cycling Navigation */}
          <footer className="trophy-modal__footer">
            <div className="trophy-modal__actions">
              {selected.relatedProjectId && (
                <button
                  type="button"
                  className="trophy-action-btn trophy-action-btn--primary"
                  onClick={() => onOpenProjectInJournal(selected.relatedProjectId!)}
                >
                  <BookOpen size={15} />
                  Open in Journal
                </button>
              )}
              {selected.projectUrl && (
                <a
                  href={selected.projectUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="trophy-action-btn trophy-action-btn--secondary"
                >
                  <ExternalLink size={15} />
                  View Project Repo
                </a>
              )}
            </div>

            <div className="trophy-cycle-bar">
              <button
                type="button"
                className="trophy-cycle-btn"
                onClick={onPrevTrophy}
              >
                <ChevronLeft size={16} />
                Previous Trophy
              </button>
              <button
                type="button"
                className="trophy-cycle-btn"
                onClick={onNextTrophy}
              >
                Next Trophy
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                className="trophy-cycle-btn trophy-cycle-btn--close"
                onClick={() => onSelect(null)}
              >
                Close (X)
              </button>
            </div>
          </footer>
        </article>
      )}

      {/* Bottom quick back button when modal is open */}
      {selected && (
        <div className="trophy-floating-back">
          <button
            type="button"
            className="studio-pill-btn"
            onClick={onBackToRoom}
          >
            <ArrowLeft size={15} />
            Back to Room
          </button>
        </div>
      )}
    </div>
  );
}
