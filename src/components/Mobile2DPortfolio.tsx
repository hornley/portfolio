import { useState } from 'react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FileDown,
  Github,
  Linkedin,
  Lock,
  Mail,
  Maximize2,
  Trophy,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  PROFILE,
  PROJECTS,
  SKILL_PILLARS,
} from '../data/portfolio';
import type { CameraView, LightboxState } from '../types/portfolio';

interface Mobile2DPortfolioProps {
  activeSection: CameraView;
  projectIndex: number;
  onPrevProject: () => void;
  onNextProject: () => void;
  onOpenLightbox: (state: LightboxState) => void;
}

export function Mobile2DPortfolio({
  activeSection,
  projectIndex,
  onPrevProject,
  onNextProject,
  onOpenLightbox,
}: Mobile2DPortfolioProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'blocked'>('idle');
  const project = PROJECTS[projectIndex] ?? PROJECTS[0];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2000);
      return;
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = PROFILE.email;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) {
          setCopyStatus('copied');
          window.setTimeout(() => setCopyStatus('idle'), 2000);
          return;
        }
      } catch {
        // fall through
      }
      setCopyStatus('blocked');
      window.setTimeout(() => setCopyStatus('idle'), 2600);
    }
  };

  return (
    <main className="fallback-2d">
      {/* HOME / PROFILE CARD */}
      {(activeSection === 'home' || activeSection === 'about') && (
        <section className="f2d-card f2d-hero">
          <img src={PROFILE.avatar} alt={PROFILE.name} className="f2d-avatar" />
          <div>
            <span className="f2d-kicker">{PROFILE.role} · {PROFILE.location}</span>
            <h1>{PROFILE.name}</h1>
            <p>{PROFILE.bio}</p>
            <div className="f2d-actions">
              <a href={PROFILE.resumeUrl} download className="journal-btn journal-btn--primary">
                <FileDown size={15} />
                Download Résumé
              </a>
            </div>
          </div>
        </section>
      )}

      {/* PROJECTS JOURNAL PAGER */}
      {(activeSection === 'home' || activeSection === 'projects') && (
        <section className="f2d-card">
          <div className="f2d-section-head">
            <div>
              <span className="f2d-kicker">OPEN SKETCHBOOK</span>
              <h2>Projects ({String(projectIndex + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')})</h2>
            </div>
            <div className="f2d-pager-btns">
              <button type="button" onClick={onPrevProject} aria-label="Previous project">
                <ChevronLeft size={18} />
              </button>
              <button type="button" onClick={onNextProject} aria-label="Next project">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="f2d-project-layout">
            <button
              type="button"
              className="f2d-project-img-btn"
              onClick={() =>
                onOpenLightbox({
                  photos: project.images.map((i) => ({
                    src: i.src,
                    alt: i.alt,
                    caption: i.caption ?? project.caption,
                  })),
                  index: 0,
                  title: project.title,
                })
              }
            >
              <img
                src={project.images[0].previewSrc ?? project.images[0].src}
                alt={project.images[0].alt}
                decoding="async"
              />
              <span><Maximize2 size={13} /> Zoom</span>
            </button>

            <div className="f2d-project-body">
              <span className="f2d-category">{project.category}</span>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <ul className="journal-tags">
                {project.techStack.map((t) => (
                  <li key={t} className="journal-tag">{t}</li>
                ))}
              </ul>
              <div className="journal-actions">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="journal-btn journal-btn--primary"
                  >
                    <ExternalLink size={15} /> Try Live Demo
                  </a>
                )}
                {project.codeUrl ? (
                  <a
                    href={project.codeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="journal-btn journal-btn--secondary"
                  >
                    <Code2 size={15} /> View Code
                  </a>
                ) : (
                  <span className="journal-private-stamp">
                    <Lock size={14} /> Source / Private
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ACHIEVEMENTS TROPHY SHELF */}
      {(activeSection === 'home' || activeSection === 'achievements') && (
        <section className="f2d-card">
          <span className="f2d-kicker">TROPHY SHELF</span>
          <h2>Achievements</h2>
          <div className="f2d-achievements-grid">
            {ACHIEVEMENTS.map((item) => (
              <article key={item.id} className="f2d-trophy-card">
                <div className="f2d-trophy-head">
                  {item.trophyStyle === 'crystal-star' ? (
                    <Award size={18} />
                  ) : (
                    <Trophy size={18} />
                  )}
                  <div>
                    <h3>{item.title}</h3>
                    <span>{item.date} · {item.placement}</span>
                  </div>
                </div>
                <p>{item.summary}</p>
                <div className="polaroid-strip">
                  {item.photos.slice(0, 3).map((photo, idx) => (
                    <button
                      key={photo.src}
                      type="button"
                      className={`polaroid-card polaroid-card--tilt-${idx % 3}`}
                      onClick={() =>
                        onOpenLightbox({
                          photos: item.photos,
                          index: idx,
                          title: item.title,
                        })
                      }
                    >
                      <div className="polaroid-frame">
                        <img src={photo.src} alt={photo.alt} loading="lazy" />
                      </div>
                      <span className="polaroid-caption">{photo.caption}</span>
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* SKILLS & CONTACT */}
      {(activeSection === 'home' || activeSection === 'about' || activeSection === 'contact') && (
        <section className="f2d-card">
          <span className="f2d-kicker">CORKBOARD</span>
          <h2>Skills & Contact</h2>
          <div className="f2d-skills-grid">
            {SKILL_PILLARS.map((pillar) => (
              <div key={pillar.index} className="cork-pillar-card">
                <span className="cork-pillar-card__idx">
                  {pillar.index} / {pillar.group}
                </span>
                <h4>{pillar.title}</h4>
                <div className="cork-pillar-tags">
                  {pillar.technologies.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="f2d-contact-row">
            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="cork-contact-row">
              <Github size={16} /> GitHub ↗
            </a>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="cork-contact-row">
              <Linkedin size={16} /> LinkedIn ↗
            </a>
            <button
              type="button"
              className={`cork-copy-btn ${copyStatus === 'copied' ? 'cork-copy-btn--done' : ''}`}
              onClick={handleCopyEmail}
            >
              {copyStatus === 'copied' ? <Check size={15} /> : <Copy size={15} />}
              <span>
                {copyStatus === 'copied'
                  ? 'Email Copied!'
                  : copyStatus === 'blocked'
                    ? 'Copy blocked'
                    : PROFILE.email}
              </span>
            </button>
            <a href={`mailto:${PROFILE.email}`} className="cork-contact-row">
              <Mail size={16} /> Email Me
            </a>
          </div>
        </section>
      )}
    </main>
  );
}
