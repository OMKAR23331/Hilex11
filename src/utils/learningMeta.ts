import { ChapterStageKey, MistakeCategory } from '../types';

export interface MistakeCategoryMeta {
  id: MistakeCategory;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
}

export const MISTAKE_CATEGORIES: MistakeCategoryMeta[] = [
  {
    id: 'conceptual',
    label: 'Conceptual mistake',
    shortLabel: 'Conceptual',
    description: 'Misunderstood the underlying principle, law, or theorem.',
    badgeClass:
      'text-sky-800 dark:text-sky-300 border-sky-300/70 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/35',
  },
  {
    id: 'calculation',
    label: 'Calculation mistake',
    shortLabel: 'Calculation',
    description: 'Sign error, arithmetic slip, unit conversion, or algebra error.',
    badgeClass:
      'text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/35',
  },
  {
    id: 'formula',
    label: 'Formula forgotten',
    shortLabel: 'Formula',
    description: 'Could not recall the exact identity, constant, or condition.',
    badgeClass:
      'text-violet-800 dark:text-violet-300 border-violet-300/70 dark:border-violet-800/70 bg-violet-50/70 dark:bg-violet-950/35',
  },
  {
    id: 'silly',
    label: 'Silly mistake',
    shortLabel: 'Silly',
    description: 'Rushed, marked the wrong option, or skipped a final step.',
    badgeClass:
      'text-rose-800 dark:text-rose-300 border-rose-300/70 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35',
  },
  {
    id: 'misinterpretation',
    label: 'Misinterpretation of question',
    shortLabel: 'Misread',
    description: 'Missed a constraint (e.g. "NOT", "at rest", unit, or range).',
    badgeClass:
      'text-orange-800 dark:text-orange-300 border-orange-300/70 dark:border-orange-800/70 bg-orange-50/70 dark:bg-orange-950/35',
  },
];

export const MISTAKE_CATEGORY_MAP: Record<MistakeCategory, MistakeCategoryMeta> = {
  conceptual: MISTAKE_CATEGORIES[0],
  calculation: MISTAKE_CATEGORIES[1],
  formula: MISTAKE_CATEGORIES[2],
  silly: MISTAKE_CATEGORIES[3],
  misinterpretation: MISTAKE_CATEGORIES[4],
};

export interface ChapterStageMeta {
  key: ChapterStageKey;
  label: string;
  shortLabel: string;
  group: 'Foundation' | 'Practice' | 'Revision';
}

export const CHAPTER_STAGES: ChapterStageMeta[] = [
  { key: 'theory', label: 'Theory completed', shortLabel: 'Theory', group: 'Foundation' },
  { key: 'shortNotes', label: 'Short notes prepared', shortLabel: 'Notes', group: 'Foundation' },
  { key: 'basicQuestions', label: 'Basic questions completed', shortLabel: 'Basic Qs', group: 'Foundation' },
  { key: 'mainPractice', label: 'JEE Main-level practice completed', shortLabel: 'Main', group: 'Practice' },
  { key: 'advancedPractice', label: 'JEE Advanced-level practice completed', shortLabel: 'Advanced', group: 'Practice' },
  { key: 'pyqs', label: 'PYQs completed', shortLabel: 'PYQs', group: 'Practice' },
  { key: 'revision1', label: 'First revision completed', shortLabel: 'Rev 1', group: 'Revision' },
  { key: 'revision2', label: 'Second revision completed', shortLabel: 'Rev 2', group: 'Revision' },
  { key: 'chapterTest', label: 'Chapter test completed', shortLabel: 'Test', group: 'Revision' },
];
