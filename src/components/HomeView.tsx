import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Clock,
  Flame,
  HelpCircle,
  Layers,
  ListChecks,
  Moon,
  NotebookPen,
  Search,
  Sigma,
  Sun,
  Target,
} from 'lucide-react';
import { ALL_CHAPTERS, SUBJECT_MAP, SUBJECTS } from '../data';
import { ALL_VAULT_FORMULAS } from '../data/formulaVault';
import {
  AppView,
  Chapter,
  Flashcard,
  FrequentQuestion,
  StudyStoreState,
  SubjectId,
  WorkspaceTab,
} from '../types';
import { CHAPTER_STAGES } from '../utils/learningMeta';
import { getLocalDateIso } from '../utils/spacedRepetition';
import { SubjectBlueprint } from './SubjectBlueprint';

interface HomeViewProps {
  allFlashcards: Flashcard[];
  allFaqs: FrequentQuestion[];
  state: StudyStoreState;
  onSelectSubject: (subject: SubjectId) => void;
  onOpenChapter: (chapter: Chapter, tab?: WorkspaceTab) => void;
  onOpenMode: (mode: WorkspaceTab) => void;
  onStartSmartRevision: () => void;
  onOpenSaved: () => void;
  onOpenView?: (view: AppView) => void;
  onSearchJump: (query: string) => void;
  onSetDailyTarget: (target: number) => void;
  onToggleTheme: () => void;
}

const TARGET_PRESETS = [10, 15, 20, 30, 40];

