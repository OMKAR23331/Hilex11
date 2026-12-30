import {
  CardRating,
  DailyActivityEntry,
  FrequentQuestion,
  QuestionAttempt,
  QuestionFlags,
  SrsItem,
} from '../types';

export function getLocalDateIso(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export function addDaysToIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return getLocalDateIso(dt);
}

export function daysBetweenIso(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  const from = Date.UTC(fy, (fm || 1) - 1, fd || 1);
  const to = Date.UTC(ty, (tm || 1) - 1, td || 1);
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

export type MasteryStatus = 'unseen' | 'due' | 'learning' | 'mastered';

/**
 * Computes the next SM-2 inspired spaced-repetition state for a question MCQ attempt.
 * Wrong answers are scheduled immediately for today so students fix mistakes first.
 */
export function computeNextQuestionSrs(
  prev: SrsItem | undefined,
  isCorrect: boolean,
  now: Date = new Date()
): SrsItem {
  const today = getLocalDateIso(now);
  const ease = prev?.easeFactor ?? 2.5;
  const prevReps = prev?.reps ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;
  const prevLapses = prev?.lapses ?? 0;

  if (!isCorrect) {
    return {
      intervalDays: 0,
      easeFactor: Math.max(1.3, Number((ease - 0.2).toFixed(2))),
      reps: 0,
      lapses: prevLapses + 1,
      nextReviewAt: today,
      lastReviewedAt: now.toISOString(),
    };
  }

  let nextInterval: number;
  const nextReps = prevReps + 1;
  if (nextReps === 1) nextInterval = 1;
  else if (nextReps === 2) nextInterval = 3;
  else if (nextReps === 3) nextInterval = 7;
  else if (nextReps === 4) nextInterval = 14;
  else nextInterval = Math.min(45, Math.max(15, Math.round(prevInterval * ease)));

  return {
    intervalDays: nextInterval,
    easeFactor: Math.min(3.0, Number((ease + 0.08).toFixed(2))),
    reps: nextReps,
    lapses: prevLapses,
    nextReviewAt: addDaysToIso(today, nextInterval),
    lastReviewedAt: now.toISOString(),
  };
}

/**
 * Computes the next SM-2 inspired spaced-repetition state for a flashcard rating.
 */
export function computeNextCardSrs(
  prev: SrsItem | undefined,
  rating: CardRating,
  now: Date = new Date()
): SrsItem {
  const today = getLocalDateIso(now);
  const ease = prev?.easeFactor ?? 2.5;
  const prevReps = prev?.reps ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;
  const prevLapses = prev?.lapses ?? 0;

  if (rating === 'again') {
    return {
      intervalDays: 0,
      easeFactor: Math.max(1.3, Number((ease - 0.25).toFixed(2))),
      reps: 0,
      lapses: prevLapses + 1,
      nextReviewAt: today,
      lastReviewedAt: now.toISOString(),
    };
  }

  if (rating === 'hard') {
    const nextInterval = prevInterval >= 2 ? Math.max(1, Math.round(prevInterval * 1.15)) : 1;
    return {
      intervalDays: nextInterval,
      easeFactor: Math.max(1.3, Number((ease - 0.12).toFixed(2))),
      reps: Math.max(1, prevReps),
      lapses: prevLapses,
      nextReviewAt: addDaysToIso(today, nextInterval),
      lastReviewedAt: now.toISOString(),
    };
  }

  // rating === 'mastered'
  const nextReps = prevReps + 1;
  const nextInterval =
    nextReps === 1
      ? 3
      : nextReps === 2
        ? 7
        : nextReps === 3
          ? 14
          : Math.min(45, Math.max(14, Math.round(prevInterval * ease)));

  return {
    intervalDays: nextInterval,
    easeFactor: Math.min(3.0, Number((ease + 0.1).toFixed(2))),
    reps: nextReps,
    lapses: prevLapses,
    nextReviewAt: addDaysToIso(today, nextInterval),
    lastReviewedAt: now.toISOString(),
  };
}

export function isSrsDue(srs: SrsItem | undefined, today: string = getLocalDateIso()): boolean {
  if (!srs) return false;
  return srs.nextReviewAt <= today;
}

export function getQuestionMasteryStatus(
  questionId: string,
  questionSrs: Record<string, SrsItem>,
  questionAttempts: Record<string, QuestionAttempt>,
  today: string = getLocalDateIso()
): MasteryStatus {
  const srs = questionSrs[questionId];
  const att = questionAttempts[questionId];

  if (att && !att.isCorrect) return 'due';
  if (srs && srs.nextReviewAt <= today) return 'due';
  if (!srs && !att) return 'unseen';
  if (srs && srs.intervalDays >= 14 && srs.reps >= 3) return 'mastered';
  return 'learning';
}

export function formatNextReviewLabel(
  srs: SrsItem | undefined,
  attempt: QuestionAttempt | undefined,
  today: string = getLocalDateIso()
): string | null {
  if (attempt && !attempt.isCorrect) return 'Due now · Missed';
  if (!srs) return null;
  if (srs.intervalDays >= 14 && srs.reps >= 3 && srs.nextReviewAt > today) {
    const daysLeft = daysBetweenIso(today, srs.nextReviewAt);
    return `Mastered · Review in ${daysLeft}d`;
  }
  const delta = daysBetweenIso(today, srs.nextReviewAt);
  if (delta <= 0) return 'Due today';
  if (delta === 1) return 'Review tomorrow';
  return `Review in ${delta}d`;
}

/**
 * Sorts questions into a smart daily revision queue:
 * 1. Wrong / unresolved mistakes (highest wrong count first)
 * 2. Scheduled due-today revisions (oldest due date first)
 * 3. Flagged Difficult or Important questions
 * 4. Unseen high-yield 2027 Must-Do questions
 * 5. Remaining unseen / learning / mastered questions
 */
export function buildSmartRevisionQueue(
  questions: FrequentQuestion[],
  questionSrs: Record<string, SrsItem>,
  questionAttempts: Record<string, QuestionAttempt>,
  questionFlags: Record<string, QuestionFlags>,
  today: string = getLocalDateIso()
): FrequentQuestion[] {
  const getPriority = (q: FrequentQuestion): number => {
    const att = questionAttempts[q.id];
    const srs = questionSrs[q.id];
    const flags = questionFlags[q.id];

    if (att && !att.isCorrect) return 0; // Unresolved wrong always first
    if (srs && srs.nextReviewAt <= today) return 1; // Overdue or due today
    if (flags?.difficult) return 2;
    if (flags?.important) return 3;
    if (!att && !srs && q.priority2027 === 'Must Do') return 4;
    if (!att && !srs) return 5;
    if (srs && srs.intervalDays >= 14 && srs.reps >= 3) return 7; // Mastered last
    return 6; // Learning, not yet due
  };

  return [...questions].sort((a, b) => {
    const pa = getPriority(a);
    const pb = getPriority(b);
    if (pa !== pb) return pa - pb;

    if (pa === 0) {
      const wa = questionAttempts[a.id]?.wrongCount ?? 0;
      const wb = questionAttempts[b.id]?.wrongCount ?? 0;
      if (wb !== wa) return wb - wa;
    }

    if (pa === 1) {
      const da = questionSrs[a.id]?.nextReviewAt ?? today;
      const db = questionSrs[b.id]?.nextReviewAt ?? today;
      if (da !== db) return da.localeCompare(db);
    }

    return 0;
  });
}

export interface TimelineDay {
  date: string;
  label: string;
  shortLabel: string;
  questionsAttempted: number;
  questionsCorrect: number;
  cardsReviewed: number;
  totalActions: number;
  accuracy: number | null;
}

/**
 * Generates an honest trailing N-day activity timeline from real dailyActivity records.
 * Days with no recorded activity stay strictly at 0 (no synthetic/fake values).
 */
export function buildActivityTimeline(
  dailyActivity: Record<string, DailyActivityEntry>,
  days: number = 14,
  now: Date = new Date()
): TimelineDay[] {
  const result: TimelineDay[] = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const iso = getLocalDateIso(dt);
    const entry = dailyActivity[iso];
    const qAtt = entry?.questionsAttempted ?? 0;
    const qCor = entry?.questionsCorrect ?? 0;
    const cards = entry?.cardsReviewed ?? 0;
    const label = `${dt.getDate()} ${monthNames[dt.getMonth()]}`;
    const shortLabel = i === 0 ? 'Today' : `${dt.getDate()}`;

    result.push({
      date: iso,
      label,
      shortLabel,
      questionsAttempted: qAtt,
      questionsCorrect: qCor,
      cardsReviewed: cards,
      totalActions: qAtt + cards,
      accuracy: qAtt > 0 ? Math.round((qCor / qAtt) * 100) : null,
    });
  }

  return result;
}
