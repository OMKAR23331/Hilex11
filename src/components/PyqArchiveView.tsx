import { useMemo, useState } from 'react';
import { Info, Plus } from 'lucide-react';
import { getChapterById } from '../data';
import {
  FrequentQuestion,
  QuestionAttempt,
  QuestionFlags,
  SrsItem,
} from '../types';
import { QuestionLevel, getQuestionLevel } from '../utils/questionQuality';
import { QuestionCard } from './QuestionCard';

interface PyqArchiveViewProps {
  chapterTitle: string;
  pyqs: FrequentQuestion[];
  solvedFaqs: Record<string, boolean>;
  bookmarkedFaqs: string[];
  questionFlags?: Record<string, QuestionFlags>;
  questionNotes?: Record<string, string>;
  questionSrs?: Record<string, SrsItem>;
  questionAttempts?: Record<string, QuestionAttempt>;
  onToggleSolved: (faqId: string, solved?: boolean) => void;
  onToggleBookmark: (faqId: string) => void;
  onToggleFlag?: (faqId: string, flag: 'difficult' | 'important') => void;
  onSaveNote?: (faqId: string, note: string) => void;
  mistakeQuestionIds?: string[];
  onOpenMistakeNotebook?: (faq: FrequentQuestion) => void;
  onRecordAttempt?: (faq: FrequentQuestion, selectedOptionIndex: number) => void;
  onRequestAddPyq: (defaultTrack?: 'main' | 'advanced') => void;
  onDeleteCustomPyq: (id: string) => void;
}

type YearBandFilter = 'all' | '2024–2026' | '2021–2023' | '2016–2020' | 'Classic';

const YEAR_FILTERS: { id: YearBandFilter; label: string }[] = [
  { id: 'all', label: 'All Years' },
  { id: '2024–2026', label: '2024–2026' },
  { id: '2021–2023', label: '2021–2023' },
  { id: '2016–2020', label: '2016–2020' },
  { id: 'Classic', label: 'Classic' },
];

