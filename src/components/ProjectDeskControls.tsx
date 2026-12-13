import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Maximize2,
} from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import type { LightboxState } from '../types/portfolio';

interface ProjectDeskControlsProps {
  visible: boolean;
  projectIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onJumpTo: (index: number) => void;
  onBackToRoom: () => void;
  onOpenLightbox: (state: LightboxState) => void;
}

export function ProjectDeskControls({
  visible,
  projectIndex,
  onPrev,
  onNext,
  onJumpTo,
  onBackToRoom,
  onOpenLightbox,
}: ProjectDeskControlsProps) {
  if (!visible) return null;

  const project = PROJECTS[projectIndex] ?? PROJECTS[0];

  const handleOpenLightbox = () => {
    onOpenLightbox({
      photos: project.images.map((img) => ({
        src: img.src,
        alt: img.alt,
        caption: img.caption ?? project.caption,
      })),
      index: 0,
      title: project.title,
    });
  };

  return (
    <div className="desk-book-hud" aria-label="Desk sketchbook controls">
      {/* Left screen-edge page flip arrow */}
      <button
        type="button"
        className="journal-side-arrow journal-side-arrow--left"
        onClick={onPrev}
        aria-label="Turn to previous project page"
      >
        <ChevronLeft size={30} strokeWidth={2.5} />
        <span className="journal-side-arrow__label">Prev</span>
      </button>

      {/* Right screen-edge page flip arrow */}
      <button
        type="button"
        className="journal-side-arrow journal-side-arrow--right"
        onClick={onNext}
        aria-label="Turn to next project page"
      >
        <ChevronRight size={30} strokeWidth={2.5} />
        <span className="journal-side-arrow__label">Next</span>
      </button>

      {/* Slim non-blocking bottom dock below the physical 3D book */}
      <div className="desk-book-dock">
        <button
          type="button"
          className="studio-pill-btn"
          onClick={onBackToRoom}
        >
          <ArrowLeft size={15} />
          Back to Room
        </button>

        <div className="desk-book-dock__pager">
          <span className="desk-book-dock__label">
            <strong>{String(projectIndex + 1).padStart(2, '0')}</strong> /{' '}
            {String(PROJECTS.length).padStart(2, '0')} · {project.title}
          </span>
          <div className="desk-book-dock__dots" role="tablist" aria-label="Project pages">
            {PROJECTS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === projectIndex}
                aria-label={`Page ${idx + 1}: ${item.title}`}
                onClick={() => onJumpTo(idx)}
                className={`journal-dot ${idx === projectIndex ? 'journal-dot--active' : ''}`}
                title={item.title}
              />
            ))}
          </div>
        </div>

        <div className="desk-book-dock__actions">
          <button
            type="button"
            className="desk-dock-btn"
            onClick={handleOpenLightbox}
          >
            <Maximize2 size={14} />
            Zoom Photo
          </button>

          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="desk-dock-btn desk-dock-btn--primary"
            >
              <ExternalLink size={14} />
              Live Demo
            </a>
          )}

          {project.codeUrl && (
            <a
              href={project.codeUrl}
              target="_blank"
              rel="noreferrer"
              className="desk-dock-btn desk-dock-btn--secondary"
            >
              <Code2 size={14} />
              View Code
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
