import type {
  AchievementItem,
  ProjectItem,
  SkillPillar,
  SkillPin,
} from '../types/portfolio';

export const PROFILE = {
  name: 'Harley Albert Buendia',
  shortName: 'Harley Buendia',
  role: 'Software Developer',
  location: 'Philippines',
  education: 'BS Computer Science · T.I.P. Quezon City',
  bio: 'I build full-stack applications, AI tools, and automations that make everyday tasks easier. Passionate about shipping thoughtful software through personal systems, computer vision, and national hackathons.',
  avatar: './avatars/formal-photo.webp',
  resumeUrl: './HarleyAlbert_Buendia_Resume.pdf',
  email: 'buendiaharley@gmail.com',
  githubUrl: 'https://github.com/hornley',
  githubHandle: 'github.com/hornley',
  linkedinUrl: 'https://www.linkedin.com/in/harley-albert-buendia/',
  linkedinHandle: 'in/harley-albert-buendia',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ayudapay',
    title: 'AyudaPay',
    category: 'Civic Tech / FinTech',
    description:
      'A platform that helps Filipinos discover and apply for government programs, scholarships, and LGU benefits through AI matching, eligibility guidance, and Stellar-based disbursements.',
    caption:
      'Hack-It-UP 2026 Champion build — smart contract aid distribution & AI eligibility verification.',
    techStack: ['Next.js', 'Supabase', 'Azure OpenAI', 'Stellar'],
    images: [
      {
        src: './projects/ayudapay/ayudapay_image.JPG',
        alt: 'AyudaPay project preview',
        caption: 'AyudaPay aid matching & disbursement portal',
      },
    ],
    codeUrl: 'https://github.com/wehyn/ayudamatch',
    highlight: 'Hack-It-UP 2026 Champion',
  },
  {
    id: 'rekado-lens',
    title: 'Rekado Lens',
    category: 'Health Tech / AI',
    description:
      "A web-based ingredient intelligence application that analyzes food, drinks, and beauty products against a user's allergies, dietary preferences, and medical conditions.",
    caption:
      'CodeKada 2025 Champion build — smart ingredient scanner for allergies & personalized health insights.',
    techStack: ['React', 'AI Vision', 'FastAPI', 'TypeScript'],
    images: [
      {
        src: './projects/rekado-lens/rekado_lens_image.png',
        alt: 'Rekado Lens project preview',
        caption: 'Rekado Lens ingredient analysis dashboard',
      },
    ],
    codeUrl: 'https://github.com/hornley/codekada-sci-coders',
    highlight: 'CodeKada 2025 Champion',
  },
  {
    id: 'gesturedeck',
    title: 'GestureDeck',
    category: 'Browser / Presentation',
    description:
      'A browser presentation controller that connects a phone to a presentation workspace with instant slide navigation, connection status, and direct jump-to-slide controls.',
    caption:
      'Live browser workspace synced with a mobile phone remote for frictionless slide presentations.',
    techStack: ['TypeScript', 'React', 'WebSockets', 'PDF.js'],
    images: [
      {
        src: './projects/gesturedeck/gesturedeck_image.webp',
        alt: 'GestureDeck presentation workspace showing a PDF slide and phone presentation controls',
        caption: 'Desktop presentation workspace',
      },
      {
        src: './projects/gesturedeck/gesturedeck-phone-remote.webp',
        alt: 'GestureDeck phone remote showing presenter connection status and slide controls',
        caption: 'Mobile remote controller',
      },
    ],
    demoUrl: 'https://gesturedeck-two.vercel.app/',
    highlight: 'Live Web App',
  },
  {
    id: 'sulatbaybayin',
    title: 'SulatBaybayin',
    category: 'Computer Vision / OCR',
    description:
      'An AI-powered Baybayin recognition system using a custom Faster R-CNN detection and classification pipeline to reconstruct handwritten characters into digital text.',
    caption:
      'End-to-end synthetic dataset generator, Faster R-CNN model training, and OCR sentence reconstruction.',
    techStack: ['PyTorch', 'Faster R-CNN', 'OpenCV', 'Python'],
    images: [
      {
        src: './projects/sulatbaybayin/sulatbaybayin_image.png',
        previewSrc: './projects/sulatbaybayin/sulatbaybayin_preview.webp',
        alt: 'SulatBaybayin project preview',
        caption: 'Handwritten Baybayin detection & OCR pipeline',
      },
    ],
    codeUrl: 'https://github.com/hornley/sulatbaybayin',
  },
  {
    id: 'sora',
    title: 'Sora',
    category: 'AI Assistant / Systems',
    description:
      'A self-hosted personal AI assistant that improves my daily routines with automated email briefings, task management, text and voice conversations, and delegated research agents.',
    caption:
      'Self-hosted daily companion running voice, briefings, and autonomous research workflows.',
    techStack: ['Python', 'LLMs', 'Voice AI', 'Agent Systems'],
    images: [
      {
        src: './projects/sora/sora_image.png',
        alt: 'Sora project preview',
        caption: 'Sora personal AI assistant interface',
      },
    ],
    isPrivate: true,
  },
  {
    id: 'zeni',
    title: 'Zeni',
    category: 'Finance / Full-stack',
    description:
      'A private, self-hosted finance tracker with a quiet API-first ledger for accounts, transactions, categories, settlements, profiles, reports, and multi-user local data.',
    caption:
      'Calm API-first personal finance ledger built for clean multi-user reporting and local ownership.',
    techStack: ['TypeScript', 'React', 'FastAPI', 'SQLite'],
    images: [
      {
        src: './projects/zeni/zeni_image.png',
        alt: 'Zeni project preview',
        caption: 'Zeni finance ledger & reporting view',
      },
    ],
    isPrivate: true,
  },
  {
    id: 'kairo',
    title: 'Kairo',
    category: 'Information / Automation',
    description:
      'A local-first personal information aggregation service with a read-only API that collects Gmail and Canvas signals, stores normalized records, and produces source-linked daily briefs.',
    caption:
      'Automated daily signal aggregator turning inbox and academic updates into source-linked briefs.',
    techStack: ['Python', 'FastAPI', 'SQLite', 'Automation'],
    images: [
      {
        src: './projects/kairo/kairo_image.png',
        alt: 'Kairo project preview',
        caption: 'Kairo daily brief & signal feed',
      },
    ],
    isPrivate: true,
  },
  {
    id: 'near-but-far',
    title: 'Near But Far',
    category: 'macOS / iPhone',
    description:
      'A native macOS and iPhone proximity companion with QR pairing and BLE presence detection that responds smoothly as you step away from or return to your Mac.',
    caption:
      'Native Apple ecosystem companion pairing macOS lock-screen prompts with iPhone BLE signal strength.',
    techStack: ['Swift', 'SwiftUI', 'CoreBluetooth', 'macOS / iOS'],
    images: [
      {
        src: './projects/near-but-far/near-but-far-mac.webp',
        alt: 'Mac screen showing the time, date, and a lock-screen return prompt',
        caption: 'macOS proximity lock-screen prompt',
      },
      {
        src: './projects/near-but-far/near-but-far-iphone.webp',
        alt: 'Near But Far iPhone screen showing Nearby and signal strength',
        caption: 'iPhone BLE presence indicator',
      },
    ],
    codeUrl: 'https://github.com/hornley/near-but-far',
  },
  {
    id: 'devcompanion',
    title: 'DevCompanion',
    category: 'Developer Tools / iOS',
    description:
      'A private developer workspace with an iPhone app, self-hosted sync for projects, tasks, references, T3, and GitHub, plus a resilient offline cache.',
    caption:
      'macOS menu bar sync daemon paired with a mobile developer companion for threads and tasks.',
    techStack: ['SwiftUI', 'macOS Menu Bar', 'Self-Hosted Sync', 'GitHub'],
    images: [
      {
        src: './projects/devcompanion/devcompanion-menu.webp',
        alt: 'DevCompanion Mac menu app showing sync status and recent T3 threads',
        caption: 'macOS menu bar sync status',
      },
      {
        src: './projects/devcompanion/devcompanion-iphone.webp',
        alt: 'DevCompanion iPhone app showing Projects and thread lists',
        caption: 'iPhone workspace & thread tracker',
      },
    ],
    isPrivate: true,
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'hack-it-up',
    title: 'Hack-It-UP 2026',
    shortLabel: 'HACK-IT-UP',
    plaqueText: 'CHAMPION 2026',
    date: 'May 16, 2026',
    isoDate: '2026-05-16',
    placement: '1st Place Overall · Champion',
    organizer: 'UP Society of Computer Scientists (UP SoComSci)',
    projectTitle: 'AyudaPay Stellar',
    team: 'AyudaPay Stellar Team',
    summary:
      'Won Hack-It-UP 2026, a national 48-hour FinTech-focused hackathon organized by UP SoComSci. Built AyudaPay Stellar — a blockchain-enabled civic aid distribution platform with smart contracts, AI document verification, and instant Stellar disbursements.',
    techStack: ['Next.js', 'Supabase', 'Azure OpenAI', 'Stellar'],
    prize: 'Champion Trophy & Grand Prize',
    trophyStyle: 'gold-cup-tall',
    projectUrl: 'https://github.com/wehyn/ayudamatch',
    relatedProjectId: 'ayudapay',
    photos: [
      {
        src: './achievements/optimized/hack-it-up/photo_5.jpg',
        alt: 'Hack-It-UP 2026 winning team',
        caption: 'Hack-It-UP 2026 Champions',
      },
      {
        src: './achievements/optimized/hack-it-up/photo_4.jpg',
        alt: 'Hack-It-UP awards',
        caption: 'Grand Prize & Awards',
      },
      {
        src: './achievements/optimized/hack-it-up/focal_photo.jpg',
        alt: 'AyudaPay project preview',
        caption: 'AyudaPay Stellar Demo',
      },
      {
        src: './achievements/optimized/hack-it-up/photo_3.jpg',
        alt: 'Team selfie at the venue',
        caption: 'Team at the Hackathon',
      },
      {
        src: './achievements/optimized/hack-it-up/photo_2.jpg',
        alt: 'Hackathon venue',
        caption: '48-Hour Sprint Venue',
      },
      {
        src: './achievements/optimized/hack-it-up/photo_1.jpg',
        alt: 'Two teammates at the train station',
        caption: 'En Route to Hack-It-UP',
      },
    ],
  },
  {
    id: 'codekada',
    title: 'CodeKada 2025',
    shortLabel: 'CODEKADA',
    plaqueText: 'CHAMPION 2025',
    date: 'November 12, 2025',
    isoDate: '2025-11-12',
    placement: '1st Place Overall · Champion',
    organizer: 'DevKada Community',
    projectTitle: 'Rekado Lens',
    team: 'School Representative Team (Sci-Coders)',
    summary:
      'Represented the school with Team Sci-Coders and won Champion at CodeKada 2025. Built Rekado Lens, an AI-powered smart ingredient scanner for food, beverages, and beauty products that flags allergens, additives, and health risks.',
    techStack: ['React', 'FastAPI', 'AI Vision', 'TypeScript'],
    prize: 'Champion Trophy & Recognition',
    trophyStyle: 'gold-cup-wide',
    projectUrl: 'https://github.com/hornley/codekada-sci-coders',
    relatedProjectId: 'rekado-lens',
    photos: [
      {
        src: './achievements/optimized/codekada/photo_5.jpg',
        alt: 'CodeKada 2025 winning team',
        caption: 'CodeKada 2025 Champions',
      },
      {
        src: './achievements/optimized/codekada/focal_photo.jpg',
        alt: 'Sci-Coders certificate of recognition',
        caption: 'Sci-Coders Certificate',
      },
      {
        src: './achievements/optimized/codekada/photo_4.jpg',
        alt: 'Rekado Lens on a laptop',
        caption: 'Rekado Lens Live Demo',
      },
      {
        src: './achievements/optimized/codekada/photo_3.jpg',
        alt: 'Team working on laptops',
        caption: 'Building Together',
      },
      {
        src: './achievements/optimized/codekada/photo_2.jpg',
        alt: 'Pizza and coffee break',
        caption: 'Fueling Up Mid-Sprint',
      },
      {
        src: './achievements/optimized/codekada/photo_1.jpg',
        alt: 'Coding workspace',
        caption: 'Hackathon Workspace',
      },
    ],
  },
  {
    id: 'acm-comp',
    title: 'Code Relay Competition',
    shortLabel: 'CODE RELAY',
    plaqueText: 'CHAMPION 2024',
    date: 'November 29, 2024',
    isoDate: '2024-11-29',
    placement: '1st Place · Champion',
    organizer: 'ACM Student Organization',
    projectTitle: 'Algorithmic Relay Challenge',
    team: 'Team M.J.P.T.B.',
    summary:
      'Clinched 1st Place at the ACM Organization Code Relay Competition with Team M.J.P.T.B., solving timed algorithmic and data-structures programming problems through rapid relay handoffs under pressure.',
    techStack: ['Algorithms', 'Data Structures', 'Python', 'Problem Solving'],
    prize: '1st Place Certificate & Award',
    trophyStyle: 'crystal-star',
    photos: [
      {
        src: './achievements/optimized/acm-comp/photo_2.jpg',
        alt: 'Code Relay Competition winning team',
        caption: 'Team M.J.P.T.B. Champions',
      },
      {
        src: './achievements/optimized/acm-comp/focal_photo.jpg',
        alt: 'First place certificate',
        caption: '1st Place Certificate',
      },
      {
        src: './achievements/optimized/acm-comp/photo_1.jpg',
        alt: 'Code Relay award ceremony',
        caption: 'ACM Award Ceremony',
      },
    ],
  },
];

