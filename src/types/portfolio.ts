export type CameraView = 'home' | 'projects' | 'achievements' | 'about' | 'contact';

export interface ProjectImage {
  src: string;
  previewSrc?: string;
  alt: string;
  caption?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  description: string;
  caption: string;
  techStack: string[];
  images: ProjectImage[];
  demoUrl?: string;
  codeUrl?: string;
  isPrivate?: boolean;
  highlight?: string;
}

export interface AchievementPhoto {
  src: string;
  alt: string;
  caption: string;
}

export interface AchievementItem {
  id: 'hack-it-up' | 'codekada' | 'acm-comp';
  title: string;
  shortLabel: string;
  plaqueText: string;
  date: string;
  isoDate: string;
  placement: string;
  organizer: string;
  projectTitle: string;
  team: string;
  summary: string;
  techStack: string[];
  prize: string;
  trophyStyle: 'gold-cup-tall' | 'gold-cup-wide' | 'crystal-star';
  projectUrl?: string;
  relatedProjectId?: string;
  photos: AchievementPhoto[];
}

export interface SkillPin {
  id: string;
  label: string;
  shortCode: string;
  category: 'Build' | 'Intelligence' | 'Systems';
  color: string;
  textColor: string;
  summary: string;
}

export interface SkillPillar {
  index: string;
  group: string;
  title: string;
  capabilities: string[];
  technologies: string[];
}

export interface LightboxState {
  photos: { src: string; alt: string; caption?: string }[];
  index: number;
  title: string;
}
