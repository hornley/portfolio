import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { LightboxState } from '../types/portfolio';

interface PhotoLightboxProps {
  state: LightboxState | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function PhotoLightbox({
  state,
  onClose,
  onPrev,
  onNext,
}: PhotoLightboxProps) {
  if (!state) return null;

  const photo = state.photos[state.index] ?? state.photos[0];
  const hasMultiple = state.photos.length > 1;

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${state.title} photo viewer`}
      onClick={onClose}
    >
      <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label="Close photo viewer"
        >
          <X size={20} />
        </button>

        <div className="lightbox-image-wrap">
          {hasMultiple && (
            <button
              type="button"
              className="lightbox-arrow lightbox-arrow--left"
              onClick={onPrev}
              aria-label="Previous photo"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          <img src={photo.src} alt={photo.alt} className="lightbox-img" />

          {hasMultiple && (
            <button
              type="button"
              className="lightbox-arrow lightbox-arrow--right"
              onClick={onNext}
              aria-label="Next photo"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>

        <div className="lightbox-caption-bar">
          <div>
            <strong>{state.title}</strong>
            {photo.caption && <span> — {photo.caption}</span>}
          </div>
          {hasMultiple && (
            <span className="lightbox-counter">
              {state.index + 1} / {state.photos.length}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