export function PyqArchiveView({
  chapterTitle,
  pyqs,
  solvedFaqs,
  bookmarkedFaqs,
  questionFlags = {},
  questionNotes = {},
  questionSrs = {},
  questionAttempts = {},
  onToggleSolved,
  onToggleBookmark,
  onToggleFlag,
  onSaveNote,
  mistakeQuestionIds = [],
  onOpenMistakeNotebook,
  onRecordAttempt,
  onRequestAddPyq,
  onDeleteCustomPyq,
}: PyqArchiveViewProps) {
  const [yearFilter, setYearFilter] = useState<YearBandFilter>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | QuestionLevel>('all');
  const [unsolvedOnly, setUnsolvedOnly] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});

  const totalSolved = useMemo(
    () => pyqs.filter((q) => solvedFaqs[q.id]).length,
    [pyqs, solvedFaqs]
  );

  const sessionStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    for (const q of pyqs) {
      if (selectedOptions[q.id] !== undefined) {
        attempted++;
        if (selectedOptions[q.id] === q.correctOptionIndex) correct++;
      }
    }
    return { attempted, correct };
  }, [pyqs, selectedOptions]);

  const { mainItems, advItems } = useMemo(() => {
    const matchesFilter = (q: FrequentQuestion) => {
      if (yearFilter !== 'all' && q.yearBand !== yearFilter) return false;
      if (levelFilter !== 'all' && getQuestionLevel(q) !== levelFilter) return false;
      if (unsolvedOnly && solvedFaqs[q.id]) return false;
      return true;
    };

    const filtered = pyqs.filter(matchesFilter);
    return {
      mainItems: filtered.filter((q) => q.examTrack !== 'advanced'),
      advItems: filtered.filter((q) => q.examTrack === 'advanced'),
    };
  }, [pyqs, yearFilter, levelFilter, unsolvedOnly, solvedFaqs]);

  const totalMain = useMemo(
    () => pyqs.filter((q) => q.examTrack !== 'advanced').length,
    [pyqs]
  );
  const totalAdv = useMemo(
    () => pyqs.filter((q) => q.examTrack === 'advanced').length,
    [pyqs]
  );

  const handleSelectOption = (item: FrequentQuestion, optIdx: number) => {
    setSelectedOptions((prev) => ({ ...prev, [item.id]: optIdx }));
    if (onRecordAttempt) {
      onRecordAttempt(item, optIdx);
    } else if (item.correctOptionIndex !== undefined && optIdx === item.correctOptionIndex) {
      onToggleSolved(item.id, true);
    }
  };

  const hasActiveFilters = yearFilter !== 'all' || levelFilter !== 'all' || unsolvedOnly;
  const clearAllFilters = () => {
    setYearFilter('all');
    setLevelFilter('all');
    setUnsolvedOnly(false);
  };

  return (
    <div className="space-y-6">
      {/* Honest archive banner + Add Official PYQ button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-line bg-card px-5 py-4">
        <div className="flex items-start gap-3 min-w-0">
          <Info className="h-4 w-4 text-ink-muted shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm leading-relaxed text-ink-soft">
            Curated <span className="font-medium text-ink">PYQ pattern archive</span> for{' '}
            {chapterTitle} covering high-frequency JEE Main (2016–2026) and JEE Advanced problem archetypes — clearly separated from verbatim copyrighted shift papers. Use{' '}
            <span className="font-medium text-ink">Add Official PYQ</span> to log verified shift questions into either column.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRequestAddPyq('main')}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Official PYQ
        </button>
      </div>

      {/* Filter & progress toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken max-w-full overflow-x-auto clean-scroll">
            {YEAR_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setYearFilter(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  yearFilter === item.id
                    ? 'bg-card text-ink shadow-xs'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken max-w-full overflow-x-auto clean-scroll">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 1, label: 'Basic' },
                { id: 2, label: 'Intermediate' },
                { id: 3, label: 'Advanced' },
              ] as const
            ).map((lvl) => (
              <button
                key={String(lvl.id)}
                type="button"
                onClick={() => setLevelFilter(lvl.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  levelFilter === lvl.id
                    ? 'bg-card text-ink shadow-xs'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setUnsolvedOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              unsolvedOnly
                ? 'border-blue-600 bg-blue-50/80 dark:bg-[#1e2c42] text-blue-800 dark:text-[#86aef5]'
                : 'border-line-strong bg-card text-ink-soft hover:text-ink'
            }`}
          >
            Unsolved only
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-ink-soft tabular-nums">
          <span>
            <strong className="font-semibold text-ink">
              {totalSolved}/{pyqs.length}
            </strong>{' '}
            solved
          </span>
          {sessionStats.attempted > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                Session:{' '}
                <strong className="font-semibold text-emerald-800 dark:text-emerald-300">
                  {sessionStats.correct}/{sessionStats.attempted}
                </strong>{' '}
                correct
              </span>
            </>
          )}
        </div>
      </div>

      {/* 2-Column Split Layout: Left = JEE Main | Right = JEE Advanced */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* LEFT COLUMN — JEE Main */}
        <section className="space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-line">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-ink">
                JEE Main
              </h3>
              <p className="text-xs text-ink-muted tabular-nums">
                10-Year Patterns (2016–2026) · {mainItems.length} shown of {totalMain}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onRequestAddPyq('main')}
              className="inline-flex items-center gap-1 rounded-md border border-line-strong bg-card px-2.5 py-1 text-xs font-medium text-ink-soft hover:text-ink hover:bg-elevated cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Add to Main
            </button>
          </div>

          {mainItems.length === 0 ? (
            <div className="rounded-xl border border-line bg-card p-8 text-center space-y-2.5">
              <p className="text-sm text-ink-soft">
                No JEE Main patterns match the current filter.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-lg border border-line-strong bg-elevated px-3 py-1.5 text-xs font-medium text-ink cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {mainItems.map((item, idx) => (
                <QuestionCard
                  key={item.id}
                  faq={item}
                  chapter={getChapterById(item.chapterId)}
                  indexLabel={`M${String(idx + 1).padStart(2, '0')}`}
                  isSolved={Boolean(solvedFaqs[item.id])}
                  isBookmarked={bookmarkedFaqs.includes(item.id)}
                  flags={questionFlags[item.id]}
                  personalNote={questionNotes[item.id] ?? ''}
                  srs={questionSrs[item.id]}
                  attempt={questionAttempts[item.id]}
                  selectedOption={selectedOptions[item.id]}
                  compact
                  onSelectOption={(optIdx) => handleSelectOption(item, optIdx)}
                  onToggleSolved={() => onToggleSolved(item.id)}
                  onToggleBookmark={() => onToggleBookmark(item.id)}
                  onToggleFlag={onToggleFlag ? (flag) => onToggleFlag(item.id, flag) : undefined}
                  onSaveNote={onSaveNote ? (note) => onSaveNote(item.id, note) : undefined}
                  inMistakeNotebook={mistakeQuestionIds.includes(item.id)}
                  onOpenMistakeNotebook={
                    onOpenMistakeNotebook ? () => onOpenMistakeNotebook(item) : undefined
                  }
                  onDeleteCustom={() => onDeleteCustomPyq(item.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* RIGHT COLUMN — JEE Advanced */}
        <section className="space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-line">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-ink">
                JEE Advanced
              </h3>
              <p className="text-xs text-ink-muted tabular-nums">
                Archive Patterns · {advItems.length} shown of {totalAdv}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onRequestAddPyq('advanced')}
              className="inline-flex items-center gap-1 rounded-md border border-line-strong bg-card px-2.5 py-1 text-xs font-medium text-ink-soft hover:text-ink hover:bg-elevated cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Add to Adv
            </button>
          </div>

          {advItems.length === 0 ? (
            <div className="rounded-xl border border-line bg-card p-8 text-center space-y-2.5">
              <p className="text-sm text-ink-soft">
                No JEE Advanced patterns match the current filter.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-lg border border-line-strong bg-elevated px-3 py-1.5 text-xs font-medium text-ink cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {advItems.map((item, idx) => (
                <QuestionCard
                  key={item.id}
                  faq={item}
                  chapter={getChapterById(item.chapterId)}
                  indexLabel={`A${String(idx + 1).padStart(2, '0')}`}
                  isSolved={Boolean(solvedFaqs[item.id])}
                  isBookmarked={bookmarkedFaqs.includes(item.id)}
                  flags={questionFlags[item.id]}
                  personalNote={questionNotes[item.id] ?? ''}
                  srs={questionSrs[item.id]}
                  attempt={questionAttempts[item.id]}
                  selectedOption={selectedOptions[item.id]}
                  compact
                  onSelectOption={(optIdx) => handleSelectOption(item, optIdx)}
                  onToggleSolved={() => onToggleSolved(item.id)}
                  onToggleBookmark={() => onToggleBookmark(item.id)}
                  onToggleFlag={onToggleFlag ? (flag) => onToggleFlag(item.id, flag) : undefined}
                  onSaveNote={onSaveNote ? (note) => onSaveNote(item.id, note) : undefined}
                  inMistakeNotebook={mistakeQuestionIds.includes(item.id)}
                  onOpenMistakeNotebook={
                    onOpenMistakeNotebook ? () => onOpenMistakeNotebook(item) : undefined
                  }
                  onDeleteCustom={() => onDeleteCustomPyq(item.id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
