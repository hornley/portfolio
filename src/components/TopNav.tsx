import { Box, LayoutGrid } from 'lucide-react';
import type { CameraView } from '../types/portfolio';

interface TopNavProps {
  view: CameraView;
  mode2D: boolean;
  onNavigate: (view: CameraView) => void;
  onToggleMode2D: () => void;
}

const NAV_ITEMS: { id: CameraView; label: string }[] = [
  { id: 'home', label: 'HOME' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'achievements', label: 'ACHIEVEMENTS' },
  { id: 'about', label: 'ABOUT' },
  { id: 'contact', label: 'CONTACT' },
];

export function TopNav({
  view,
  mode2D,
  onNavigate,
  onToggleMode2D,
}: TopNavProps) {
  return (
    <header className="top-nav" role="banner">
      <button
        type="button"
        className="top-nav__brand"
        onClick={() => onNavigate('home')}
        aria-label="Harley Buendia — Return to studio overview"
      >
        <span className="top-nav__monogram" aria-hidden="true">
          HB
        </span>
        <span className="top-nav__name">Harley Buendia</span>
      </button>

      <nav className="top-nav__links" aria-label="Portfolio sections">
        {NAV_ITEMS.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`top-nav__btn ${active ? 'top-nav__btn--active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        className="top-nav__mode-btn"
        onClick={onToggleMode2D}
        title={mode2D ? 'Switch to Interactive 3D Studio' : 'Switch to Accessible 2D Card View'}
      >
        {mode2D ? <Box size={15} /> : <LayoutGrid size={15} />}
        <span>{mode2D ? '3D Room' : '2D View'}</span>
      </button>
    </header>
  );
}