export function HomeView({
  allFlashcards,
  allFaqs,
  state,
  onSelectSubject,
  onOpenChapter,
  onOpenMode,
  onStartSmartRevision,
  onOpenSaved,
  onOpenView,
  onSearchJump,
  onSetDailyTarget,
  onToggleTheme,
}: HomeViewProps) {
  const [query, setQuery] = useState('');
  const [editingTarget, setEditingTarget] = useState(false);

  const today = getLocalDateIso();

  const dashboard = useMemo(() => {
    const dueQuestions = allFaqs.filter((q) => {
      const att = state.questionAttempts[q.id];
      const srs = state.questionSrs[q.id];
      return Boolean((att && !att.isCorrect) || (srs && srs.nextReviewAt <= today));
    }).length;

    const dueCards = allFlashcards.filter((c) => {
      const srs = state.cardSrs[c.id];
      const r = state.cardRatings[c.id];
      return Boolean((srs && srs.nextReviewAt <= today) || r === 'again' || r === 'hard');
    }).length;

    const todayEntry = state.dailyActivity[today];
    const doneToday =
      (todayEntry?.questionsAttempted ?? 0) + (todayEntry?.cardsReviewed ?? 0) ||
      state.reviewedToday;

    const targetPct = Math.min(100, Math.round((doneToday / Math.max(1, state.dailyTarget)) * 100));

    const recentChapters = state.recentChapterIds
      .map((id) => ALL_CHAPTERS.find((c) => c.id === id))
      .filter((c): c is Chapter => Boolean(c))
      .slice(0, 4);

    const unresolvedMistakes = Object.values(state.mistakeEntries).filter((e) => !e.resolved).length;
    const confirmedChapters = ALL_CHAPTERS.filter((ch) => {
      const p = state.chapterProgress[ch.id];
      if (!p?.confirmedComplete) return false;
      return CHAPTER_STAGES.every((st) => Boolean(p.stages?.[st.key]));
    }).length;

    return {
      dueQuestions,
      dueCards,
      totalPending: dueQuestions + dueCards,
      doneToday,
      targetPct,
      savedCount: state.bookmarkedFaqs.length + state.bookmarkedCards.length,
      recentChapters,
      unresolvedMistakes,
      confirmedChapters,
      bookmarkedFormulaCount: state.bookmarkedFormulas.length,
    };
  }, [allFaqs, allFlashcards, state, today]);

  const handleSubmitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchJump(query.trim());
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-5xl flex-col justify-center px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-9">
      {/* Calm, centered hero */}
      <div className="mx-auto max-w-2xl text-center space-y-4">
        <h1 className="font-display text-balance text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-ink">
          Revise JEE faster.
        </h1>
        <p className="text-base sm:text-lg leading-relaxed text-ink-soft">
          Pick a subject to open chapters, or jump straight into spaced-repetition flashcards, PYQ patterns, and short notes.
        </p>

        <form onSubmit={handleSubmitSearch} className="mx-auto flex max-w-md items-center gap-2 pt-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chapter, question, or formula..."
              className="w-full rounded-lg border border-line-strong bg-card pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-elevated border border-line-strong px-4 py-2.5 text-sm font-medium text-ink hover:border-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Personal Daily Study Strip — strictly real persisted data */}
      <section
        aria-label="Daily study dashboard"
        className="rounded-xl border border-line bg-card px-4 py-4 sm:px-5 sm:py-4 space-y-4"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-center">
          {/* Daily target */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Target className="h-3.5 w-3.5 text-blue-700 dark:text-[#86aef5]" />
                Daily target
              </span>
              <button
                type="button"
                onClick={() => setEditingTarget((v) => !v)}
                className="text-[11px] font-medium text-ink-muted hover:text-ink underline cursor-pointer"
              >
                {editingTarget ? 'Done' : 'Edit'}
              </button>
            </div>
            <p className="font-display text-xl font-bold text-ink tabular-nums">
              {dashboard.doneToday}
              <span className="text-sm font-normal text-ink-muted">/{state.dailyTarget}</span>
            </p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunken">
              <div
                className="h-full rounded-full bg-blue-700 dark:bg-[#5c8ce6] transition-all duration-300"
                style={{ width: `${dashboard.targetPct}%` }}
              />
            </div>
          </div>

          {/* Pending revisions */}
          <button
            type="button"
            onClick={onStartSmartRevision}
            className="text-left space-y-1 rounded-lg p-1.5 -m-1.5 hover:bg-elevated/70 transition-colors cursor-pointer min-w-0"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <Clock className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300" />
              Pending revisions
            </span>
            <p
              className={`font-display text-xl font-bold tabular-nums ${
                dashboard.totalPending > 0 ? 'text-amber-800 dark:text-amber-300' : 'text-ink'
              }`}
            >
              {dashboard.totalPending}
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums truncate">
              {dashboard.totalPending > 0
                ? `${dashboard.dueQuestions} Q · ${dashboard.dueCards} cards due`
                : 'Queue clear — start fresh'}
            </p>
          </button>

          {/* Study streak */}
          <div className="space-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <Flame className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
              Study streak
            </span>
            <p className="font-display text-xl font-bold text-ink tabular-nums">
              {state.streakDays} {state.streakDays === 1 ? 'day' : 'days'}
            </p>
            <p className="text-[11px] text-ink-muted truncate">
              {state.streakDays > 0 ? 'Keep revising daily' : 'Starts on first review'}
            </p>
          </div>

          {/* Saved items + quick revision action */}
          <div className="flex flex-col justify-between gap-2 min-w-0">
            <button
              type="button"
              onClick={onOpenSaved}
              className="inline-flex items-center justify-between gap-2 rounded-lg border border-line bg-sunken/70 px-3 py-1.5 text-xs text-ink-soft hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <Bookmark className="h-3.5 w-3.5 text-blue-700 dark:text-[#86aef5] shrink-0" />
                Saved items
              </span>
              <span className="font-mono font-semibold text-ink tabular-nums shrink-0">
                {dashboard.savedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onStartSmartRevision}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] transition-colors cursor-pointer whitespace-nowrap"
            >
              {dashboard.totalPending > 0 ? 'Revise due queue' : 'Quick revision'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Inline daily target preset selector */}
        {editingTarget && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-line/70 text-xs">
            <span className="text-ink-muted">Set daily revision target:</span>
            {TARGET_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  onSetDailyTarget(preset);
                  setEditingTarget(false);
                }}
                className={`px-2.5 py-1 rounded-md border font-mono font-semibold tabular-nums cursor-pointer ${
                  state.dailyTarget === preset
                    ? 'border-blue-600 bg-blue-50/80 dark:bg-[#1e2c42] text-blue-800 dark:text-[#86aef5]'
                    : 'border-line-strong bg-elevated text-ink-soft hover:text-ink'
                }`}
              >
                {preset}/day
              </button>
            ))}
          </div>
        )}

        {/* Recently studied chapters — shown only after real visits */}
        {dashboard.recentChapters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-line/70 text-xs">
            <span className="text-ink-muted shrink-0">Recently studied:</span>
            {dashboard.recentChapters.map((ch) => {
              const meta = SUBJECT_MAP[ch.subject];
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onOpenChapter(ch, 'flashcards')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line bg-sunken/70 px-2.5 py-1 text-ink-soft hover:text-ink hover:border-line-strong transition-colors cursor-pointer max-w-[220px]"
                >
                  <span className={`font-semibold shrink-0 ${meta.accentText}`}>
                    {meta.shortName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{ch.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Clean 3-column Subject Entry */}
      <section aria-label="Subjects" className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SUBJECTS.map((subject) => {
          const chapterCount = ALL_CHAPTERS.filter((c) => c.subject === subject.id).length;
          const cardCount = allFlashcards.filter((c) => c.subject === subject.id).length;
          const masteredCount = allFlashcards.filter(
            (c) => c.subject === subject.id && state.cardRatings[c.id] === 'mastered'
          ).length;

          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => onSelectSubject(subject.id)}
              className="group flex flex-col overflow-hidden rounded-xl border border-line bg-card text-left transition-colors hover:border-line-strong cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <div className="aspect-[16/10] w-full overflow-hidden border-b border-line">
                <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]">
                  <SubjectBlueprint subject={subject.id} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 p-5">
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-ink">
                    {subject.name}
                  </h2>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {chapterCount} chapters · {masteredCount}/{cardCount} reviewed
                  </p>
                </div>
                <ArrowRight
                  className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1 ${subject.accentText}`}
                />
              </div>
            </button>
          );
        })}
      </section>

      {/* Clean 3-action Mode Row */}
      <section aria-label="Study tools" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onOpenMode('flashcards')}
          className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-card px-5 py-4 text-left transition-colors hover:border-line-strong hover:bg-elevated cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <Layers className="h-5 w-5 text-blue-800 dark:text-[#86aef5] shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-ink">Flashcards</p>
              <p className="text-xs text-ink-muted tabular-nums">
                {allFlashcards.length} spaced-review cards
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onOpenMode('faqs')}
          className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-card px-5 py-4 text-left transition-colors hover:border-line-strong hover:bg-elevated cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <HelpCircle className="h-5 w-5 text-amber-800 dark:text-amber-300 shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-ink">PYQs &amp; FAQs</p>
              <p className="text-xs text-ink-muted tabular-nums">
                {allFaqs.length} questions · 3 difficulty tiers
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onOpenMode('notes')}
          className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-card px-5 py-4 text-left transition-colors hover:border-line-strong hover:bg-elevated cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <BookOpen className="h-5 w-5 text-emerald-800 dark:text-emerald-300 shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-ink">Short Notes</p>
              <p className="text-xs text-ink-muted tabular-nums">
                Mind maps &amp; formula sheets
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 shrink-0" />
        </button>
      </section>

      {/* Dedicated Revision Systems: Mistake Notebook, Formula Vault, Chapter Tracker */}
      {onOpenView && (
        <section aria-label="Revision systems" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onOpenView('mistakes')}
            className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-card px-5 py-4 text-left transition-colors hover:border-line-strong hover:bg-elevated cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <NotebookPen className="h-5 w-5 text-rose-700 dark:text-rose-300 shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-ink">Mistake Notebook</p>
                <p className="text-xs text-ink-muted tabular-nums">
                  {dashboard.unresolvedMistakes === 0
                    ? 'No unresolved mistakes'
                    : `${dashboard.unresolvedMistakes} unresolved to revise`}
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onOpenView('formulas')}
            className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-card px-5 py-4 text-left transition-colors hover:border-line-strong hover:bg-elevated cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <Sigma className="h-5 w-5 text-blue-700 dark:text-[#86aef5] shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-ink">Formula Vault</p>
                <p className="text-xs text-ink-muted tabular-nums">
                  {ALL_VAULT_FORMULAS.length} verified · {dashboard.bookmarkedFormulaCount} saved
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onOpenView('tracker')}
            className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-card px-5 py-4 text-left transition-colors hover:border-line-strong hover:bg-elevated cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <ListChecks className="h-5 w-5 text-emerald-700 dark:text-emerald-300 shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-ink">Completion Tracker</p>
                <p className="text-xs text-ink-muted tabular-nums">
                  {dashboard.confirmedChapters}/{ALL_CHAPTERS.length} chapters confirmed
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 shrink-0" />
          </button>
        </section>
      )}

      {/* Quiet night/paper toggle hint */}
      <div className="flex items-center justify-center pt-1">
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
        >
          {state.theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5" />
              Switch to warm paper background
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" />
              Switch to night mode background
            </>
          )}
        </button>
      </div>
    </div>
  );
}
