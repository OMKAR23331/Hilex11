import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  NotebookPen,
  Play,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ALL_CHAPTERS, SUBJECT_MAP } from '../data';
import {
  Chapter,
  FrequentQuestion,
  MistakeCategory,
  MistakeEntry,
  QuestionAttempt,
  SubjectId,
  WorkspaceTab,
} from '../types';
import { MISTAKE_CATEGORIES, MISTAKE_CATEGORY_MAP } from '../utils/learningMeta';
import { MathText } from './MathText';
import { MistakeNotebookModal } from './MistakeNotebookModal';

interface MistakeNotebookViewProps {
  allFaqs: FrequentQuestion[];
  mistakeEntries: Record<string, MistakeEntry>;
  questionAttempts: Record<string, QuestionAttempt>;
  onSaveMistake: (payload: {
    questionId: string;
    chapterId: string;
    subject: SubjectId;
    topic: string;
    category: MistakeCategory;
    whyWrong: string;
    correctApproach: string;
    resolved?: boolean;
  }) => void;
  onToggleResolved: (questionId: string, resolved?: boolean) => void;
  onMarkRevised: (questionId: string, markResolved?: boolean) => void;
  onDeleteMistake: (questionId: string) => void;
  onOpenChapter: (chapter: Chapter, tab: WorkspaceTab) => void;
  onBrowseChapters: () => void;
}

type StatusTab = 'unresolved' | 'resolved' | 'all';

