import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Lock,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import type { LightboxState, ProjectItem } from '../types/portfolio';

interface ProjectJournalOverlayProps {
  visible: boolean;
  projectIndex: number;
  flipDirection: 'next' | 'prev';
  flipToken: number;
  onPrev: () => void;
  onNext: () => void;
  onJumpTo: (index: number) => void;
  onBackToRoom: () => void;
  onOpenLightbox: (state: LightboxState) => void;
}

export function ProjectJournalOverlay({
  visible,
  projectIndex,
  flipDirection,
  flipToken,
  onPrev,
  onNext,
  onJumpTo,
  onBackToRoom,
  onOpenLightbox,
}: ProjectJournalOverlayProps) {
  const [shownIndex, setShownIndex] = useState(projectIndex);
  const [imageSlot, setImageSlot] = useState(0);
  const [flipping, setFlipping] = useState<'next' | 'prev' | null>(null);
  const [leavingProject, setLeavingProject] = useState<ProjectItem | null>(null);
  const prevIndexRef = useRef(projectIndex);

  useEffect(() => {
    if (projectIndex === prevIndexRef.current && flipToken === 0) {
      setShownIndex(projectIndex);
      return;
    }

    const oldProject = PROJECTS[prevIndexRef.current];
    prevIndexRef.current = projectIndex;
    setLeavingProject(oldProject);
    setFlipping(flipDirection);

    // Swap underlying spread content halfway through the realistic book page turn
    const swapTimer = window.setTimeout(() => {
      setShownIndex(projectIndex);
      setImageSlot(0);
    }, 240);

    const endTimer = window.setTimeout(() => {
      setFlipping(null);
      setLeavingProject(null);
    }, 560);

    return () => {
      window.clearTimeout(swapTimer);
      window.clearTimeout(endTimer);
    };
  }, [projectIndex, flipDirection, flipToken]);

  if (!visible) return null;

  const project = PROJECTS[shownIndex] ?? PROJECTS[0];
  const activeImg = project.images[imageSlot] ?? project.images[0];
  const pageNumber = String(shownIndex + 1).padStart(2, '0');
  const totalPages = String(PROJECTS.length).padStart(2, '0');

  const openProjectLightbox = () => {
    onOpenLightbox({
      photos: project.images.map((img) => ({
        src: img.src,
        alt: img.alt,
        caption: img.caption ?? project.caption,
      })),
      index: imageSlot,
      title: project.title,
    });
  };

  return (
    <div className="journal-stage" role="dialog" aria-label="Projects Sketchbook">
      {/* Left screen-edge arrow button */}
      <button
        type="button"
        className="journal-side-arrow journal-side-arrow--left"
        onClick={onPrev}
        aria-label="Previous project"
      >
        <ChevronLeft size={30} strokeWidth={2.5} />
        <span className="journal-side-arrow__label">Prev</span>
      </button>

      {/* Large zoomed-in open sketchbook spread */}
      <div className="journal-shell">
        <div className="journal-book">
          {/* Leather cover border & stacked page edges */}
          <div className="journal-book__leather" aria-hidden="true" />
          <div className="journal-book__edge-left" aria-hidden="true" />
          <div className="journal-book__edge-right" aria-hidden="true" />
          <div className="journal-book__spine" aria-hidden="true" />
          <div className="journal-book__ribbon" aria-hidden="true" />

          {/* LEFT PAGE: High-res taped project screenshot + caption */}
          <section className="journal-page journal-page--left">
            <div className="journal-page__meta">
              <span className="journal-page__category">{project.category}</span>
              <span className="journal-page__counter">
                Page {pageNumber} / {totalPages}
              </span>
            </div>

            <div className="journal-photo-frame">
              <span className="tape tape--tl" aria-hidden="true" />
              <span className="tape tape--tr" aria-hidden="true" />
              <button
                type="button"
                className="journal-photo-btn"
                onClick={openProjectLightbox}
                aria-label={`Zoom preview of ${project.title}`}
              >
                <img
                  src={activeImg.src}
                  alt={activeImg.alt}
                  className="journal-photo-img"
                />
                <span className="journal-photo-zoom">
                  <Maximize2 size={14} /> Zoom preview
                </span>
              </button>
            </div>

            {project.images.length > 1 && (
              <div className="journal-image-tabs" role="tablist" aria-label="Project views">
                {project.images.map((img, idx) => (
                  <button
                    key={img.src}
                    type="button"
                    role="tab"
                    aria-selected={idx === imageSlot}
                    onClick={() => setImageSlot(idx)}
                    className={`journal-image-tab ${
                      idx === imageSlot ? 'journal-image-tab--active' : ''
                    }`}
                  >
                    {idx === 0 ? 'Primary View' : 'Companion View'}
                  </button>
                ))}
              </div>
            )}

            <p className="journal-caption">{activeImg.caption ?? project.caption}</p>
          </section>

          {/* RIGHT PAGE: Title, description, tech tags, action buttons */}
          <section className="journal-page journal-page--right">
            <div className="journal-page__top">
              <span className="journal-kicker">Project Title</span>
              {project.highlight && (
                <span className="journal-highlight-badge">
                  <Sparkles size={13} />
                  {project.highlight}
                </span>
              )}
            </div>

            <h2 className="journal-title">{project.title}</h2>

            <div className="journal-section">
              <h3 className="journal-label">Description</h3>
              <p className="journal-description">{project.description}</p>
            </div>

            <div className="journal-section">
              <h3 className="journal-label">Tech Stack</h3>
              <ul className="journal-tags" aria-label="Technologies used">
                {project.techStack.map((tag) => (
                  <li key={tag} className="journal-tag">
                    {tag}
                  </li>
                ))}
              </ul>
            </div>

            <div className="journal-actions">
              {project.demoUrl ? (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="journal-btn journal-btn--primary"
                >
                  <ExternalLink size={16} />
                  Try Live Demo
                </a>
              ) : (
                <button
                  type="button"
                  onClick={openProjectLightbox}
                  className="journal-btn journal-btn--primary"
                >
                  <Maximize2 size={16} />
                  Inspect Preview
                </button>
              )}

              {project.codeUrl ? (
                <a
                  href={project.codeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="journal-btn journal-btn--secondary"
                >
                  <Code2 size={16} />
                  View Code
                </a>
              ) : (
                <span className="journal-private-stamp">
                  <Lock size={14} />
                  Source / Private
                </span>
              )}
            </div>
          </section>

          {/* 3D Animated Turning Paper Sheet across the center spine */}
          {flipping && (
            <div
              key={`${flipToken}-${flipping}`}
              className={`journal-turning-sheet journal-turning-sheet--${flipping}`}
              aria-hidden="true"
            >
              <div className="journal-turning-sheet__front">
                {leavingProject && (
                  <div className="journal-turning-sheet__ghost">
                    <span className="journal-turning-sheet__ghost-kicker">
                      {leavingProject.category}
                    </span>
                    <strong>{leavingProject.title}</strong>
                  </div>
                )}
              </div>
              <div className="journal-turning-sheet__back" />
            </div>
          )}
        </div>

        {/* Bottom bar: Back to Room + quick page dots */}
        <div className="journal-footer">
          <button
            type="button"
            className="studio-pill-btn"
            onClick={onBackToRoom}
          >
            <ArrowLeft size={16} />
            Back to Room
          </button>

          <div className="journal-dots" role="tablist" aria-label="Jump to project">
            {PROJECTS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === shownIndex}
                aria-label={`Project ${idx + 1}: ${item.title}`}
                onClick={() => onJumpTo(idx)}
                className={`journal-dot ${idx === shownIndex ? 'journal-dot--active' : ''}`}
                title={item.title}
              />
            ))}
          </div>

          <span className="journal-key-hint">Use ← / → keys or side arrows to turn pages</span>
        </div>
      </div>

      {/* Right screen-edge arrow button */}
      <button
        type="button"
        className="journal-side-arrow journal-side-arrow--right"
        onClick={onNext}
        aria-label="Next project"
      >
        <ChevronRight size={30} strokeWidth={2.5} />
        <span className="journal-side-arrow__label">Next</span>
      </button>
    </div>
  );
}
