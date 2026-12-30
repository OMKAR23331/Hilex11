import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Search, X } from 'lucide-react';
import { ALL_CHAPTERS, ALL_FAQS, SUBJECT_MAP } from '../data';
import {
  Chapter,
  Flashcard,
  FrequentQuestion,
  StudyStoreState,
  SubjectId,
  WorkspaceTab,
} from '../types';
import { getQuestionLevelMeta } from '../utils/questionQuality';
import { MathText } from './MathText';

interface ChaptersViewProps {
  subjectFilter: SubjectId | 'all';
  onSubjectFilterChange: (subject: SubjectId | 'all') => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onlyFlagged: boolean;
  onOnlyFlaggedChange: (val: boolean) => void;
  allFlashcards: Flashcard[];
  allFaqs?: FrequentQuestion[];
  state: StudyStoreState;
  preferredTab?: WorkspaceTab;
  onOpenChapter: (chapter: Chapter, initialTab?: WorkspaceTab) => void;
  onToggleBookmarkChapter: (chapterId: string) => void;
}

export function ChaptersView({
  subjectFilter,
  onSubjectFilterChange,
  searchQuery,
  onSearchQueryChange,
  onlyFlagged,
  onOnlyFlaggedChange,
  allFlashcards,
  allFaqs = ALL_FAQS,
  state,
  preferredTab = 'flashcards',
  onOpenChapter,
  onToggleBookmarkChapter,
}: ChaptersViewProps) {
  const [classFilter, setClassFilter] = useState<'all' | '11' | '12'>('all');

  const matchingQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return allFaqs
      .filter((item) => {
        if (subjectFilter !== 'all' && item.subject !== subjectFilter) return false;
        const ch = ALL_CHAPTERS.find((c) => c.id === item.chapterId);
        if (!ch) return false;
        if (classFilter === '11' && !ch.classLevel.includes('11')) return false;
        if (classFilter === '12' && !ch.classLevel.includes('12')) return false;
        const hay = `${item.question} ${item.topic} ${item.answer} ${item.examRef}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 12);
  }, [allFaqs, searchQuery, subjectFilter, classFilter]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_CHAPTERS.filter((chapter) => {
      if (subjectFilter !== 'all' && chapter.subject !== subjectFilter) return false;
      if (classFilter === '11' && !chapter.classLevel.includes('11')) return false;
      if (classFilter === '12' && !chapter.classLevel.includes('12')) return false;
      if (onlyFlagged) {
        const chapterCards = allFlashcards.filter((c) => c.chapterId === chapter.id);
        const hasFlagged = chapterCards.some(
          (c) => state.cardRatings[c.id] === 'hard' || state.cardRatings[c.id] === 'again'
        );
        if (!hasFlagged) return false;
      }
      if (!q) return true;
      return (
        chapter.title.toLowerCase().includes(q) ||
        chapter.summary.toLowerCase().includes(q) ||
        chapter.topics.some((t) => t.toLowerCase().includes(q)) ||
        chapter.notes.formulas.some(
          (f) => f.label.toLowerCase().includes(q) || f.expression.toLowerCase().includes(q)
        ) ||
        chapter.faqs.some((f) => f.question.toLowerCase().includes(q))
      );
    });
  }, [subjectFilter, classFilter, searchQuery, onlyFlagged, allFlashcards, state.cardRatings]);

  const class11Count = useMemo(
    () => ALL_CHAPTERS.filter((c) => c.classLevel.includes('11')).length,
    []
  );
  const class12Count = useMemo(
    () => ALL_CHAPTERS.filter((c) => c.classLevel.includes('12')).length,
    []
  );

  const headingLabel =
    preferredTab === 'pyqs'
      ? 'PYQ Archive'
      : preferredTab === 'faqs'
        ? 'Frequent Questions'
        : preferredTab === 'notes'
          ? 'Short Notes'
          : 'Chapters';

  const subtitleLabel =
    preferredTab === 'pyqs'
      ? 'Pick a chapter to open its 2-column JEE Main & JEE Advanced PYQ Archive.'
      : preferredTab === 'faqs'
        ? 'Pick a chapter to practice its frequently asked JEE questions with hints and solutions.'
        : preferredTab === 'notes'
          ? 'Pick a chapter to open its concise one-page short notes, formula sheet, and mind map.'
          : 'Pick any Class 11 or Class 12 chapter to flip flashcards, practice PYQs, or scan short notes.';

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          {headingLabel}
        </h1>
        <p className="text-sm sm:text-base text-ink-soft">
          {subtitleLabel}
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-sunken w-fit">
              {(
                [
                  { id: 'all', label: 'All Subjects' },
                  { id: 'physics', label: 'Physics' },
                  { id: 'chemistry', label: 'Chemistry' },
                  { id: 'mathematics', label: 'Mathematics' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSubjectFilterChange(tab.id)}
                  className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    subjectFilter === tab.id
                      ? 'bg-card text-ink shadow-xs'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken w-fit">
              {(
                [
                  { id: 'all', label: `All (${ALL_CHAPTERS.length})` },
                  { id: '11', label: `Class 11 (${class11Count})` },
                  { id: '12', label: `Class 12 (${class12Count})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setClassFilter(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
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

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onOnlyFlaggedChange(!onlyFlagged)}
              className={`px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyFlagged
                  ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                  : 'border-line-strong bg-card text-ink-soft hover:border-line-strong'
              }`}
            >
              Needs practice only
            </button>

            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Filter chapters or formulas..."
                className="w-full rounded-lg border border-line-strong bg-card pl-9 pr-8 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearchQueryChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Chapter List */}
      {filteredChapters.length === 0 ? (
        <div className="rounded-xl border border-line bg-card p-12 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-ink">
            No matching chapters found
          </p>
          <p className="text-sm text-ink-muted">
            Try clearing your search term or switching back to all subjects and classes.
          </p>
          <button
            type="button"
            onClick={() => {
              onSubjectFilterChange('all');
              setClassFilter('all');
              onSearchQueryChange('');
              onOnlyFlaggedChange(false);
            }}
            className="mt-2 rounded-lg bg-[#1f242c] dark:bg-[#e4e0d8] px-4 py-2 text-sm font-medium text-[#f8f6f2] dark:text-[#171a20] cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {(['physics', 'chemistry', 'mathematics'] as const)
            .filter((subj) => subjectFilter === 'all' || subjectFilter === subj)
            .map((subj) => {
              const meta = SUBJECT_MAP[subj];
              const subjChapters = filteredChapters.filter((c) => c.subject === subj);
              if (subjChapters.length === 0) return null;

              const class11List = subjChapters.filter((c) => c.classLevel === 'Class 11');
              const class12List = subjChapters.filter((c) => c.classLevel !== 'Class 11');

              const groups = [
                { key: '11', label: 'Class 11', items: class11List },
                { key: '12', label: 'Class 12 & Bridge', items: class12List },
              ].filter((g) => g.items.length > 0);

              const renderCard = (chapter: Chapter) => {
                const chapterCards = allFlashcards.filter((c) => c.chapterId === chapter.id);
                const reviewed = chapterCards.filter((c) => state.cardRatings[c.id] === 'mastered').length;
                const needPractice = chapterCards.filter(
                  (c) => state.cardRatings[c.id] === 'hard' || state.cardRatings[c.id] === 'again'
                ).length;
                const solvedFaqs = chapter.faqs.filter((q) => state.solvedFaqs[q.id]).length;
                const isBookmarked = state.bookmarkedChapters.includes(chapter.id);
                const progressPct = chapterCards.length
                  ? Math.round((reviewed / chapterCards.length) * 100)
                  : 0;

                return (
                  <article
                    key={chapter.id}
                    className="flex flex-col justify-between rounded-xl border border-line bg-card p-6 transition-colors hover:border-line-strong"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                          <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
                          <span aria-hidden="true">·</span>
                          <span>{chapter.classLevel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{chapter.weightagePercent}</span>
                          <span aria-hidden="true">·</span>
                          <span>{chapter.weightage} yield</span>
                        </div>

                        <button
                          type="button"
                          aria-label={isBookmarked ? 'Remove chapter bookmark' : 'Bookmark chapter'}
                          onClick={() => onToggleBookmarkChapter(chapter.id)}
                          className={`p-1.5 rounded-md transition-colors cursor-pointer shrink-0 ${
                            isBookmarked
                              ? 'text-blue-800 dark:text-[#86aef5] bg-blue-50/80 dark:bg-[#1e2c42]'
                              : 'text-ink-muted hover:text-ink'
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenChapter(chapter)}
                          className="text-left font-display text-xl font-bold text-ink hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                        >
                          {chapter.number}. {chapter.title}
                        </button>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft break-words">
                          <MathText text={chapter.summary} />
                        </p>
                      </div>

                      <p className="text-xs text-ink-muted">
                        {chapter.topics.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-line/70 space-y-3">
                      <div className="flex items-center justify-between text-xs text-ink-muted tabular-nums">
                        <span>
                          {reviewed}/{chapterCards.length} cards reviewed
                          {needPractice > 0 && (
                            <span className="ml-2 text-amber-800 dark:text-amber-300 font-medium">
                              · {needPractice} need practice
                            </span>
                          )}
                        </span>
                        <span>
                          {solvedFaqs}/{chapter.faqs.length} FAQs solved
                        </span>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunken">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${meta.accentBar}`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-ink-muted tabular-nums">
                          ~{chapter.estimatedMinutes} min revision
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenChapter(chapter)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-800 dark:text-[#86aef5] hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer"
                        >
                          Open chapter
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              };

              return (
                <section key={subj} className="space-y-6">
                  {subjectFilter === 'all' && (
                    <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2.5">
                      <h2 className={`font-display text-2xl font-bold tracking-tight ${meta.accentText}`}>
                        {meta.name}
                      </h2>
                      <span className="text-xs text-ink-muted tabular-nums">
                        {subjChapters.length} chapter{subjChapters.length > 1 ? 's' : ''} in JEE order
                      </span>
                    </div>
                  )}

                  {groups.map((group) => (
                    <div key={group.key} className="space-y-3.5">
                      <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                        <span>{group.label === 'Class 12 & Bridge' && group.items.every((c) => c.classLevel === 'Class 12') ? 'Class 12' : group.label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-normal tabular-nums">
                          {group.items.length}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {group.items.map(renderCard)}
                      </div>
                    </div>
                  ))}
                </section>
              );
            })}
        </div>
      )}

      {/* Matching Individual Questions (when searching) */}
      {matchingQuestions.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-line">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-ink">
              Matching Questions
            </h2>
            <span className="text-xs text-ink-muted tabular-nums">
              {matchingQuestions.length} match{matchingQuestions.length === 1 ? '' : 'es'}
            </span>
          </div>
          <div className="divide-y divide-line rounded-xl border border-line bg-card overflow-hidden">
            {matchingQuestions.map((item) => {
              const ch = ALL_CHAPTERS.find((c) => c.id === item.chapterId);
              if (!ch) return null;
              const meta = SUBJECT_MAP[item.subject];
              const levelMeta = getQuestionLevelMeta(item);
              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                      <span className={`font-semibold ${meta.accentText}`}>{meta.shortName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ch.title}</span>
                      <span aria-hidden="true">·</span>
                      <span className={levelMeta.colorClass}>{levelMeta.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.topic}</span>
                    </div>
                    <p className="text-sm font-medium text-ink line-clamp-2 leading-relaxed break-words">
                      <MathText text={item.question} />
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenChapter(ch, item.isPyq ? 'pyqs' : 'faqs')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 dark:text-[#86aef5] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open in chapter
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