export function MistakeNotebookView({
  allFaqs,
  mistakeEntries,
  questionAttempts,
  onSaveMistake,
  onToggleResolved,
  onMarkRevised,
  onDeleteMistake,
  onOpenChapter,
  onBrowseChapters,
}: MistakeNotebookViewProps) {
  const [statusTab, setStatusTab] = useState<StatusTab>('unresolved');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MistakeCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [editingQuestion, setEditingQuestion] = useState<FrequentQuestion | null>(null);
  const [revisionMode, setRevisionMode] = useState(false);
  const [revisionIndex, setRevisionIndex] = useState(0);
  const [revealAnswer, setRevealAnswer] = useState(false);

  const faqById = useMemo(() => new Map(allFaqs.map((q) => [q.id, q])), [allFaqs]);
  const chapterById = useMemo(() => new Map(ALL_CHAPTERS.map((c) => [c.id, c])), [ALL_CHAPTERS]);

  const allEntries = useMemo(() => {
    return (Object.values(mistakeEntries) as MistakeEntry[])
      .filter((entry) => faqById.has(entry.questionId))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [mistakeEntries, faqById]);

  const unresolvedCount = useMemo(
    () => allEntries.filter((e) => !e.resolved).length,
    [allEntries]
  );
  const resolvedCount = useMemo(
    () => allEntries.filter((e) => e.resolved).length,
    [allEntries]
  );

  // Real missed attempts not yet saved to the Mistake Notebook
  const unloggedWrongAttempts = useMemo(() => {
    return (Object.values(questionAttempts) as QuestionAttempt[])
      .filter((att) => att.wrongCount > 0 && !mistakeEntries[att.questionId] && faqById.has(att.questionId))
      .sort((a, b) => b.lastAttemptAt.localeCompare(a.lastAttemptAt));
  }, [questionAttempts, mistakeEntries, faqById]);

  const chapterOptions = useMemo(() => {
    return ALL_CHAPTERS.filter(
      (ch) => subjectFilter === 'all' || ch.subject === subjectFilter
    );
  }, [subjectFilter]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (statusTab === 'unresolved' && entry.resolved) return false;
      if (statusTab === 'resolved' && !entry.resolved) return false;
      if (subjectFilter !== 'all' && entry.subject !== subjectFilter) return false;
      if (chapterFilter !== 'all' && entry.chapterId !== chapterFilter) return false;
      if (categoryFilter !== 'all' && entry.category !== categoryFilter) return false;
      if (!q) return true;
      const faq = faqById.get(entry.questionId);
      const ch = chapterById.get(entry.chapterId);
      const hay = `${faq?.question ?? ''} ${entry.topic} ${ch?.title ?? ''} ${entry.whyWrong} ${entry.correctApproach} ${MISTAKE_CATEGORY_MAP[entry.category].label}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allEntries, statusTab, subjectFilter, chapterFilter, categoryFilter, searchQuery, faqById, chapterById]);

  const safeRevIndex =
    filteredEntries.length > 0 ? Math.min(revisionIndex, filteredEntries.length - 1) : 0;
  const activeRevEntry = filteredEntries[safeRevIndex];
  const activeRevFaq = activeRevEntry ? faqById.get(activeRevEntry.questionId) : undefined;
  const activeRevChapter = activeRevEntry ? chapterById.get(activeRevEntry.chapterId) : undefined;

  const startRevision = () => {
    if (filteredEntries.length === 0) return;
    setRevisionIndex(0);
    setRevealAnswer(false);
    setRevisionMode(true);
  };

  if (revisionMode && activeRevEntry && activeRevFaq) {
    const catMeta = MISTAKE_CATEGORY_MAP[activeRevEntry.category];
    const subjMeta = SUBJECT_MAP[activeRevEntry.subject];
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setRevisionMode(false)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Notebook
          </button>
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            Revision {safeRevIndex + 1} of {filteredEntries.length}
          </span>
        </div>

        <article className="rounded-2xl border border-line bg-card p-5 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span className={`font-semibold ${subjMeta.accentText}`}>{subjMeta.name}</span>
              {activeRevChapter && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{activeRevChapter.title}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{activeRevEntry.topic}</span>
            </div>
            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${catMeta.badgeClass}`}>
              {catMeta.shortLabel}
            </span>
          </div>

          <div className="space-y-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Re-attempt this question from memory
            </p>
            <h2 className="font-display text-lg sm:text-xl font-medium leading-[1.65] text-ink break-words">
              <MathText text={activeRevFaq.question} />
            </h2>
          </div>

          {!revealAnswer ? (
            <button
              type="button"
              onClick={() => setRevealAnswer(true)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-blue-500/50 bg-blue-50/60 dark:bg-[#19263a] px-4 py-3 text-sm font-semibold text-blue-800 dark:text-[#9cbdf7] hover:bg-blue-100/70 dark:hover:bg-[#1f304a] transition-colors cursor-pointer"
            >
              <Eye className="h-4 w-4" />
              Reveal my mistake note &amp; correct approach
            </button>
          ) : (
            <div className="space-y-4 rounded-xl border border-line bg-sunken p-4 sm:p-5">
              {activeRevEntry.whyWrong && (
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                    Why I got it wrong before
                  </p>
                  <p className="text-sm leading-relaxed text-ink whitespace-pre-line break-words">
                    <MathText text={activeRevEntry.whyWrong} />
                  </p>
                </div>
              )}

              {activeRevEntry.correctApproach && (
                <div className="space-y-1 pt-3 border-t border-line/70">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                    My correct approach
                  </p>
                  <p className="text-sm leading-relaxed text-ink whitespace-pre-line break-words">
                    <MathText text={activeRevEntry.correctApproach} />
                  </p>
                </div>
              )}

              <div className="space-y-1 pt-3 border-t border-line/70">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  Verified Answer
                </p>
                <p className="text-sm font-semibold text-ink break-words">
                  <MathText text={activeRevFaq.answer} />
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRevealAnswer(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                <EyeOff className="h-3.5 w-3.5" />
                Hide answer
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-line">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={filteredEntries.length <= 1}
                onClick={() => {
                  setRevealAnswer(false);
                  setRevisionIndex((prev) =>
                    prev - 1 < 0 ? filteredEntries.length - 1 : prev - 1
                  );
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-elevated px-3.5 py-2 text-xs sm:text-sm font-medium text-ink-soft hover:text-ink disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                type="button"
                disabled={filteredEntries.length <= 1}
                onClick={() => {
                  setRevealAnswer(false);
                  setRevisionIndex((prev) =>
                    prev + 1 >= filteredEntries.length ? 0 : prev + 1
                  );
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-elevated px-3.5 py-2 text-xs sm:text-sm font-medium text-ink-soft hover:text-ink disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onMarkRevised(activeRevEntry.questionId, false);
                  setRevealAnswer(false);
                  if (filteredEntries.length > 1) {
                    setRevisionIndex((prev) =>
                      prev + 1 >= filteredEntries.length ? 0 : prev + 1
                    );
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/70 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/35 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-300 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Revise again later
              </button>
              <button
                type="button"
                onClick={() => {
                  onMarkRevised(activeRevEntry.questionId, true);
                  setRevealAnswer(false);
                  if (filteredEntries.length <= 1) setRevisionMode(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
              >
                <Check className="h-4 w-4" />
                Mark resolved
              </button>
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Mistake Notebook
          </h1>
          <p className="text-sm sm:text-base text-ink-soft">
            Log why each mistake happened, record the right approach, and revise unresolved errors until they stick.
          </p>
        </div>

        <button
          type="button"
          disabled={filteredEntries.length === 0}
          onClick={startRevision}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="h-4 w-4" />
          Revision mode ({filteredEntries.length})
        </button>
      </div>

      {/* KPI Strip — strictly real counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-line bg-card p-4 sm:p-5 space-y-1">
          <p className="text-xs font-medium text-ink-muted">Unresolved</p>
          <p className={`font-display text-3xl font-bold tabular-nums ${unresolvedCount > 0 ? 'text-amber-800 dark:text-amber-300' : 'text-ink'}`}>
            {unresolvedCount}
          </p>
          <p className="text-xs text-ink-muted">Needs revision</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-4 sm:p-5 space-y-1">
          <p className="text-xs font-medium text-ink-muted">Resolved</p>
          <p className="font-display text-3xl font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
            {resolvedCount}
          </p>
          <p className="text-xs text-ink-muted">Revised &amp; cleared</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-4 sm:p-5 space-y-1">
          <p className="text-xs font-medium text-ink-muted">Total Saved</p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            {allEntries.length}
          </p>
          <p className="text-xs text-ink-muted">Across all subjects</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-4 sm:p-5 space-y-1">
          <p className="text-xs font-medium text-ink-muted">Missed Not Logged</p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            {unloggedWrongAttempts.length}
          </p>
          <p className="text-xs text-ink-muted">From quiz attempts</p>
        </div>
      </div>

      {/* Real unlogged wrong attempts banner */}
      {unloggedWrongAttempts.length > 0 && (
        <section className="rounded-xl border border-amber-300/60 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Recently missed questions not yet in your notebook
              </h2>
              <p className="text-xs text-ink-soft">
                Categorize your real missed attempts and note why you got them wrong.
              </p>
            </div>
          </div>
          <div className="divide-y divide-line/60 rounded-lg border border-line bg-card overflow-hidden">
            {unloggedWrongAttempts.slice(0, 3).map((att) => {
              const faq = faqById.get(att.questionId);
              if (!faq) return null;
              const subjMeta = SUBJECT_MAP[faq.subject];
              return (
                <div
                  key={att.questionId}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[11px] text-ink-muted">
                      <span className={`font-semibold ${subjMeta.accentText}`}>{subjMeta.shortName}</span> · {faq.topic} · Missed {att.wrongCount}×
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-ink line-clamp-1">
                      <MathText text={faq.question} />
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingQuestion(faq)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-elevated px-3 py-1.5 text-xs font-semibold text-blue-800 dark:text-[#86aef5] hover:border-blue-500 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <NotebookPen className="h-3.5 w-3.5" />
                    Add to notebook
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Empty onboarding state when nothing saved yet */}
      {allEntries.length === 0 ? (
        <div className="rounded-2xl border border-line bg-card p-10 sm:p-14 text-center space-y-4">
          <NotebookPen className="mx-auto h-9 w-9 text-ink-muted" />
          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
              Your Mistake Notebook is empty
            </h2>
            <p className="text-sm leading-relaxed text-ink-soft">
              Open any chapter’s PYQs or FAQs and click the <strong className="font-medium text-ink">notebook icon</strong> on a question card to save it here with its mistake type, personal reason, and correct approach. Everything stays private on your device.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseChapters}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] cursor-pointer"
          >
            Browse Chapters
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <>
          {/* Status tabs (Unresolved separated from Resolved) */}
          <div className="border-b border-line">
            <div className="flex items-center gap-6 overflow-x-auto clean-scroll">
              {(
                [
                  { id: 'unresolved', label: 'Unresolved', count: unresolvedCount },
                  { id: 'resolved', label: 'Resolved', count: resolvedCount },
                  { id: 'all', label: 'All Saved', count: allEntries.length },
                ] as const
              ).map((tab) => {
                const active = statusTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setStatusTab(tab.id);
                      setRevisionIndex(0);
                    }}
                    className={`relative inline-flex items-center gap-2 pb-3.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-ink font-semibold' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-xs text-ink-muted tabular-nums">({tab.count})</span>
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

          {/* Filters */}
          <div className="space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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
                    onClick={() => {
                      setSubjectFilter(item.id);
                      setChapterFilter('all');
                    }}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      subjectFilter === item.id
                        ? 'bg-card text-ink shadow-xs'
                        : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <select
                  aria-label="Filter by chapter"
                  value={chapterFilter}
                  onChange={(e) => setChapterFilter(e.target.value)}
                  className="rounded-lg border border-line-strong bg-card px-3 py-2 text-xs sm:text-sm text-ink focus:border-blue-500 focus:outline-none"
                >
                  <option value="all">All chapters</option>
                  {chapterOptions.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {SUBJECT_MAP[ch.subject].shortName} · {ch.number}. {ch.title}
                    </option>
                  ))}
                </select>

                <div className="relative sm:w-60">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search mistakes or notes..."
                    className="w-full rounded-lg border border-line-strong bg-card pl-9 pr-8 py-2 text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Category filter strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto clean-scroll pb-0.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`px-3 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === 'all'
                    ? 'border-blue-600 bg-blue-50/75 dark:bg-[#1e2c42] text-blue-800 dark:text-[#9cbdf7]'
                    : 'border-line bg-card text-ink-soft hover:text-ink'
                }`}
              >
                All categories
              </button>
              {MISTAKE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === cat.id
                      ? cat.badgeClass
                      : 'border-line bg-card text-ink-soft hover:text-ink'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          {filteredEntries.length === 0 ? (
            <div className="rounded-xl border border-line bg-card p-10 text-center space-y-2.5">
              <p className="font-display text-base font-semibold text-ink">
                No mistakes match these filters
              </p>
              <p className="text-xs sm:text-sm text-ink-muted">
                {statusTab === 'unresolved' && unresolvedCount === 0
                  ? 'Great work — all saved mistakes are marked resolved!'
                  : 'Try resetting your chapter, category, or search filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredEntries.map((entry) => {
                const faq = faqById.get(entry.questionId);
                const ch = chapterById.get(entry.chapterId);
                if (!faq || !ch) return null;
                const subjMeta = SUBJECT_MAP[entry.subject];
                const catMeta = MISTAKE_CATEGORY_MAP[entry.category];

                return (
                  <article
                    key={entry.questionId}
                    className={`rounded-xl border bg-card p-5 sm:p-6 space-y-4 ${
                      entry.resolved
                        ? 'border-emerald-500/30'
                        : 'border-line'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                          <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${catMeta.badgeClass}`}>
                            {catMeta.label}
                          </span>
                          <span className={`font-semibold ${subjMeta.accentText}`}>{subjMeta.name}</span>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => onOpenChapter(ch, faq.isPyq ? 'pyqs' : 'faqs')}
                            className="hover:text-ink hover:underline cursor-pointer"
                          >
                            {ch.number}. {ch.title}
                          </button>
                          <span aria-hidden="true">·</span>
                          <span>{entry.topic}</span>
                          {entry.revisionCount > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">Revised {entry.revisionCount}×</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingQuestion(faq)}
                          aria-label="Edit mistake entry"
                          className="p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-elevated cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        {confirmDeleteId === entry.questionId ? (
                          <div className="flex items-center gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteMistake(entry.questionId);
                                setConfirmDeleteId(null);
                              }}
                              className="font-semibold text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-ink-muted hover:text-ink cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(entry.questionId)}
                            aria-label="Delete mistake entry"
                            className="p-1.5 rounded-md text-ink-muted hover:text-red-700 dark:hover:text-red-400 hover:bg-elevated cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="text-sm sm:text-[15px] font-medium leading-[1.68] text-ink break-words">
                      <MathText text={faq.question} />
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="rounded-lg border border-amber-300/60 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 px-4 py-3 space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                          Why I made this mistake
                        </p>
                        <p className="text-xs sm:text-sm leading-relaxed text-ink whitespace-pre-line break-words">
                          {entry.whyWrong ? <MathText text={entry.whyWrong} /> : <span className="text-ink-muted italic">No personal reason added yet.</span>}
                        </p>
                      </div>

                      <div className="rounded-lg border border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/20 px-4 py-3 space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                          Correct approach
                        </p>
                        <p className="text-xs sm:text-sm leading-relaxed text-ink whitespace-pre-line break-words">
                          {entry.correctApproach ? <MathText text={entry.correctApproach} /> : <span className="text-ink-muted italic">Add your takeaway or solution note.</span>}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-line/70">
                      <button
                        type="button"
                        onClick={() => onToggleResolved(entry.questionId)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          entry.resolved
                            ? 'border-emerald-600/60 bg-emerald-50/75 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                            : 'border-line-strong bg-elevated text-ink-soft hover:text-ink'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {entry.resolved ? 'Resolved — click to reopen' : 'Mark as resolved'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenChapter(ch, faq.isPyq ? 'pyqs' : 'faqs')}
                        className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
                      >
                        Open chapter
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      <MistakeNotebookModal
        isOpen={Boolean(editingQuestion)}
        question={editingQuestion}
        existing={editingQuestion ? mistakeEntries[editingQuestion.id] : undefined}
        onClose={() => setEditingQuestion(null)}
        onSave={onSaveMistake}
        onDelete={onDeleteMistake}
      />
    </div>
  );
}