export const SKILL_PILLARS: SkillPillar[] = [
  {
    index: '01',
    group: 'Build',
    title: 'Software Development',
    capabilities: ['Full-stack', 'APIs', 'Databases', 'Software Architecture'],
    technologies: ['Python', 'TypeScript', 'React', 'FastAPI', 'Flask', 'PostgreSQL', 'SQLite'],
  },
  {
    index: '02',
    group: 'Intelligence',
    title: 'AI & Computer Vision',
    capabilities: ['AI', 'Machine Learning', 'Computer Vision', 'AI Agents'],
    technologies: ['PyTorch', 'OpenCV', 'YOLO', 'LLMs', 'RAG', 'Agent Systems'],
  },
  {
    index: '03',
    group: 'Systems',
    title: 'Infrastructure & Automation',
    capabilities: ['Infrastructure', 'Automation', 'Networking', 'Self-hosting'],
    technologies: ['Linux', 'Docker', 'Tailscale', 'Ollama', 'MCP', 'Homelab'],
  },
];

export const SKILL_PINS: SkillPin[] = [
  {
    id: 'python',
    label: 'Python',
    shortCode: 'Py',
    category: 'Build',
    color: '#3776ab',
    textColor: '#ffd43b',
    summary: 'Primary backend, AI pipelines, automation scripts, FastAPI & Flask services.',
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    shortCode: 'TS',
    category: 'Build',
    color: '#e8b931',
    textColor: '#2d2116',
    summary: 'Type-safe full-stack web apps, React UIs, and API clients.',
  },
  {
    id: 'react',
    label: 'React',
    shortCode: 'Re',
    category: 'Build',
    color: '#38bdf8',
    textColor: '#0f2940',
    summary: 'Interactive web interfaces, Next.js apps, and 3D experiences with R3F.',
  },
  {
    id: 'pytorch',
    label: 'PyTorch & CV',
    shortCode: 'AI',
    category: 'Intelligence',
    color: '#d95d39',
    textColor: '#fff7ed',
    summary: 'Faster R-CNN, YOLO, OpenCV computer vision pipelines, LLMs & RAG agents.',
  },
  {
    id: 'terminal',
    label: 'Linux & Homelab',
    shortCode: '>_',
    category: 'Systems',
    color: '#2b2520',
    textColor: '#f5d08a',
    summary: 'Self-hosted infrastructure with Linux, Docker, Tailscale, Ollama & MCP.',
  },
  {
    id: 'postgres',
    label: 'SQL & Databases',
    shortCode: 'DB',
    category: 'Build',
    color: '#5b7c99',
    textColor: '#fffbf2',
    summary: 'Relational schema design, PostgreSQL, Supabase, and local-first SQLite.',
  },
  {
    id: 'docker',
    label: 'Docker & Sync',
    shortCode: 'Dk',
    category: 'Systems',
    color: '#2d7ea6',
    textColor: '#ffffff',
    summary: 'Containerized personal services, self-hosted assistants, and automation.',
  },
  {
    id: 'git',
    label: 'Git & Shipping',
    shortCode: 'Gt',
    category: 'Systems',
    color: '#c84b31',
    textColor: '#fff8ee',
    summary: 'Fast collaborative workflows across hackathon sprints and solo builds.',
  },
];
