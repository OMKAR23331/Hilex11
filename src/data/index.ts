import { Chapter, Flashcard, FrequentQuestion, SubjectId, SubjectMeta } from '../types';
import { physicsChapters } from './physics';
import { physics11Chapters } from './physics11';
import { chemistryChapters } from './chemistry';
import { chemistry11Chapters } from './chemistry11';
import { mathematicsChapters } from './mathematics';
import { mathematics11Chapters } from './mathematics11';
import { HIGH_YIELD_PYQS } from './pyqs';
import { CLASS11_PYQS } from './pyqs11';
import { balanceQuestionOptions } from '../utils/questionQuality';

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'physics',
    name: 'Physics',
    shortName: 'Physics',
    description: 'Mechanics, electromagnetism, optics, and modern physics — focused on symmetry, shortcuts, and units.',
    image: '/src/assets/images/subject_physics_optics_1798631568090.jpg',
    imageAlt: 'Minimalist optical prism, brass caliper, and pendulum spheres representing Physics',
    accentText: 'text-sky-800 dark:text-sky-300',
    accentBar: 'bg-sky-700 dark:bg-sky-400/90',
    accentBgSoft: 'bg-sky-50/70 dark:bg-sky-950/30',
    accentBorder: 'border-sky-200 dark:border-sky-900/50',
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    shortName: 'Chemistry',
    description: 'Physical numericals, coordination exceptions, and high-yield organic mechanisms and lab tests.',
    image: '/src/assets/images/subject_chemistry_molecular_1798631566730.jpg',
    imageAlt: 'Minimalist hexagonal benzene molecular model and volumetric glassware representing Chemistry',
    accentText: 'text-emerald-800 dark:text-emerald-300',
    accentBar: 'bg-emerald-700 dark:bg-emerald-400/90',
    accentBgSoft: 'bg-emerald-50/70 dark:bg-emerald-950/30',
    accentBorder: 'border-emerald-200 dark:border-emerald-900/50',
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    shortName: 'Math',
    description: 'Algebra identities, definite integration tricks, 3D geometry algorithms, conics, and probability.',
    image: '/src/assets/images/subject_mathematics_geometry_1798631568610.jpg',
    imageAlt: 'Minimalist brass compass and hyperboloid conic model representing Mathematics',
    accentText: 'text-amber-800 dark:text-amber-300',
    accentBar: 'bg-amber-700 dark:bg-amber-400/90',
    accentBgSoft: 'bg-amber-50/70 dark:bg-amber-950/30',
    accentBorder: 'border-amber-200 dark:border-amber-900/50',
  },
];

export const SUBJECT_MAP: Record<SubjectId, SubjectMeta> = {
  physics: SUBJECTS[0],
  chemistry: SUBJECTS[1],
  mathematics: SUBJECTS[2],
};

const COMBINED_PYQS: FrequentQuestion[] = [...HIGH_YIELD_PYQS, ...CLASS11_PYQS];

const JEE_SYLLABUS_ORDER: Record<SubjectId, string[]> = {
  physics: [
    // Class 11
    'phy-kinematics',
    'phy-laws-of-motion',
    'phy-work-energy-power',
    'phy-com-momentum',
    'phy-rotational-motion',
    'phy-gravitation',
    'phy-fluids-matter',
    'phy-thermal',
    'phy-shm-waves',
    // Class 12
    'phy-electrostatics',
    'phy-current-electricity',
    'phy-optics',
    'phy-modern-physics',
  ],
  chemistry: [
    // Class 11
    'chem-atomic-structure',
    'chem-periodicity',
    'chem-bonding',
    'chem-thermodynamics',
    'chem-equilibrium',
    'chem-redox',
    'chem-goc',
    'chem-hydrocarbons',
    // Class 12
    'chem-electrochemistry',
    'chem-coordination',
    'chem-organic',
  ],
  mathematics: [
    // Class 11
    'math-trigonometry',
    'math-quadratic',
    'math-complex',
    'math-sequences',
    'math-binomial',
    'math-lines-circles',
    'math-conics',
    'math-limits',
    // Class 11–12 & Class 12
    'math-probability',
    'math-matrices',
    'math-definite-integration',
    'math-vectors-3d',
  ],
};

function orderAndNumberSubject(chapters: Chapter[], subject: SubjectId): Chapter[] {
  const order = JEE_SYLLABUS_ORDER[subject];
  const byId = new Map(chapters.map((c) => [c.id, c]));
  const ordered: Chapter[] = [];

  order.forEach((id) => {
    const ch = byId.get(id);
    if (ch) {
      ordered.push(ch);
      byId.delete(id);
    }
  });

  // Preserve any future unmapped chapters cleanly at the end
  byId.forEach((ch) => ordered.push(ch));

  return ordered.map((chapter, idx) => ({
    ...chapter,
    number: String(idx + 1).padStart(2, '0'),
    faqs: [
      ...COMBINED_PYQS.filter((q) => q.chapterId === chapter.id),
      ...chapter.faqs,
    ].map(balanceQuestionOptions),
  }));
}

export const ALL_CHAPTERS: Chapter[] = [
  ...orderAndNumberSubject([...physicsChapters, ...physics11Chapters], 'physics'),
  ...orderAndNumberSubject([...chemistryChapters, ...chemistry11Chapters], 'chemistry'),
  ...orderAndNumberSubject([...mathematicsChapters, ...mathematics11Chapters], 'mathematics'),
];

export const ALL_BUILTIN_FLASHCARDS: Flashcard[] = ALL_CHAPTERS.flatMap((c) => c.flashcards);

export const ALL_FAQS: FrequentQuestion[] = ALL_CHAPTERS.flatMap((c) => c.faqs);

export const ALL_PYQS: FrequentQuestion[] = COMBINED_PYQS;

export function getChapterById(id: string): Chapter | undefined {
  return ALL_CHAPTERS.find((c) => c.id === id);
}

export function getChaptersBySubject(subject: SubjectId): Chapter[] {
  return ALL_CHAPTERS.filter((c) => c.subject === subject);
}
