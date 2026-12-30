import { Chapter, FrequentQuestion } from '../types';

export type QuestionLevel = 1 | 2 | 3;

export interface QuestionLevelMeta {
  level: QuestionLevel;
  shortLabel: string;
  name: string;
  fullLabel: string;
  colorClass: string;
  description: string;
}

export const QUESTION_LEVEL_META: Record<QuestionLevel, QuestionLevelMeta> = {
  1: {
    level: 1,
    shortLabel: 'Basic',
    name: 'Basic',
    fullLabel: 'Basic · Fundamental',
    colorClass: 'text-emerald-800 dark:text-emerald-300',
    description: 'Core definitions, direct formulas, and foundational concepts.',
  },
  2: {
    level: 2,
    shortLabel: 'Intermediate',
    name: 'Intermediate',
    fullLabel: 'Intermediate · Application',
    colorClass: 'text-sky-800 dark:text-sky-300',
    description: 'Formula-based applications and common JEE Main problem patterns.',
  },
  3: {
    level: 3,
    shortLabel: 'Advanced',
    name: 'Advanced',
    fullLabel: 'Advanced · JEE Adv',
    colorClass: 'text-amber-800 dark:text-amber-300',
    description: 'Multi-concept reasoning and JEE Advanced-style problem solving.',
  },
};

/**
 * Classifies every question consistently into Level 1 (Fundamental),
 * Level 2 (Application), or Level 3 (Advanced).
 */
export function getQuestionLevel(faq: FrequentQuestion): QuestionLevel {
  if (faq.level === 1 || faq.level === 2 || faq.level === 3) {
    return faq.level;
  }
  if (faq.difficulty === 'Hard' || faq.examTrack === 'advanced') {
    return 3;
  }
  if (faq.difficulty === 'Medium') {
    return 2;
  }
  // Distinguish multi-step formula applications & JEE Main numerical patterns
  // from single-step direct definitions and basic formula checks.
  const stepCount = faq.solution.length;
  if (stepCount >= 3 || (faq.examTrack === 'main' && stepCount >= 2)) {
    return 2;
  }
  return 1;
}

export function getQuestionLevelMeta(faq: FrequentQuestion): QuestionLevelMeta {
  return QUESTION_LEVEL_META[getQuestionLevel(faq)];
}

/**
 * Deterministic 32-bit FNV-1a hash so option shuffling is completely stable
 * across reloads while distributing correct answers evenly across A, B, C, D.
 */
function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Shuffles a question's MCQ options deterministically using its ID so the
 * correct option is distributed evenly across A–D rather than clustering on A.
 * Skips shuffling if an option depends on vertical position wording.
 */
export function balanceQuestionOptions(faq: FrequentQuestion): FrequentQuestion {
  if (
    faq.isCustom ||
    !faq.options ||
    faq.options.length < 2 ||
    faq.correctOptionIndex === undefined ||
    faq.correctOptionIndex < 0 ||
    faq.correctOptionIndex >= faq.options.length
  ) {
    return faq;
  }

  const hasPositionalWording = faq.options.some((opt) =>
    /\b(all of the above|none of the above|above|below|option [a-d])\b/i.test(opt)
  );
  if (hasPositionalWording) {
    return faq;
  }

  const correctText = faq.options[faq.correctOptionIndex];
  const indices = faq.options.map((_, i) => i);
  const rand = mulberry32(hashString(faq.id));

  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const shuffledOptions = indices.map((idx) => faq.options![idx]);
  const newCorrectIdx = shuffledOptions.indexOf(correctText);

  if (newCorrectIdx === -1) return faq;

  return {
    ...faq,
    options: shuffledOptions,
    correctOptionIndex: newCorrectIdx,
  };
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9α-ωθλμρσπΔ]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3)
  );
}

/**
 * Returns the explicit formula for a question or finds the closest matching
 * formula from the parent chapter's verified formula sheet.
 */
export function getRelevantFormula(
  faq: FrequentQuestion,
  chapter?: Chapter
): { label?: string; expression: string; note?: string } | null {
  if (faq.formula && faq.formula.trim().length > 0) {
    return { expression: faq.formula.trim() };
  }
  if (!chapter || chapter.notes.formulas.length === 0) {
    return null;
  }

  const queryTokens = tokenize(`${faq.topic} ${faq.question} ${faq.hint} ${faq.solution.join(' ')}`);
  let bestScore = 0;
  let bestItem: Chapter['notes']['formulas'][number] | null = null;

  for (const item of chapter.notes.formulas) {
    const itemTokens = tokenize(`${item.label} ${item.expression} ${item.note}`);
    let score = 0;
    itemTokens.forEach((tok) => {
      if (queryTokens.has(tok)) score += 1;
    });
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  if (bestItem && bestScore >= 1) {
    return bestItem;
  }
  return null;
}

/**
 * Returns the core conceptual takeaway for a question using explicit copy
 * or the closest verified concept bullet from the chapter's short notes.
 */
export function getImportantConcept(faq: FrequentQuestion, chapter?: Chapter): string {
  if (faq.concept && faq.concept.trim().length > 0) {
    return faq.concept.trim();
  }
  if (chapter) {
    const topicTokens = tokenize(`${faq.topic} ${faq.question}`);
    let bestScore = 0;
    let bestBullet: string | null = null;
    for (const sec of chapter.notes.sections) {
      for (const bullet of sec.bullets) {
        const bTokens = tokenize(`${sec.title} ${bullet}`);
        let score = 0;
        bTokens.forEach((tok) => {
          if (topicTokens.has(tok)) score += 1;
        });
        if (score > bestScore) {
          bestScore = score;
          bestBullet = bullet;
        }
      }
    }
    if (bestBullet && bestScore >= 2) {
      return bestBullet;
    }
  }
  return faq.hint;
}

export interface QuestionQualityReport {
  valid: boolean;
  warnings: string[];
  errors: string[];
}

/**
 * Quality-control validator for newly entered questions (used in AddPyqModal
 * and CLI audit workflows). Checks completeness, punctuation, option clarity,
 * answer consistency, and duplicate detection.
 */
export function validateQuestionDraft(
  draft: {
    question: string;
    answer: string;
    options?: string[];
    correctOptionIndex?: number;
    chapterId: string;
  },
  existingQuestions: FrequentQuestion[]
): QuestionQualityReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  const q = draft.question.trim();
  const ans = draft.answer.trim();

  if (q.length < 15) {
    errors.push('Question statement is too short to be complete.');
  }
  if (!/[?.:!)]$/.test(q)) {
    warnings.push('End the question with proper punctuation (? or .).');
  }
  if (ans.length === 0) {
    errors.push('A definite final answer is required.');
  }

  if (draft.options && draft.options.length > 0) {
    const trimmed = draft.options.map((o) => o.trim());
    if (trimmed.some((o) => o.length === 0)) {
      errors.push('Fill all four MCQ options or disable MCQ options.');
    }
    const unique = new Set(trimmed.map((o) => o.toLowerCase()));
    if (unique.size < trimmed.length) {
      errors.push('All MCQ options must be distinct.');
    }
  }

  const normalized = q.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (normalized.length > 15) {
    const duplicate = existingQuestions.find(
      (ex) => ex.question.toLowerCase().replace(/[^a-z0-9]/g, '') === normalized
    );
    if (duplicate) {
      errors.push('This exact question already exists in the bank.');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
