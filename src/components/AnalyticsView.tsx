import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  NotebookPen,
  RotateCcw,
  Target,
  Trash2,
} from 'lucide-react';
import { ALL_CHAPTERS, SUBJECT_MAP, SUBJECTS } from '../data';
import { AnalyticsCharts } from './AnalyticsCharts';
import { MathText } from './MathText';
import {
  Chapter,
  Flashcard,
  FrequentQuestion,
  QuestionAttempt,
  StudyStoreState,
  SubjectId,
  WorkspaceTab,
} from '../types';

interface AnalyticsViewProps {
  allFlashcards: Flashcard[];
  allFaqs: FrequentQuestion[];
  state: StudyStoreState;
  onRecordAttempt: (faq: FrequentQuestion, selectedOptionIndex: number) => void;
  onClearAttempt: (questionId: string) => void;
  onOpenChapter: (chapter: Chapter, tab: WorkspaceTab) => void;
  onOpenMistakeNotebook?: (faq: FrequentQuestion) => void;
  onStartPyqPractice: () => void;
  onBrowseChapters: () => void;
}

type AnalyticsTab = 'mistakes' | 'topics' | 'chapters';
type MistakeFilter = 'unresolved' | 'all' | 'fixed';

interface TopicRow {
  key: string;
  chapterId: string;
  chapterTitle: string;
  chapterNumber: string;
  classLevel: Chapter['classLevel'];
  subject: SubjectId;
  topic: string;
  attempted: number;
  correct: number;
  wrongEvents: number;
  unresolvedWrong: number;
  flaggedCards: number;
  accuracy: number | null;
}

