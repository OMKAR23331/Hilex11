export type SubjectId = 'physics' | 'chemistry' | 'mathematics';

export type WeightageLevel = 'Very High' | 'High' | 'Medium';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  description: string;
  image: string;
  imageAlt: string;
  accentText: string;
  accentBar: string;
  accentBgSoft: string;
  accentBorder: string;
}

export interface Flashcard {
  id: string;
  chapterId: string;
  subject: SubjectId;
  topic: string;
  front: string;
  formula?: string;
  back: string;
  hint?: string;
  tag?: 'Formula' | 'Concept' | 'Exception' | 'Reaction' | 'Theorem';
  isCustom?: boolean;
}

export interface FrequentQuestion {
  id: string;
  chapterId: string;
  subject: SubjectId;
  topic: string;
  examRef: string;
  type: 'MCQ' | 'Conceptual' | 'Numerical';
  difficulty: DifficultyLevel;
  question: string;
  options?: string[];
  correctOptionIndex?: number;
  answer: string;
  hint: string;
  solution: string[];
  commonTrap: string;
  level?: 1 | 2 | 3;
  formula?: string;
  concept?: string;
  examTip?: string;
  isPyq?: boolean;
  examTrack?: 'main' | 'advanced';
  yearBand?: '2024–2026' | '2021–2023' | '2016–2020' | 'Classic';
  yearLabel?: string;
  priority2027?: 'Must Do' | 'High';
  patternNote?: string;
  isCustom?: boolean;
}

export interface FormulaItem {
  label: string;
  expression: string;
  note: string;
}

export interface NoteSection {
  title: string;
  bullets: string[];
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ShortNotes {
  overview: string;
  formulas: FormulaItem[];
  sections: NoteSection[];
  exceptions: string[];
  comparison?: ComparisonTable;
}

export interface Chapter {
  id: string;
  number: string;
  subject: SubjectId;
  title: string;
  classLevel: 'Class 11' | 'Class 12' | 'Class 11–12';
  weightage: WeightageLevel;
  weightagePercent: string;
  estimatedMinutes: number;
  summary: string;
  topics: string[];
  flashcards: Flashcard[];
  faqs: FrequentQuestion[];
  notes: ShortNotes;
}

export type CardRating = 'again' | 'hard' | 'mastered';

export type AppView =
  | 'home'
  | 'chapters'
  | 'chapter'
  | 'mistakes'
  | 'formulas'
  | 'tracker'
  | 'analytics'
  | 'saved'
  | 'custom';

export type WorkspaceTab = 'flashcards' | 'faqs' | 'pyqs' | 'notes';

export interface QuestionAttempt {
  questionId: string;
  chapterId: string;
  subject: SubjectId;
  topic: string;
  selectedOptionIndex?: number;
  isCorrect: boolean;
  attemptsCount: number;
  wrongCount: number;
  lastAttemptAt: string;
  resolved?: boolean;
}

export interface SrsItem {
  intervalDays: number;
  easeFactor: number;
  reps: number;
  lapses: number;
  nextReviewAt: string; // YYYY-MM-DD
  lastReviewedAt: string; // ISO timestamp
}

export interface QuestionFlags {
  difficult?: boolean;
  important?: boolean;
}

export interface DailyActivityEntry {
  date: string; // YYYY-MM-DD
  questionsAttempted: number;
  questionsCorrect: number;
  cardsReviewed: number;
}

export interface CustomNote {
  id: string;
  chapterId: string;
  subject: SubjectId;
  title: string;
  content: string;
  updatedAt: string;
}

export type MistakeCategory =
  | 'conceptual'
  | 'calculation'
  | 'formula'
  | 'silly'
  | 'misinterpretation';

export interface MistakeEntry {
  questionId: string;
  chapterId: string;
  subject: SubjectId;
  topic: string;
  category: MistakeCategory;
  whyWrong: string;
  correctApproach: string;
  resolved: boolean;
  savedAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  lastRevisedAt?: string; // ISO timestamp
  revisionCount: number;
}

export interface FormulaVariable {
  symbol: string;
  meaning: string;
  unit?: string;
}

export interface VaultFormula {
  id: string;
  subject: SubjectId;
  classLevel: 'Class 11' | 'Class 12' | 'Class 11–12';
  chapterId: string;
  topic: string;
  name: string;
  expression: string;
  variables: FormulaVariable[];
  conditions: string[];
  concept: string;
  commonMistake: string;
  examApplication: string;
}

export type ChapterStageKey =
  | 'theory'
  | 'shortNotes'
  | 'basicQuestions'
  | 'mainPractice'
  | 'advancedPractice'
  | 'pyqs'
  | 'revision1'
  | 'revision2'
  | 'chapterTest';

export interface ChapterProgress {
  stages: Partial<Record<ChapterStageKey, boolean>>;
  confirmedComplete?: boolean;
  confirmedAt?: string;
  updatedAt: string; // ISO timestamp
}

export interface StudyStoreState {
  cardRatings: Record<string, CardRating>;
  cardSrs: Record<string, SrsItem>;
  solvedFaqs: Record<string, boolean>;
  questionAttempts: Record<string, QuestionAttempt>;
  questionSrs: Record<string, SrsItem>;
  questionFlags: Record<string, QuestionFlags>;
  questionNotes: Record<string, string>;
  mistakeEntries: Record<string, MistakeEntry>;
  bookmarkedFormulas: string[];
  chapterProgress: Record<string, ChapterProgress>;
  recentChapterIds: string[];
  dailyTarget: number;
  dailyActivity: Record<string, DailyActivityEntry>;
  bookmarkedCards: string[];
  bookmarkedFaqs: string[];
  bookmarkedChapters: string[];
  customCards: Flashcard[];
  customNotes: CustomNote[];
  customPyqs: FrequentQuestion[];
  reviewedToday: number;
  lastStudyDate: string;
  streakDays: number;
  theme: 'light' | 'dark';
}
