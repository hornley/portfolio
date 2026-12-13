import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  FileDown,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Sparkles,
  ZoomOut,
} from 'lucide-react';
import { PROFILE, SKILL_PILLARS, SKILL_PINS } from '../data/portfolio';
import type { CameraView, SkillPin } from '../types/portfolio';

interface CorkboardOverlayProps {
  view: CameraView;
  onFocusAbout: () => void;
  onFocusContact: () => void;
  onBackToRoom: () => void;
}

export function CorkboardOverlay({
  view,
  onFocusAbout,
  onFocusContact,
  onBackToRoom,
}: CorkboardOverlayProps) {
  const [activePin, setActivePin] = useState<SkillPin>(SKILL_PINS[0]);
  const [showPillars, setShowPillars] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'blocked'>('idle');
  const stageRef = useRef<HTMLDivElement>(null);

  const isVisible = view === 'about' || view === 'contact';

  useEffect(() => {
    if (isVisible) {
      stageRef.current?.focus();
    }
  }, [isVisible]);

  if (!isVisible) return null;

  const isContactFocus = view === 'contact';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2200);
      return;
    } catch {
      // Fallback for contexts where Clipboard API writeText is restricted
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
          window.setTimeout(() => setCopyStatus('idle'), 2200);
          return;
        }
      } catch {
        // fall through to blocked status
      }
      setCopyStatus('blocked');
      window.setTimeout(() => setCopyStatus('idle'), 2600);
    }
  };

  return (
    <div
      ref={stageRef}
      tabIndex={-1}
      className={`corkboard-stage ${isContactFocus ? 'corkboard-stage--contact' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="About and Contact Corkboard"
    >
      <div
        className={`corkboard-frame ${isContactFocus ? 'corkboard-frame--zoom-contact' : ''}`}
      >
        <div className="corkboard-surface">
          {/* LEFT COLUMN: About Me Cream Note + Portrait */}
          <article
            className={`cork-note cork-note--about ${
              isContactFocus ? 'cork-note--receded' : ''
            }`}
            role={isContactFocus ? 'button' : undefined}
            tabIndex={isContactFocus ? 0 : undefined}
            aria-label={isContactFocus ? 'Zoom out to full About corkboard' : undefined}
            onClick={() => {
              if (isContactFocus) onFocusAbout();
            }}
            onKeyDown={(e) => {
              if (isContactFocus && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onFocusAbout();
              }
            }}
          >
            <span className="pushpin pushpin--red" aria-hidden="true" />
            <div className="cork-about__top">
              <img
                src={PROFILE.avatar}
                alt={PROFILE.name}
                className="cork-about__avatar"
              />
              <div>
                <span className="cork-note__kicker">ABOUT ME</span>
                <h2 className="cork-about__name">{PROFILE.shortName}</h2>
                <p className="cork-about__meta">
                  <MapPin size={13} />
                  {PROFILE.location} · {PROFILE.education}
                </p>
              </div>
            </div>

            <p className="cork-about__bio">{PROFILE.bio}</p>

            <div className="cork-about__actions">
              <a
                href={PROFILE.resumeUrl}
                download
                className="cork-resume-btn"
              >
                <FileDown size={15} />
                Download Résumé
              </a>
              <button
                type="button"
                className="cork-pillars-toggle"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPillars((v) => !v);
                }}
              >
                <Sparkles size={14} />
                {showPillars ? 'Show Enamel Pins' : 'All Skill Pillars'}
              </button>
            </div>
          </article>

          {/* RIGHT COLUMN: Enamel Tech Pins + Get In Touch Note */}
          <div className="cork-right-col">
            <div
              className={`cork-pins-wrap ${isContactFocus ? 'cork-note--receded' : ''}`}
              onClick={() => {
                if (isContactFocus) onFocusAbout();
              }}
            >
              {!showPillars ? (
                <section className="cork-pins-cluster" aria-label="Tech Stack Pins">
                  <div className="cork-pins-header">
                    <span>TECH STACK PINS</span>
                    <small>Hover or tap a pin</small>
                  </div>

                  <div className="enamel-pin-grid">
                    {SKILL_PINS.map((pin) => {
                      const isActive = activePin.id === pin.id;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          className={`enamel-pin ${isActive ? 'enamel-pin--active' : ''}`}
                          style={{
                            backgroundColor: pin.color,
                            color: pin.textColor,
                          }}
                          onMouseEnter={() => setActivePin(pin)}
                          onFocus={() => setActivePin(pin)}
                          onClick={() => setActivePin(pin)}
                        >
                          <span className="enamel-pin__code">{pin.shortCode}</span>
                          <span className="enamel-pin__name">{pin.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Tooltip sticky strip explaining hovered enamel pin */}
                  <div className="enamel-tooltip">
                    <div className="enamel-tooltip__head">
                      <strong>{activePin.label}</strong>
                      <span>{activePin.category}</span>
                    </div>
                    <p>{activePin.summary}</p>
                  </div>
                </section>
              ) : (
                <section className="cork-pillars-panel" aria-label="Skill Pillars">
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
                </section>
              )}
            </div>

            {/* GET IN TOUCH PINNED CONTACT CARD */}
            <article
              className={`cork-note cork-note--contact ${
                isContactFocus ? 'cork-note--zoomed' : ''
              }`}
              onClick={() => {
                if (!isContactFocus) onFocusContact();
              }}
            >
              <span className="pushpin pushpin--amber" aria-hidden="true" />
              <div className="cork-contact__head">
                <span className="cork-note__kicker">GET IN TOUCH</span>
                {isContactFocus && (
                  <button
                    type="button"
                    className="cork-zoom-out-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFocusAbout();
                    }}
                  >
                    <ZoomOut size={13} />
                    Full Board
                  </button>
                )}
              </div>
              <p className="cork-contact__lead">
                Open to internships, collaborations, and interesting software builds.
              </p>

              <div className="cork-contact-links">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="cork-contact-row"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Github size={17} />
                  <span>GitHub</span>
                  <small>{PROFILE.githubHandle} ↗</small>
                </a>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="cork-contact-row"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Linkedin size={17} />
                  <span>LinkedIn</span>
                  <small>{PROFILE.linkedinHandle} ↗</small>
                </a>

                <div
                  className="cork-contact-email-row"
                  onClick={(e) => e.stopPropagation()}
                >
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="cork-contact-row cork-contact-row--email"
                  >
                    <Mail size={17} />
                    <span>{PROFILE.email}</span>
                  </a>
                  <button
                    type="button"
                    className={`cork-copy-btn ${copyStatus === 'copied' ? 'cork-copy-btn--done' : ''}`}
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                  >
                    {copyStatus === 'copied' ? <Check size={15} /> : <Copy size={15} />}
                    <span>
                      {copyStatus === 'copied'
                        ? 'Copied!'
                        : copyStatus === 'blocked'
                          ? 'Copy blocked'
                          : 'Copy'}
                    </span>
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>

      <div className="corkboard-footer">
        {isContactFocus && (
          <button
            type="button"
            className="studio-pill-btn"
            onClick={onFocusAbout}
          >
            <ZoomOut size={15} />
            Zoom Out to Full Corkboard
          </button>
        )}
        <button type="button" className="studio-pill-btn" onClick={onBackToRoom}>
          <ArrowLeft size={16} />
          Back to Room
        </button>
      </div>
    </div>
  );
}
