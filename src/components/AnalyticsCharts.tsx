import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SUBJECT_MAP } from '../data';
import {
  Chapter,
  DailyActivityEntry,
  FrequentQuestion,
  QuestionAttempt,
  SrsItem,
  SubjectId,
  WorkspaceTab,
} from '../types';
import {
  buildActivityTimeline,
  getLocalDateIso,
  getQuestionMasteryStatus,
} from '../utils/spacedRepetition';

export interface SummaryTopicItem {
  key: string;
  chapterId: string;
  chapterTitle: string;
  subject: SubjectId;
  topic: string;
  attempted: number;
  accuracy: number | null;
  unresolvedWrong: number;
}

interface AnalyticsChartsProps {
  scopedQuestions: FrequentQuestion[];
  questionSrs: Record<string, SrsItem>;
  questionAttempts: Record<string, QuestionAttempt>;
  dailyActivity: Record<string, DailyActivityEntry>;
  topicRows: SummaryTopicItem[];
  chapterById: Map<string, Chapter>;
  onOpenChapter: (chapter: Chapter, tab: WorkspaceTab) => void;
}

export function AnalyticsCharts({
  scopedQuestions,
  questionSrs,
  questionAttempts,
  dailyActivity,
  topicRows,
  chapterById,
  onOpenChapter,
}: AnalyticsChartsProps) {
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const today = getLocalDateIso();

  const timeline = useMemo(() => buildActivityTimeline(dailyActivity, 14), [dailyActivity]);
  const maxActions = useMemo(
    () => Math.max(4, ...timeline.map((d) => d.totalActions)),
    [timeline]
  );

  const total14DayActions = useMemo(
    () => timeline.reduce((sum, d) => sum + d.totalActions, 0),
    [timeline]
  );
  const total14DayQuestions = useMemo(
    () => timeline.reduce((sum, d) => sum + d.questionsAttempted, 0),
    [timeline]
  );
  const total14DayCards = useMemo(
    () => timeline.reduce((sum, d) => sum + d.cardsReviewed, 0),
    [timeline]
  );

  const activeDay =
    timeline.find((d) => d.date === hoveredDate) ??
    timeline[timeline.length - 1];

  const mastery = useMemo(() => {
    const counts = { mastered: 0, learning: 0, due: 0, unseen: 0 };
    for (const q of scopedQuestions) {
      const status = getQuestionMasteryStatus(q.id, questionSrs, questionAttempts, today);
      counts[status] += 1;
    }
    const total = Math.max(1, scopedQuestions.length);
    const completionPct = Math.round(((counts.mastered + counts.learning) / total) * 100);
    return { ...counts, total: scopedQuestions.length, completionPct };
  }, [scopedQuestions, questionSrs, questionAttempts, today]);

  const weakTopics = useMemo(
    () =>
      topicRows
        .filter((r) => r.unresolvedWrong > 0 || (r.accuracy !== null && r.accuracy < 60))
        .slice(0, 4),
    [topicRows]
  );

  const strongTopics = useMemo(
    () =>
      topicRows
        .filter((r) => r.attempted >= 1 && r.unresolvedWrong === 0 && (r.accuracy ?? 0) >= 80)
        .sort((a, b) => (b.accuracy ?? 0) - (a.accuracy ?? 0) || b.attempted - a.attempted)
        .slice(0, 4),
    [topicRows]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 14-Day Activity Chart */}
        <section className="lg:col-span-7 rounded-xl border border-line bg-card p-5 sm:p-6 space-y-5 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Progress Over Time (Last 14 Days)
              </h2>
              <p className="text-xs text-ink-muted tabular-nums">
                {total14DayActions > 0
                  ? `${total14DayQuestions} questions · ${total14DayCards} flashcards reviewed`
                  : 'Recorded automatically from your real sessions'}
              </p>
            </div>

            {activeDay && (
              <div className="text-right text-xs tabular-nums">
                <p className="font-semibold text-ink">{activeDay.label}</p>
                <p className="text-ink-muted">
                  {activeDay.totalActions > 0
                    ? `${activeDay.questionsAttempted} Q${activeDay.accuracy !== null ? ` (${activeDay.accuracy}%)` : ''} · ${activeDay.cardsReviewed} cards`
                    : 'No activity recorded'}
                </p>
              </div>
            )}
          </div>

          <div
            className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5 items-end h-36 pt-3 pb-1 border-b border-line"
            role="img"
            aria-label="14 day revision activity bar chart"
          >
            {timeline.map((day) => {
              const qHeight = (day.questionsAttempted / maxActions) * 100;
              const cHeight = (day.cardsReviewed / maxActions) * 100;
              const isSelected = activeDay?.date === day.date;

              return (
                <button
                  key={day.date}
                  type="button"
                  onMouseEnter={() => setHoveredDate(day.date)}
                  onFocus={() => setHoveredDate(day.date)}
                  onClick={() => setHoveredDate(day.date)}
                  aria-label={`${day.label}: ${day.questionsAttempted} questions, ${day.cardsReviewed} cards`}
                  className="group flex flex-col justify-end items-center h-full cursor-pointer focus:outline-none"
                >
                  <div
                    className={`w-full max-w-[20px] flex flex-col justify-end overflow-hidden rounded-t-sm transition-opacity ${
                      day.totalActions === 0
                        ? 'h-1 bg-sunken'
                        : isSelected
                          ? 'opacity-100'
                          : 'opacity-80 group-hover:opacity-100'
                    }`}
                    style={
                      day.totalActions > 0
                        ? { height: `${Math.max(8, qHeight + cHeight)}%` }
                        : undefined
                    }
                  >
                    {day.cardsReviewed > 0 && (
                      <div
                        className="w-full bg-emerald-600/85 dark:bg-emerald-400/80"
                        style={{
                          height: `${(day.cardsReviewed / Math.max(1, day.totalActions)) * 100}%`,
                        }}
                      />
                    )}
                    {day.questionsAttempted > 0 && (
                      <div
                        className="w-full bg-blue-700 dark:bg-[#5c8ce6]"
                        style={{
                          height: `${(day.questionsAttempted / Math.max(1, day.totalActions)) * 100}%`,
                        }}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-700 dark:bg-[#5c8ce6]" />
                Questions attempted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600/85 dark:bg-emerald-400/80" />
                Flashcards reviewed
              </span>
            </div>
            <span className="tabular-nums">
              {timeline[0]?.label} – {timeline[timeline.length - 1]?.label}
            </span>
          </div>
        </section>

        {/* Revision Completion & Mastery Breakdown */}
        <section className="lg:col-span-5 rounded-xl border border-line bg-card p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0">
          <div className="space-y-1">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-bold text-ink">
                Revision Completion
              </h2>
              <span className="font-mono text-lg font-bold text-ink tabular-nums">
                {mastery.completionPct}%
              </span>
            </div>
            <p className="text-xs text-ink-muted tabular-nums">
              {mastery.mastered + mastery.learning} of {mastery.total} questions actively retained or scheduled
            </p>
          </div>

          {/* Stacked Bar */}
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-sunken">
            {mastery.total > 0 && (
              <>
                <div
                  className="bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
                  style={{ width: `${(mastery.mastered / mastery.total) * 100}%` }}
                  title={`Mastered: ${mastery.mastered}`}
                />
                <div
                  className="bg-blue-700 dark:bg-[#5c8ce6] transition-all duration-300"
                  style={{ width: `${(mastery.learning / mastery.total) * 100}%` }}
                  title={`Scheduled: ${mastery.learning}`}
                />
                <div
                  className="bg-amber-600 dark:bg-amber-400 transition-all duration-300"
                  style={{ width: `${(mastery.due / mastery.total) * 100}%` }}
                  title={`Due now: ${mastery.due}`}
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
            <div className="rounded-lg border border-line bg-sunken/70 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                Mastered (14d+)
              </span>
              <p className="mt-1 font-display text-lg font-bold text-ink">{mastery.mastered}</p>
            </div>
            <div className="rounded-lg border border-line bg-sunken/70 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                <span className="h-2 w-2 rounded-full bg-blue-700 dark:bg-[#5c8ce6]" />
                Scheduled
              </span>
              <p className="mt-1 font-display text-lg font-bold text-ink">{mastery.learning}</p>
            </div>
            <div className="rounded-lg border border-line bg-sunken/70 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                <span className="h-2 w-2 rounded-full bg-amber-600 dark:bg-amber-400" />
                Due Now / Missed
              </span>
              <p className="mt-1 font-display text-lg font-bold text-ink">{mastery.due}</p>
            </div>
            <div className="rounded-lg border border-line bg-sunken/70 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                <span className="h-2 w-2 rounded-full bg-line-strong" />
                Unseen
              </span>
              <p className="mt-1 font-display text-lg font-bold text-ink">{mastery.unseen}</p>
            </div>
          </div>
        </section>
      </div>

      {/* Strong vs Weak Topics side-by-side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-xl border border-line bg-card p-5 space-y-3 min-w-0">
          <h3 className="font-display text-sm font-bold text-red-700 dark:text-red-400">
            Weak Topics to Revise First
          </h3>
          {weakTopics.length === 0 ? (
            <p className="text-xs text-ink-muted py-2">
              No weak topics flagged right now — keep attempting MCQs to surface gaps early.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {weakTopics.map((row) => {
                const ch = chapterById.get(row.chapterId);
                const meta = SUBJECT_MAP[row.subject];
                return (
                  <li key={row.key} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{row.topic}</p>
                      <p className="text-xs text-ink-muted truncate">
                        <span className={meta.accentText}>{meta.shortName}</span> · {row.chapterTitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono text-xs font-semibold text-red-700 dark:text-red-400 tabular-nums">
                        {row.accuracy !== null ? `${row.accuracy}%` : `${row.unresolvedWrong} wrong`}
                      </span>
                      {ch && (
                        <button
                          type="button"
                          onClick={() => onOpenChapter(ch, 'pyqs')}
                          className="text-blue-800 dark:text-[#86aef5] hover:underline cursor-pointer"
                          aria-label={`Open ${row.chapterTitle}`}
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-line bg-card p-5 space-y-3 min-w-0">
          <h3 className="font-display text-sm font-bold text-emerald-800 dark:text-emerald-300">
            Strong Topics
          </h3>
          {strongTopics.length === 0 ? (
            <p className="text-xs text-ink-muted py-2">
              Topics with 80%+ accuracy and zero unresolved mistakes appear here automatically.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {strongTopics.map((row) => {
                const meta = SUBJECT_MAP[row.subject];
                return (
                  <li key={row.key} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{row.topic}</p>
                      <p className="text-xs text-ink-muted truncate">
                        <span className={meta.accentText}>{meta.shortName}</span> · {row.chapterTitle}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-300 tabular-nums shrink-0">
                      {row.accuracy}% ({row.attempted})
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