export function AnalyticsView({
  allFlashcards,
  allFaqs,
  state,
  onRecordAttempt,
  onClearAttempt,
  onOpenChapter,
  onOpenMistakeNotebook,
  onStartPyqPractice,
  onBrowseChapters,
}: AnalyticsViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [classFilter, setClassFilter] = useState<'all' | '11' | '12'>('all');
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('mistakes');
  const [mistakeFilter, setMistakeFilter] = useState<MistakeFilter>('unresolved');
  const [showAllChapters, setShowAllChapters] = useState(false);

  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

  const chapterById = useMemo(
    () => new Map(ALL_CHAPTERS.map((ch) => [ch.id, ch])),
    []
  );
  const faqById = useMemo(
    () => new Map(allFaqs.map((q) => [q.id, q])),
    [allFaqs]
  );

  const matchesScope = (subject: SubjectId, chapterId: string) => {
    if (subjectFilter !== 'all' && subject !== subjectFilter) return false;
    const ch = chapterById.get(chapterId);
    if (!ch) return false;
    if (classFilter === '11' && !ch.classLevel.includes('11')) return false;
    if (classFilter === '12' && !ch.classLevel.includes('12')) return false;
    return true;
  };

  // All questions matching current scope filters
  const scopedQuestions = useMemo(() => {
    return allFaqs.filter((q) => matchesScope(q.subject, q.chapterId));
  }, [allFaqs, subjectFilter, classFilter]);

  // All valid attempts matching current filters
  const scopedAttempts = useMemo(() => {
    return (Object.values(state.questionAttempts) as QuestionAttempt[]).filter(
      (att) => faqById.has(att.questionId) && matchesScope(att.subject, att.chapterId)
    );
  }, [state.questionAttempts, faqById, subjectFilter, classFilter]);

  // All mistakes (any question ever answered wrong at least once)
  const allWrongEntries = useMemo(() => {
    return scopedAttempts
      .filter((att) => att.wrongCount > 0)
      .sort((a, b) => {
        // Unresolved first, then highest wrong count, then most recent
        const aUnresolved = a.isCorrect ? 0 : 1;
        const bUnresolved = b.isCorrect ? 0 : 1;
        if (bUnresolved !== aUnresolved) return bUnresolved - aUnresolved;
        if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
        return b.lastAttemptAt.localeCompare(a.lastAttemptAt);
      });
  }, [scopedAttempts]);

  const filteredMistakes = useMemo(() => {
    if (mistakeFilter === 'unresolved') return allWrongEntries.filter((a) => !a.isCorrect);
    if (mistakeFilter === 'fixed') return allWrongEntries.filter((a) => a.isCorrect);
    return allWrongEntries;
  }, [allWrongEntries, mistakeFilter]);

  // Summary KPIs
  const kpis = useMemo(() => {
    const totalAttempted = scopedAttempts.length;
    const currentlyCorrect = scopedAttempts.filter((a) => a.isCorrect).length;
    const unresolvedWrong = scopedAttempts.filter((a) => !a.isCorrect).length;
    const everWrong = scopedAttempts.filter((a) => a.wrongCount > 0).length;
    const totalWrongEvents = scopedAttempts.reduce((acc, a) => acc + a.wrongCount, 0);
    const accuracy = totalAttempted > 0 ? Math.round((currentlyCorrect / totalAttempted) * 100) : null;

    const flaggedCards = allFlashcards.filter(
      (c) =>
        matchesScope(c.subject, c.chapterId) &&
        (state.cardRatings[c.id] === 'hard' || state.cardRatings[c.id] === 'again')
    ).length;

    return {
      totalAttempted,
      currentlyCorrect,
      unresolvedWrong,
      everWrong,
      totalWrongEvents,
      accuracy,
      flaggedCards,
    };
  }, [scopedAttempts, allFlashcards, state.cardRatings, subjectFilter, classFilter]);

  // Subject accuracy overview (respects classFilter)
  const subjectStats = useMemo(() => {
    return SUBJECTS.map((subj) => {
      const chs = ALL_CHAPTERS.filter(
        (c) =>
          c.subject === subj.id &&
          (classFilter === 'all' ||
            (classFilter === '11' && c.classLevel.includes('11')) ||
            (classFilter === '12' && c.classLevel.includes('12')))
      );
      const chSet = new Set(chs.map((c) => c.id));
      const atts = (Object.values(state.questionAttempts) as QuestionAttempt[]).filter(
        (a) => a.subject === subj.id && chSet.has(a.chapterId) && faqById.has(a.questionId)
      );
      const attempted = atts.length;
      const correct = atts.filter((a) => a.isCorrect).length;
      const unresolvedWrong = atts.filter((a) => !a.isCorrect).length;
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : null;

      const cards = allFlashcards.filter((c) => chSet.has(c.chapterId));
      const mastered = cards.filter((c) => state.cardRatings[c.id] === 'mastered').length;
      const flagged = cards.filter(
        (c) => state.cardRatings[c.id] === 'hard' || state.cardRatings[c.id] === 'again'
      ).length;

      return {
        meta: subj,
        attempted,
        correct,
        unresolvedWrong,
        accuracy,
        totalCards: cards.length,
        mastered,
        flagged,
      };
    });
  }, [state.questionAttempts, state.cardRatings, allFlashcards, faqById, classFilter]);

  // Topic-level aggregation
  const topicRows = useMemo<TopicRow[]>(() => {
    const map = new Map<string, TopicRow>();

    const ensureRow = (chapterId: string, subject: SubjectId, topic: string): TopicRow | null => {
      const ch = chapterById.get(chapterId);
      if (!ch || !matchesScope(subject, chapterId)) return null;
      const key = `${chapterId}::${topic}`;
      let row = map.get(key);
      if (!row) {
        row = {
          key,
          chapterId,
          chapterTitle: ch.title,
          chapterNumber: ch.number,
          classLevel: ch.classLevel,
          subject,
          topic,
          attempted: 0,
          correct: 0,
          wrongEvents: 0,
          unresolvedWrong: 0,
          flaggedCards: 0,
          accuracy: null,
        };
        map.set(key, row);
      }
      return row;
    };

    scopedAttempts.forEach((att) => {
      const row = ensureRow(att.chapterId, att.subject, att.topic);
      if (!row) return;
      row.attempted += 1;
      if (att.isCorrect) row.correct += 1;
      else row.unresolvedWrong += 1;
      row.wrongEvents += att.wrongCount;
    });

    allFlashcards.forEach((card) => {
      const r = state.cardRatings[card.id];
      if (r !== 'hard' && r !== 'again') return;
      const row = ensureRow(card.chapterId, card.subject, card.topic);
      if (!row) return;
      row.flaggedCards += 1;
    });

    const rows = Array.from(map.values()).map((row) => ({
      ...row,
      accuracy: row.attempted > 0 ? Math.round((row.correct / row.attempted) * 100) : null,
    }));

    return rows.sort((a, b) => {
      if (b.unresolvedWrong !== a.unresolvedWrong) return b.unresolvedWrong - a.unresolvedWrong;
      if (b.wrongEvents !== a.wrongEvents) return b.wrongEvents - a.wrongEvents;
      const aAcc = a.accuracy ?? 101;
      const bAcc = b.accuracy ?? 101;
      if (aAcc !== bAcc) return aAcc - bAcc;
      return b.flaggedCards - a.flaggedCards;
    });
  }, [scopedAttempts, allFlashcards, state.cardRatings, chapterById, subjectFilter, classFilter]);

  const weakestTopic = topicRows.find((r) => r.unresolvedWrong > 0 || r.wrongEvents > 0 || r.flaggedCards > 0) ?? null;

  // Chapter-level breakdown
  const chapterRows = useMemo(() => {
    const list = ALL_CHAPTERS.filter((ch) => matchesScope(ch.subject, ch.id)).map((ch) => {
      const atts = scopedAttempts.filter((a) => a.chapterId === ch.id);
      const attempted = atts.length;
      const correct = atts.filter((a) => a.isCorrect).length;
      const unresolvedWrong = atts.filter((a) => !a.isCorrect).length;
      const wrongEvents = atts.reduce((acc, a) => acc + a.wrongCount, 0);
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : null;

      const cards = allFlashcards.filter((c) => c.chapterId === ch.id);
      const reviewed = cards.filter((c) => state.cardRatings[c.id] === 'mastered').length;
      const flagged = cards.filter(
        (c) => state.cardRatings[c.id] === 'hard' || state.cardRatings[c.id] === 'again'
      ).length;

      return {
        chapter: ch,
        attempted,
        correct,
        unresolvedWrong,
        wrongEvents,
        accuracy,
        totalCards: cards.length,
        reviewed,
        flagged,
        hasActivity: attempted > 0 || reviewed > 0 || flagged > 0,
      };
    });

    const filtered = showAllChapters ? list : list.filter((r) => r.hasActivity);
    if (!showAllChapters) {
      return filtered.sort((a, b) => {
        if (b.unresolvedWrong !== a.unresolvedWrong) return b.unresolvedWrong - a.unresolvedWrong;
        if (b.flagged !== a.flagged) return b.flagged - a.flagged;
        const aAcc = a.accuracy ?? 101;
        const bAcc = b.accuracy ?? 101;
        return aAcc - bAcc;
      });
    }
    return filtered;
  }, [scopedAttempts, allFlashcards, state.cardRatings, showAllChapters, subjectFilter, classFilter]);

  const hasAnyGlobalActivity =
    Object.keys(state.questionAttempts).length > 0 ||
    Object.values(state.cardRatings).some((r) => r === 'hard' || r === 'again' || r === 'mastered');

  const unresolvedCount = allWrongEntries.filter((a) => !a.isCorrect).length;
  const fixedCount = allWrongEntries.filter((a) => a.isCorrect).length;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Error Analysis &amp; Progress
          </h1>
          <p className="text-sm sm:text-base text-ink-soft">
            See every question you missed, your weakest topics and chapters, and re-attempt mistakes right here.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartPyqPractice}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Practice PYQs
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Empty onboarding state when no real activity exists yet */}
      {!hasAnyGlobalActivity ? (
        <div className="rounded-2xl border border-line bg-card p-10 sm:p-14 text-center space-y-5">
          <BarChart3 className="mx-auto h-9 w-9 text-ink-muted" />
          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
              Your mistake log starts automatically
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-ink-soft">
              Attempt any MCQ inside a chapter’s <strong className="font-medium text-ink">PYQs &amp; FAQs</strong>, <strong className="font-medium text-ink">PYQ Archive</strong>, or <strong className="font-medium text-ink">Quick Revise</strong>. Every wrong pick, accuracy percentage, and weak topic appears here instantly — saved locally in your browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartPyqPractice}
              className="rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] transition-colors cursor-pointer"
            >
              Start PYQ Practice
            </button>
            <button
              type="button"
              onClick={onBrowseChapters}
              className="rounded-lg border border-line-strong bg-elevated px-5 py-2.5 text-sm font-medium text-ink hover:border-blue-500 transition-colors cursor-pointer"
            >
              Browse Chapters
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Scope Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-sunken w-fit">
              {(
                [
                  { id: 'all', label: 'All Subjects' },
                  { id: 'physics', label: 'Physics' },
                  { id: 'chemistry', label: 'Chemistry' },
                  { id: 'mathematics', label: 'Mathematics' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubjectFilter(item.id)}
                  className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    subjectFilter === item.id
                      ? 'bg-card text-ink shadow-xs'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken w-fit">
              {(
                [
                  { id: 'all', label: 'All Classes' },
                  { id: '11', label: 'Class 11' },
                  { id: '12', label: 'Class 12' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setClassFilter(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    classFilter === item.id
                      ? 'bg-card text-ink shadow-xs'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-line bg-card p-5 space-y-2">
              <p className="text-xs font-medium text-ink-muted">Accuracy</p>
              <p className="font-display text-3xl font-bold text-ink tabular-nums">
                {kpis.accuracy !== null ? `${kpis.accuracy}%` : '—'}
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                {kpis.totalAttempted > 0
                  ? `${kpis.currentlyCorrect}/${kpis.totalAttempted} correct now`
                  : 'No MCQs attempted yet'}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-card p-5 space-y-2">
              <p className="text-xs font-medium text-ink-muted">Unresolved Mistakes</p>
              <p
                className={`font-display text-3xl font-bold tabular-nums ${
                  kpis.unresolvedWrong > 0
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-emerald-800 dark:text-emerald-300'
                }`}
              >
                {kpis.unresolvedWrong}
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                {kpis.everWrong} ever missed · {kpis.totalWrongEvents} wrong pick{kpis.totalWrongEvents === 1 ? '' : 's'}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-card p-5 space-y-2">
              <p className="text-xs font-medium text-ink-muted">Cards Need Practice</p>
              <p
                className={`font-display text-3xl font-bold tabular-nums ${
                  kpis.flaggedCards > 0 ? 'text-amber-800 dark:text-amber-300' : 'text-ink'
                }`}
              >
                {kpis.flaggedCards}
              </p>
              <p className="text-xs text-ink-muted">
                Flashcards flagged for recall
              </p>
            </div>

            <div className="rounded-xl border border-line bg-card p-5 space-y-2">
              <p className="text-xs font-medium text-ink-muted">Top Focus Topic</p>
              {weakestTopic ? (
                <>
                  <p className="font-display text-lg font-bold leading-snug text-ink truncate" title={weakestTopic.topic}>
                    {weakestTopic.topic}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const ch = chapterById.get(weakestTopic.chapterId);
                      if (ch) {
                        onOpenChapter(ch, weakestTopic.unresolvedWrong > 0 ? 'pyqs' : 'flashcards');
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 dark:text-[#86aef5] hover:underline cursor-pointer truncate max-w-full"
                  >
                    <span className="truncate">{weakestTopic.chapterTitle}</span>
                    <ArrowRight className="h-3 w-3 shrink-0" />
                  </button>
                </>
              ) : (
                <>
                  <p className="font-display text-lg font-bold text-emerald-800 dark:text-emerald-300">
                    All clear
                  </p>
                  <p className="text-xs text-ink-muted">No weak topics yet</p>
                </>
              )}
            </div>
          </div>

          {/* Subject Accuracy Overview */}
          <section className="rounded-xl border border-line bg-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-ink">
                Subject Performance
              </h2>
              <span className="text-xs text-ink-muted">
                {classFilter === 'all' ? 'Class 11 + 12' : `Class ${classFilter}`}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {subjectStats.map((s) => (
                <div key={s.meta.id} className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`text-sm font-semibold ${s.meta.accentText}`}>
                      {s.meta.name}
                    </span>
                    <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                      {s.accuracy !== null ? `${s.accuracy}%` : '—'}
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-sunken">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${s.meta.accentBar}`}
                      style={{ width: `${s.accuracy ?? 0}%` }}
                    />
                  </div>

                  <p className="text-xs text-ink-muted tabular-nums">
                    {s.attempted} attempted
                    {s.unresolvedWrong > 0 && (
                      <span className="text-red-700 dark:text-red-400 font-medium">
                        {' '}· {s.unresolvedWrong} wrong
                      </span>
                    )}
                    {' '}· {s.mastered}/{s.totalCards} cards reviewed
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Progress Over Time, Revision Completion & Strong vs Weak Topics */}
          <AnalyticsCharts
            scopedQuestions={scopedQuestions}
            questionSrs={state.questionSrs}
            questionAttempts={state.questionAttempts}
            dailyActivity={state.dailyActivity}
            topicRows={topicRows}
            chapterById={chapterById}
            onOpenChapter={onOpenChapter}
          />

          {/* Sub-tab Switcher */}
          <div className="border-b border-line">
            <div className="flex items-center gap-6 overflow-x-auto clean-scroll">
              {(
                [
                  { id: 'mistakes', label: 'Mistake Log', meta: `${unresolvedCount}` },
                  { id: 'topics', label: 'Topic Weaknesses', meta: `${topicRows.length}` },
                  { id: 'chapters', label: 'Chapter Breakdown', meta: `${chapterRows.length}` },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-2 pb-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active ? 'text-ink font-semibold' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-xs text-ink-muted tabular-nums">({tab.meta})</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-700 dark:bg-[#5c8ce6]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB 1: MISTAKE LOG */}
          {activeTab === 'mistakes' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken w-fit">
                  {(
                    [
                      { id: 'unresolved', label: `Still Wrong (${unresolvedCount})` },
                      { id: 'all', label: `All Wrong (${allWrongEntries.length})` },
                      { id: 'fixed', label: `Fixed Later (${fixedCount})` },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMistakeFilter(item.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                        mistakeFilter === item.id
                          ? 'bg-card text-ink shadow-xs'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredMistakes.length === 0 ? (
                <div className="rounded-xl border border-line bg-card p-10 text-center space-y-2">
                  <Target className="mx-auto h-6 w-6 text-emerald-700 dark:text-emerald-300" />
                  <p className="font-display text-base font-semibold text-ink">
                    {mistakeFilter === 'unresolved'
                      ? 'Zero unresolved mistakes in this filter!'
                      : 'No questions match this filter yet.'}
                  </p>
                  <p className="text-xs sm:text-sm text-ink-muted">
                    {mistakeFilter === 'unresolved' && allWrongEntries.length > 0
                      ? 'Every question you missed earlier has now been fixed. Switch to Fixed Later to review them.'
                      : 'Keep practicing MCQs in any chapter or PYQ Archive to build your personal mistake log.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredMistakes.map((att) => {
                    const faq = faqById.get(att.questionId);
                    const ch = chapterById.get(att.chapterId);
                    if (!faq || !ch) return null;

                    const meta = SUBJECT_MAP[faq.subject];
                    const isRetrying = retryingId === faq.id;
                    const showHint = Boolean(openHints[faq.id]);
                    const showSolution = Boolean(openSolutions[faq.id]);
                    const pickedText =
                      att.selectedOptionIndex !== undefined && faq.options
                        ? `${String.fromCharCode(65 + att.selectedOptionIndex)}. ${faq.options[att.selectedOptionIndex] ?? ''}`
                        : null;

                    return (
                      <article
                        key={att.questionId}
                        className="rounded-xl border border-line bg-card p-5 sm:p-6 space-y-4"
                      >
                        {/* Metadata row */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                            <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
                            <span aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => onOpenChapter(ch, faq.isPyq ? 'pyqs' : 'faqs')}
                              className="hover:text-ink hover:underline cursor-pointer"
                            >
                              {ch.number}. {ch.title}
                            </button>
                            <span aria-hidden="true">·</span>
                            <span>{faq.topic}</span>
                            <span aria-hidden="true">·</span>
                            <span>{faq.yearLabel || faq.examRef}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-red-700 dark:text-red-400 tabular-nums">
                              Missed {att.wrongCount}×
                            </span>
                            {att.isCorrect && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 font-medium text-emerald-800 dark:text-emerald-300">
                                  <Check className="h-3.5 w-3.5" />
                                  Fixed
                                </span>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            aria-label="Remove from mistake log"
                            onClick={() => onClearAttempt(att.questionId)}
                            className="p-1.5 rounded-md text-ink-muted hover:text-red-700 dark:hover:text-red-400 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Stem */}
                        <h3 className="text-sm sm:text-base font-medium leading-[1.68] text-ink break-words">
                          <MathText text={faq.question} />
                        </h3>

                        {/* Comparison: wrong pick vs right answer */}
                        {!isRetrying ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                            {pickedText && !att.isCorrect && (
                              <div className="rounded-lg border border-red-500/50 bg-red-50/60 dark:bg-red-950/30 px-3.5 py-2.5 text-red-900 dark:text-red-200">
                                <p className="text-[11px] font-semibold opacity-80 mb-0.5">
                                  Last wrong pick
                                </p>
                                <p className="leading-relaxed break-words">
                                  <MathText text={pickedText} />
                                </p>
                              </div>
                            )}
                            <div
                              className={`rounded-lg border border-emerald-600/50 bg-emerald-50/60 dark:bg-emerald-950/30 px-3.5 py-2.5 text-emerald-900 dark:text-emerald-200 ${
                                att.isCorrect ? 'sm:col-span-2' : ''
                              }`}
                            >
                              <p className="text-[11px] font-semibold opacity-80 mb-0.5">
                                Correct answer
                              </p>
                              <p className="leading-relaxed break-words">
                                {faq.correctOptionIndex !== undefined && faq.options
                                  ? `${String.fromCharCode(65 + faq.correctOptionIndex)}. `
                                  : ''}
                                <MathText text={faq.answer} />
                              </p>
                            </div>
                          </div>
                        ) : (
                          faq.options && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {faq.options.map((opt, optIdx) => (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() => {
                                    onRecordAttempt(faq, optIdx);
                                    setRetryingId(null);
                                  }}
                                  className="flex items-start gap-2.5 rounded-lg border border-line bg-sunken/70 px-3.5 py-2.5 text-left text-sm text-ink hover:border-blue-500 transition-colors cursor-pointer"
                                >
                                  <span className="font-mono text-xs font-semibold opacity-70 mt-0.5 shrink-0">
                                    {String.fromCharCode(65 + optIdx)}.
                                  </span>
                                  <span className="leading-relaxed break-words min-w-0 flex-1">
                                    <MathText text={opt} />
                                  </span>
                                </button>
                              ))}
                            </div>
                          )
                        )}

                        {/* Action bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-line/70">
                          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
                            {faq.options && faq.options.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setRetryingId(isRetrying ? null : faq.id)}
                                className="inline-flex items-center gap-1.5 font-semibold text-blue-800 dark:text-[#86aef5] hover:underline cursor-pointer"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                {isRetrying ? 'Cancel retry' : 'Retry question'}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setOpenHints((p) => ({ ...p, [faq.id]: !p[faq.id] }))}
                              className="inline-flex items-center gap-1.5 font-medium text-ink-soft hover:text-ink cursor-pointer"
                            >
                              <Lightbulb className="h-3.5 w-3.5" />
                              {showHint ? 'Hide hint' : 'Hint'}
                            </button>

                            <button
                              type="button"
                              onClick={() => setOpenSolutions((p) => ({ ...p, [faq.id]: !p[faq.id] }))}
                              className="inline-flex items-center gap-1 font-medium text-ink-soft hover:text-ink cursor-pointer"
                            >
                              {showSolution ? 'Hide solution' : 'Solution & trap'}
                              {showSolution ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            {onOpenMistakeNotebook && (
                              <button
                                type="button"
                                onClick={() => onOpenMistakeNotebook(faq)}
                                className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                                  state.mistakeEntries[faq.id]
                                    ? 'text-violet-700 dark:text-violet-300 hover:underline'
                                    : 'text-blue-800 dark:text-[#86aef5] hover:underline'
                                }`}
                              >
                                <NotebookPen className="h-3.5 w-3.5" />
                                {state.mistakeEntries[faq.id] ? 'Edit notebook note' : 'Save to notebook'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onOpenChapter(ch, faq.isPyq ? 'pyqs' : 'faqs')}
                              className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
                            >
                              Open chapter
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {showHint && (
                          <div className="rounded-lg border border-line bg-sunken px-4 py-3 text-xs sm:text-sm leading-relaxed text-ink-soft break-words">
                            <span className="font-semibold text-ink">Hint: </span>
                            <MathText text={faq.hint} />
                          </div>
                        )}

                        {showSolution && (
                          <div className="space-y-3 rounded-xl border border-line bg-sunken p-4">
                            <div className="space-y-1.5">
                              <p className="text-xs font-semibold text-ink-muted leading-relaxed break-words">
                                Step-by-step solution · Answer: <MathText text={faq.answer} />
                              </p>
                              <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm leading-relaxed text-ink">
                                {faq.solution.map((step, sIdx) => (
                                  <li key={sIdx} className="break-words">
                                    <MathText text={step} />
                                  </li>
                                ))}
                              </ol>
                            </div>

                            <div className="flex items-start gap-2 rounded-lg border border-amber-300/60 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/25 px-3 py-2 text-xs leading-relaxed text-amber-950 dark:text-amber-200">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-800 dark:text-amber-300" />
                              <div className="break-words min-w-0">
                                <span className="font-semibold">Common JEE trap: </span>
                                <MathText text={faq.commonTrap} />
                              </div>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TOPIC WEAKNESSES */}
          {activeTab === 'topics' && (
            <div className="space-y-4">
              {topicRows.length === 0 ? (
                <div className="rounded-xl border border-line bg-card p-10 text-center text-sm text-ink-soft">
                  Attempt questions or flag flashcards as Need Practice to see topic-level error rankings.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-line bg-card">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead className="border-b border-line bg-elevated/60 text-xs font-semibold text-ink-muted">
                      <tr>
                        <th className="px-5 py-3.5">Topic &amp; Chapter</th>
                        <th className="px-4 py-3.5 text-right">Attempted</th>
                        <th className="px-4 py-3.5 text-right">Wrong</th>
                        <th className="px-4 py-3.5 text-right">Flagged Cards</th>
                        <th className="px-4 py-3.5">Accuracy</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Revise</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {topicRows.map((row) => {
                        const meta = SUBJECT_MAP[row.subject];
                        const ch = chapterById.get(row.chapterId);
                        const status =
                          row.unresolvedWrong > 0 || (row.accuracy !== null && row.accuracy < 50)
                            ? { label: 'Needs Focus', cls: 'text-red-700 dark:text-red-400 font-semibold' }
                            : row.wrongEvents > 0 || row.flaggedCards > 0 || (row.accuracy !== null && row.accuracy < 80)
                              ? { label: 'Shaky', cls: 'text-amber-800 dark:text-amber-300 font-semibold' }
                              : { label: 'Strong', cls: 'text-emerald-800 dark:text-emerald-300 font-semibold' };

                        return (
                          <tr key={row.key} className="hover:bg-elevated/40 transition-colors">
                            <td className="px-5 py-3.5">
                              <p className="font-medium text-ink">{row.topic}</p>
                              <p className="text-xs text-ink-muted">
                                <span className={meta.accentText}>{meta.name}</span> · {row.chapterNumber}. {row.chapterTitle}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs text-ink-soft tabular-nums">
                              {row.attempted}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums">
                              <span
                                className={
                                  row.unresolvedWrong > 0
                                    ? 'text-red-700 dark:text-red-400 font-semibold'
                                    : 'text-ink-muted'
                                }
                              >
                                {row.unresolvedWrong}
                              </span>
                              {row.wrongEvents > row.unresolvedWrong && (
                                <span className="text-ink-muted"> ({row.wrongEvents}×)</span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs text-ink-soft tabular-nums">
                              {row.flaggedCards}
                            </td>
                            <td className="px-4 py-3.5 w-36">
                              {row.accuracy !== null ? (
                                <div className="flex items-center gap-2">
                                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sunken">
                                    <div
                                      className={`h-full rounded-full ${
                                        row.accuracy < 50
                                          ? 'bg-red-600 dark:bg-red-400'
                                          : row.accuracy < 80
                                            ? 'bg-amber-600 dark:bg-amber-400'
                                            : 'bg-emerald-600 dark:bg-emerald-400'
                                      }`}
                                      style={{ width: `${row.accuracy}%` }}
                                    />
                                  </div>
                                  <span className="font-mono text-xs text-ink tabular-nums w-9 text-right">
                                    {row.accuracy}%
                                  </span>
                                </div>
                              ) : (
                                <span className="text-xs text-ink-muted">—</span>
                              )}
                            </td>
                            <td className={`px-4 py-3.5 text-xs whitespace-nowrap ${status.cls}`}>
                              {status.label}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              {ch && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenChapter(ch, row.unresolvedWrong > 0 ? 'pyqs' : 'flashcards')
                                  }
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 dark:text-[#86aef5] hover:underline whitespace-nowrap cursor-pointer"
                                >
                                  Open
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CHAPTER BREAKDOWN */}
          {activeTab === 'chapters' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-ink-muted">
                  {showAllChapters
                    ? `Showing all ${chapterRows.length} chapters in JEE syllabus order.`
                    : `Showing ${chapterRows.length} chapter${chapterRows.length === 1 ? '' : 's'} with recorded progress, weakest first.`}
                </p>
                <button
                  type="button"
                  onClick={() => setShowAllChapters((v) => !v)}
                  className="rounded-lg border border-line-strong bg-card px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-ink hover:bg-elevated cursor-pointer whitespace-nowrap shrink-0"
                >
                  {showAllChapters ? 'Active only' : 'Show all chapters'}
                </button>
              </div>

              {chapterRows.length === 0 ? (
                <div className="rounded-xl border border-line bg-card p-10 text-center space-y-3">
                  <p className="text-sm text-ink-soft">
                    No chapter activity recorded in this filter yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAllChapters(true)}
                    className="rounded-lg border border-line-strong bg-elevated px-4 py-1.5 text-xs font-medium text-ink cursor-pointer"
                  >
                    Show all chapters
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-line rounded-xl border border-line bg-card overflow-hidden">
                  {chapterRows.map((row) => {
                    const meta = SUBJECT_MAP[row.chapter.subject];
                    return (
                      <div
                        key={row.chapter.id}
                        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-5 py-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                            <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
                            <span aria-hidden="true">·</span>
                            <span>{row.chapter.classLevel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{row.chapter.weightagePercent}</span>
                          </div>
                          <p className="font-display text-base font-bold text-ink">
                            {row.chapter.number}. {row.chapter.title}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-6 shrink-0">
                          <div className="w-36 space-y-1">
                            <div className="flex items-center justify-between text-[11px] text-ink-muted tabular-nums">
                              <span>Questions</span>
                              <span className="font-mono font-semibold text-ink">
                                {row.accuracy !== null ? `${row.accuracy}%` : '—'}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunken">
                              <div
                                className={`h-full rounded-full ${meta.accentBar}`}
                                style={{ width: `${row.accuracy ?? 0}%` }}
                              />
                            </div>
                            <p className="text-[11px] text-ink-muted tabular-nums">
                              {row.correct}/{row.attempted} right
                              {row.unresolvedWrong > 0 && (
                                <span className="text-red-700 dark:text-red-400"> · {row.unresolvedWrong} wrong</span>
                              )}
                            </p>
                          </div>

                          <div className="w-28 space-y-1 text-[11px] text-ink-muted tabular-nums">
                            <p>Flashcards</p>
                            <p className="font-mono text-xs font-semibold text-ink">
                              {row.reviewed}/{row.totalCards} reviewed
                            </p>
                            {row.flagged > 0 && (
                              <p className="text-amber-800 dark:text-amber-300 font-medium">
                                {row.flagged} need practice
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenChapter(row.chapter, 'flashcards')}
                              className="rounded-md border border-line-strong bg-elevated px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:text-ink cursor-pointer whitespace-nowrap"
                            >
                              Cards
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenChapter(row.chapter, 'pyqs')}
                              className="rounded-md border border-line-strong bg-elevated px-2.5 py-1.5 text-xs font-medium text-blue-800 dark:text-[#86aef5] hover:border-blue-500 cursor-pointer whitespace-nowrap"
                            >
                              PYQs
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
