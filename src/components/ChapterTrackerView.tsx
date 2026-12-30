import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleCheckBig,
  Clock,
  Layers,
  ListChecks,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_CHAPTERS, SUBJECT_MAP, SUBJECTS } from '../data';
import {
  Chapter,
  ChapterProgress,
  ChapterStageKey,
  SubjectId,
  WorkspaceTab,
} from '../types';
import { CHAPTER_STAGES } from '../utils/learningMeta';

interface ChapterTrackerViewProps {
  chapterProgress: Record<string, ChapterProgress>;
  onToggleStage: (chapterId: string, stage: ChapterStageKey) => void;
  onSetConfirmedComplete: (chapterId: string, confirmed: boolean) => void;
  onResetChapter: (chapterId: string) => void;
  onOpenChapter: (chapter: Chapter, tab: WorkspaceTab) => void;
}

type StatusFilter = 'all' | 'not_started' | 'in_progress' | 'ready' | 'completed';
type ClassFilter = 'all' | 'Class 11' | 'Class 12';
type ChapterStatus = 'not_started' | 'in_progress' | 'ready' | 'completed';

const STAGE_GROUPS: Array<'Foundation' | 'Practice' | 'Revision'> = [
  'Foundation',
  'Practice',
  'Revision',
];

function getChapterStats(progress?: ChapterProgress): {
  completedStages: number;
  pct: number;
  status: ChapterStatus;
} {
  const total = CHAPTER_STAGES.length;
  let completedStages = 0;
  if (progress?.stages) {
    for (const st of CHAPTER_STAGES) {
      if (progress.stages[st.key]) completedStages += 1;
    }
  }
  const pct = Math.round((completedStages / total) * 100);

  let status: ChapterStatus = 'not_started';
  if (progress?.confirmedComplete && completedStages === total) {
    status = 'completed';
  } else if (completedStages === total) {
    status = 'ready';
  } else if (completedStages > 0) {
    status = 'in_progress';
  }
  return { completedStages, pct, status };
}

function formatRelativeDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = Date.now() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function ChapterTrackerView({
  chapterProgress,
  onToggleStage,
  onSetConfirmedComplete,
  onResetChapter,
  onOpenChapter,
}: ChapterTrackerViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [classFilter, setClassFilter] = useState<ClassFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);
  const [confirmResetId, setConfirmResetId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const totalChapters = ALL_CHAPTERS.length;
    const totalPossibleStages = totalChapters * CHAPTER_STAGES.length;

    let totalCheckedStages = 0;
    let confirmedCount = 0;
    let readyCount = 0;
    let inProgressCount = 0;

    const bySubject: Record<
      SubjectId,
      { chapters: number; confirmed: number; checkedStages: number; totalStages: number }
    > = {
      physics: { chapters: 0, confirmed: 0, checkedStages: 0, totalStages: 0 },
      chemistry: { chapters: 0, confirmed: 0, checkedStages: 0, totalStages: 0 },
      mathematics: { chapters: 0, confirmed: 0, checkedStages: 0, totalStages: 0 },
    };

    const class11 = { chapters: 0, confirmed: 0, checkedStages: 0, totalStages: 0 };
    const class12 = { chapters: 0, confirmed: 0, checkedStages: 0, totalStages: 0 };

    for (const ch of ALL_CHAPTERS) {
      const stats = getChapterStats(chapterProgress[ch.id]);
      totalCheckedStages += stats.completedStages;
      if (stats.status === 'completed') confirmedCount += 1;
      else if (stats.status === 'ready') readyCount += 1;
      else if (stats.status === 'in_progress') inProgressCount += 1;

      const subBucket = bySubject[ch.subject];
      subBucket.chapters += 1;
      subBucket.checkedStages += stats.completedStages;
      subBucket.totalStages += CHAPTER_STAGES.length;
      if (stats.status === 'completed') subBucket.confirmed += 1;

      if (ch.classLevel === 'Class 11' || ch.classLevel === 'Class 11–12') {
        class11.chapters += 1;
        class11.checkedStages += stats.completedStages;
        class11.totalStages += CHAPTER_STAGES.length;
        if (stats.status === 'completed') class11.confirmed += 1;
      }
      if (ch.classLevel === 'Class 12' || ch.classLevel === 'Class 11–12') {
        class12.chapters += 1;
        class12.checkedStages += stats.completedStages;
        class12.totalStages += CHAPTER_STAGES.length;
        if (stats.status === 'completed') class12.confirmed += 1;
      }
    }

    const overallStagePct = Math.round((totalCheckedStages / Math.max(1, totalPossibleStages)) * 100);
    const hasCombinedChapters = ALL_CHAPTERS.some((c) => c.classLevel === 'Class 11–12');

    return {
      totalChapters,
      totalPossibleStages,
      totalCheckedStages,
      overallStagePct,
      confirmedCount,
      readyCount,
      inProgressCount,
      notStartedCount: totalChapters - confirmedCount - readyCount - inProgressCount,
      bySubject,
      class11,
      class12,
      hasCombinedChapters,
    };
  }, [chapterProgress]);

  const recentlyUpdated = useMemo(() => {
    return ALL_CHAPTERS.filter((ch) => Boolean(chapterProgress[ch.id]?.updatedAt))
      .map((ch) => ({
        chapter: ch,
        progress: chapterProgress[ch.id],
        stats: getChapterStats(chapterProgress[ch.id]),
      }))
      .sort((a, b) => (b.progress.updatedAt > a.progress.updatedAt ? 1 : -1))
      .slice(0, 5);
  }, [chapterProgress]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_CHAPTERS.filter((ch) => {
      if (subjectFilter !== 'all' && ch.subject !== subjectFilter) return false;
      if (classFilter === 'Class 11' && ch.classLevel === 'Class 12') return false;
      if (classFilter === 'Class 12' && ch.classLevel === 'Class 11') return false;
      const stats = getChapterStats(chapterProgress[ch.id]);
      if (statusFilter !== 'all' && stats.status !== statusFilter) return false;
      if (q) {
        const hay = `${ch.title} ${ch.number} ${SUBJECT_MAP[ch.subject].name} ${ch.topics.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjectFilter, classFilter, statusFilter, searchQuery, chapterProgress]);

  const hasFilters =
    subjectFilter !== 'all' ||
    classFilter !== 'all' ||
    statusFilter !== 'all' ||
    searchQuery.trim().length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <ListChecks className="h-4 w-4" />
          Manual 9-Stage Chapter Checklist
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          Chapter Completion Tracker
        </h1>
        <p className="text-sm sm:text-base text-ink-soft max-w-2xl">
          Track theory, notes, practice, PYQs, revisions, and tests independently for every chapter. Chapters are marked complete only after your explicit confirmation.
        </p>
      </div>

      {/* Overall + Class 11 & Class 12 cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Overall */}
        <section className="rounded-xl border border-line bg-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-ink">Overall Progress</h2>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {summary.overallStagePct}% stages
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-ink tabular-nums">
            {summary.confirmedCount}
            <span className="text-sm font-normal text-ink-muted">
              /{summary.totalChapters} confirmed complete
            </span>
          </p>
          <div className="h-2 w-full overflow-hidden rounded-full bg-sunken">
            <div
              className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
              style={{ width: `${summary.overallStagePct}%` }}
            />
          </div>
          <p className="text-xs text-ink-muted tabular-nums">
            {summary.totalCheckedStages}/{summary.totalPossibleStages} stages checked
            {summary.readyCount > 0 ? ` · ${summary.readyCount} awaiting confirm` : ''}
          </p>
        </section>

        {/* Class 11 */}
        <section className="rounded-xl border border-line bg-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-ink">Class 11</h2>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {Math.round((summary.class11.checkedStages / Math.max(1, summary.class11.totalStages)) * 100)}%
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-ink tabular-nums">
            {summary.class11.confirmed}
            <span className="text-sm font-normal text-ink-muted">
              /{summary.class11.chapters} complete
            </span>
          </p>
          <div className="h-2 w-full overflow-hidden rounded-full bg-sunken">
            <div
              className="h-full rounded-full bg-blue-700 dark:bg-[#5c8ce6] transition-all duration-300"
              style={{
                width: `${Math.round((summary.class11.checkedStages / Math.max(1, summary.class11.totalStages)) * 100)}%`,
              }}
            />
          </div>
          <p className="text-xs text-ink-muted tabular-nums">
            {summary.class11.checkedStages}/{summary.class11.totalStages} stages checked
            {summary.hasCombinedChapters ? ' (includes Class 11–12 chapters)' : ''}
          </p>
        </section>

        {/* Class 12 */}
        <section className="rounded-xl border border-line bg-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-ink">Class 12</h2>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {Math.round((summary.class12.checkedStages / Math.max(1, summary.class12.totalStages)) * 100)}%
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-ink tabular-nums">
            {summary.class12.confirmed}
            <span className="text-sm font-normal text-ink-muted">
              /{summary.class12.chapters} complete
            </span>
          </p>
          <div className="h-2 w-full overflow-hidden rounded-full bg-sunken">
            <div
              className="h-full rounded-full bg-amber-600 dark:bg-amber-400 transition-all duration-300"
              style={{
                width: `${Math.round((summary.class12.checkedStages / Math.max(1, summary.class12.totalStages)) * 100)}%`,
              }}
            />
          </div>
          <p className="text-xs text-ink-muted tabular-nums">
            {summary.class12.checkedStages}/{summary.class12.totalStages} stages checked
            {summary.hasCombinedChapters ? ' (includes Class 11–12 chapters)' : ''}
          </p>
        </section>
      </div>

      {/* Subject-wise progress bars */}
      <section className="rounded-xl border border-line bg-card p-5 space-y-4">
        <h2 className="font-display text-sm font-semibold text-ink">Subject-wise Progress</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SUBJECTS.map((sub) => {
            const b = summary.bySubject[sub.id];
            const pct = Math.round((b.checkedStages / Math.max(1, b.totalStages)) * 100);
            return (
              <div key={sub.id} className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`font-semibold ${sub.accentText}`}>{sub.name}</span>
                  <span className="font-mono text-ink-muted tabular-nums">
                    {b.confirmed}/{b.chapters} done · {pct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-sunken">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${sub.accentBar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[11px] text-ink-muted tabular-nums">
                  {b.checkedStages}/{b.totalStages} stages checked
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recently updated strip (strictly real timestamps) */}
      {recentlyUpdated.length > 0 && (
        <section className="rounded-xl border border-line bg-card px-4 py-3.5 sm:px-5 space-y-2.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <Clock className="h-3.5 w-3.5" />
            Recently updated chapters
          </p>
          <div className="flex flex-wrap gap-2">
            {recentlyUpdated.map(({ chapter, progress, stats }) => {
              const meta = SUBJECT_MAP[chapter.subject];
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => setExpandedChapterId(chapter.id)}
                  className="inline-flex items-center gap-2 rounded-lg border border-line bg-sunken/60 px-3 py-1.5 text-xs text-ink-soft hover:text-ink hover:border-line-strong transition-colors cursor-pointer max-w-full"
                >
                  <span className={`font-semibold shrink-0 ${meta.accentText}`}>
                    {meta.shortName}
                  </span>
                  <span className="truncate max-w-[180px] text-ink font-medium">
                    {chapter.title}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums shrink-0">
                    {stats.completedStages}/9 · {formatRelativeDate(progress.updatedAt)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Filters toolbar */}
      <div className="rounded-xl border border-line bg-card p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chapter or topic..."
              className="w-full rounded-lg border border-line-strong bg-canvas pl-9 pr-9 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by class"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value as ClassFilter)}
            className="rounded-lg border border-line-strong bg-canvas px-3 py-2 text-sm text-ink focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Classes</option>
            <option value="Class 11">Class 11</option>
            <option value="Class 12">Class 12</option>
          </select>

          <select
            aria-label="Filter by completion status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="rounded-lg border border-line-strong bg-canvas px-3 py-2 text-sm text-ink focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Statuses ({summary.totalChapters})</option>
            <option value="not_started">Not Started ({summary.notStartedCount})</option>
            <option value="in_progress">In Progress ({summary.inProgressCount})</option>
            <option value="ready">Ready to Confirm ({summary.readyCount})</option>
            <option value="completed">Completed ({summary.confirmedCount})</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-line/60">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', ...SUBJECTS.map((s) => s.id)] as const).map((sub) => {
              const active = subjectFilter === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSubjectFilter(sub)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'border-blue-600 bg-blue-50/80 dark:bg-[#1e2c42] text-blue-800 dark:text-[#86aef5]'
                      : 'border-line bg-sunken/50 text-ink-soft hover:text-ink'
                  }`}
                >
                  {sub === 'all' ? 'All Subjects' : SUBJECT_MAP[sub].name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-ink-muted">
            <span className="tabular-nums">
              Showing {filteredChapters.length} of {summary.totalChapters} chapters
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSubjectFilter('all');
                  setClassFilter('all');
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="font-medium text-ink-soft hover:text-ink underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chapter checklist cards */}
      {filteredChapters.length === 0 ? (
        <div className="rounded-xl border border-line bg-card p-10 text-center space-y-2">
          <p className="font-display text-lg font-bold text-ink">No chapters match these filters</p>
          <p className="text-sm text-ink-soft">
            Clear your search or choose another completion status to view chapters.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredChapters.map((ch) => {
            const meta = SUBJECT_MAP[ch.subject];
            const progress = chapterProgress[ch.id];
            const stats = getChapterStats(progress);
            const isExpanded = expandedChapterId === ch.id;
            const pendingCount = CHAPTER_STAGES.length - stats.completedStages;

            const statusBadge =
              stats.status === 'completed'
                ? {
                    label: 'Completed',
                    className:
                      'text-emerald-800 dark:text-emerald-300 border-emerald-300/70 dark:border-emerald-800/70 bg-emerald-50/75 dark:bg-emerald-950/35',
                  }
                : stats.status === 'ready'
                  ? {
                      label: 'Ready to confirm',
                      className:
                        'text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-800/70 bg-amber-50/75 dark:bg-amber-950/35',
                    }
                  : stats.status === 'in_progress'
                    ? {
                        label: 'In progress',
                        className:
                          'text-blue-800 dark:text-blue-300 border-blue-300/70 dark:border-blue-800/70 bg-blue-50/75 dark:bg-blue-950/35',
                      }
                    : {
                        label: 'Not started',
                        className: 'text-ink-muted border-line bg-sunken/70',
                      };

            return (
              <article
                key={ch.id}
                className="rounded-xl border border-line bg-card overflow-hidden transition-colors hover:border-line-strong"
              >
                {/* Accordion summary header */}
                <button
                  type="button"
                  onClick={() => setExpandedChapterId(isExpanded ? null : ch.id)}
                  className="w-full px-4 py-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono text-ink-muted tabular-nums">#{ch.number}</span>
                      <span className={`font-semibold ${meta.accentText}`}>{meta.shortName}</span>
                      <span className="text-ink-muted">{ch.classLevel}</span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusBadge.className}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>

                    <h3 className="font-display text-base sm:text-lg font-bold text-ink truncate">
                      {ch.title}
                    </h3>

                    {/* 9-segment visual stage bar */}
                    <div className="flex items-center gap-1 max-w-md pt-0.5" aria-hidden="true">
                      {CHAPTER_STAGES.map((st) => {
                        const done = Boolean(progress?.stages?.[st.key]);
                        return (
                          <span
                            key={st.key}
                            title={st.label}
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
                              done
                                ? stats.status === 'completed'
                                  ? 'bg-emerald-600 dark:bg-emerald-400'
                                  : 'bg-blue-700 dark:bg-[#5c8ce6]'
                                : 'bg-sunken'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="sm:text-right">
                      <p className="font-display text-lg font-bold text-ink tabular-nums">
                        {stats.completedStages}
                        <span className="text-xs font-normal text-ink-muted">/9 stages</span>
                      </p>
                      <p className="text-[11px] text-ink-muted tabular-nums">
                        {pendingCount === 0
                          ? stats.status === 'completed'
                            ? 'Confirmed done'
                            : 'Confirm to finalize'
                          : `${pendingCount} pending`}
                      </p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-ink-muted shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-ink-muted shrink-0" />
                    )}
                  </div>
                </button>

                {/* Expanded 9-stage manual checklist */}
                {isExpanded && (
                  <div className="border-t border-line bg-canvas/35 px-4 py-5 sm:px-5 space-y-5">
                    {/* Explicit confirmation banner when 9/9 checked */}
                    {stats.status === 'ready' && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/75 dark:bg-amber-950/30 px-4 py-3">
                        <div className="space-y-0.5">
                          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-900 dark:text-amber-200">
                            <Sparkles className="h-4 w-4" />
                            All 9 stages checked — confirm to mark complete
                          </p>
                          <p className="text-xs text-amber-800/90 dark:text-amber-300/85">
                            Sutra never marks a chapter complete automatically. Confirm only when you feel exam-ready.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSetConfirmedComplete(ch.id, true)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 dark:bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Confirm chapter complete
                        </button>
                      </div>
                    )}

                    {stats.status === 'completed' && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-emerald-300/80 dark:border-emerald-800/70 bg-emerald-50/75 dark:bg-emerald-950/30 px-4 py-3">
                        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-900 dark:text-emerald-200">
                          <CircleCheckBig className="h-4 w-4" />
                          Confirmed complete
                          {progress?.confirmedAt ? ` · ${formatRelativeDate(progress.confirmedAt)}` : ''}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSetConfirmedComplete(ch.id, false)}
                          className="text-xs font-medium text-emerald-900 dark:text-emerald-200 underline hover:opacity-80 cursor-pointer self-start sm:self-auto"
                        >
                          Reopen chapter
                        </button>
                      </div>
                    )}

                    {/* 3 grouped columns of manual checkboxes */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {STAGE_GROUPS.map((group) => {
                        const groupStages = CHAPTER_STAGES.filter((s) => s.group === group);
                        return (
                          <div
                            key={group}
                            className="rounded-lg border border-line bg-card p-3.5 space-y-2.5"
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                              {group}
                            </p>
                            <div className="space-y-2">
                              {groupStages.map((st) => {
                                const checked = Boolean(progress?.stages?.[st.key]);
                                return (
                                  <label
                                    key={st.key}
                                    className="flex items-start gap-2.5 text-sm cursor-pointer select-none group"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => onToggleStage(ch.id, st.key)}
                                      className="mt-0.5 h-4 w-4 rounded border-line-strong accent-blue-700 dark:accent-[#5c8ce6] cursor-pointer shrink-0"
                                    />
                                    <span
                                      className={
                                        checked
                                          ? 'text-ink-muted line-through decoration-line-strong'
                                          : 'text-ink-soft group-hover:text-ink transition-colors'
                                      }
                                    >
                                      {st.label}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Footer actions: jump to chapter + manual reset */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line/60">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => onOpenChapter(ch, 'notes')}
                          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1.5 font-medium text-ink-soft hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          Short Notes
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenChapter(ch, 'pyqs')}
                          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1.5 font-medium text-ink-soft hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                          PYQs
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenChapter(ch, 'flashcards')}
                          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1.5 font-medium text-ink-soft hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
                        >
                          <Layers className="h-3.5 w-3.5" />
                          Flashcards
                        </button>
                      </div>

                      {progress && (
                        confirmResetId === ch.id ? (
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-ink-muted">Reset this chapter?</span>
                            <button
                              type="button"
                              onClick={() => {
                                onResetChapter(ch.id);
                                setConfirmResetId(null);
                              }}
                              className="font-semibold text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmResetId(null)}
                              className="text-ink-muted hover:text-ink cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmResetId(ch.id)}
                            className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reset checklist
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
