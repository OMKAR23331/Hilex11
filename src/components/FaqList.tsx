import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { getChapterById } from '../data';
import {
  FrequentQuestion,
  QuestionAttempt,
  QuestionFlags,
  SrsItem,
} from '../types';
import {
  QUESTION_LEVEL_META,
  QuestionLevel,
  getQuestionLevel,
} from '../utils/questionQuality';
import { getLocalDateIso } from '../utils/spacedRepetition';
import { QuestionCard } from './QuestionCard';

interface FaqListProps {
  faqs: FrequentQuestion[];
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
  showSubject?: boolean;
  defaultSourceFilter?: 'all' | 'pyq' | 'mustdo' | 'due' | 'difficult' | 'important';
}

export function FaqList({
  faqs,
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
  showSubject = false,
  defaultSourceFilter = 'all',
}: FaqListProps) {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [sourceFilter, setSourceFilter] = useState<
    'all' | 'pyq' | 'mustdo' | 'due' | 'difficult' | 'important'
  >(defaultSourceFilter);
  const [levelFilter, setLevelFilter] = useState<'all' | QuestionLevel>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const today = getLocalDateIso();

  const isQuestionDue = (q: FrequentQuestion) => {
    const att = questionAttempts[q.id];
    const srs = questionSrs[q.id];
    return Boolean((att && !att.isCorrect) || (srs && srs.nextReviewAt <= today));
  };

  const counts = useMemo(() => {
    const pyq = faqs.filter((q) => q.isPyq).length;
    const mustdo = faqs.filter((q) => q.priority2027 === 'Must Do').length;
    const solved = faqs.filter((q) => solvedFaqs[q.id]).length;
    const due = faqs.filter(isQuestionDue).length;
    const difficult = faqs.filter((q) => questionFlags[q.id]?.difficult).length;
    const important = faqs.filter((q) => questionFlags[q.id]?.important).length;
    const l1 = faqs.filter((q) => getQuestionLevel(q) === 1).length;
    const l2 = faqs.filter((q) => getQuestionLevel(q) === 2).length;
    const l3 = faqs.filter((q) => getQuestionLevel(q) === 3).length;
    return { all: faqs.length, pyq, mustdo, solved, due, difficult, important, l1, l2, l3 };
  }, [faqs, solvedFaqs, questionFlags, questionAttempts, questionSrs, today]);

  const filtered = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return faqs.filter((q) => {
      if (sourceFilter === 'pyq' && !q.isPyq) return false;
      if (sourceFilter === 'mustdo' && q.priority2027 !== 'Must Do') return false;
      if (sourceFilter === 'due' && !isQuestionDue(q)) return false;
      if (sourceFilter === 'difficult' && !questionFlags[q.id]?.difficult) return false;
      if (sourceFilter === 'important' && !questionFlags[q.id]?.important) return false;
      if (levelFilter !== 'all' && getQuestionLevel(q) !== levelFilter) return false;
      if (qLower) {
        const hay = `${q.question} ${q.topic} ${q.answer} ${q.examRef}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [faqs, sourceFilter, levelFilter, searchQuery, questionFlags, questionAttempts, questionSrs, today]);

  const sessionStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    for (const q of faqs) {
      if (selectedOptions[q.id] !== undefined) {
        attempted++;
        if (selectedOptions[q.id] === q.correctOptionIndex) correct++;
      }
    }
    return { attempted, correct };
  }, [faqs, selectedOptions]);

  const handleSelectOption = (faq: FrequentQuestion, optIdx: number) => {
    setSelectedOptions((prev) => ({ ...prev, [faq.id]: optIdx }));
    if (onRecordAttempt) {
      onRecordAttempt(faq, optIdx);
    } else if (faq.correctOptionIndex !== undefined && optIdx === faq.correctOptionIndex) {
      onToggleSolved(faq.id, true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress & Filter Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft tabular-nums">
            <span>
              <strong className="font-semibold text-ink">
                {counts.solved}/{counts.all}
              </strong>{' '}
              solved
            </span>
            {counts.due > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-800 dark:text-amber-300 font-medium">
                  {counts.due} due
                </span>
              </>
            )}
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

          <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken w-fit max-w-full overflow-x-auto clean-scroll">
            {(
              [
                { id: 'all', label: 'All Difficulty' },
                { id: 1, label: `Basic (${counts.l1})` },
                { id: 2, label: `Intermediate (${counts.l2})` },
                { id: 3, label: `Advanced (${counts.l3})` },
              ] as const
            ).map((lvl) => (
              <button
                key={String(lvl.id)}
                type="button"
                onClick={() => setLevelFilter(lvl.id)}
                title={
                  lvl.id === 'all'
                    ? 'Show all difficulty levels'
                    : QUESTION_LEVEL_META[lvl.id].description
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  levelFilter === lvl.id
                    ? 'bg-card text-ink shadow-xs'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken w-fit max-w-full overflow-x-auto clean-scroll">
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                ...(counts.due > 0 ? [{ id: 'due', label: `Due (${counts.due})` }] : []),
                ...(counts.pyq > 0 ? [{ id: 'pyq', label: `PYQ Patterns (${counts.pyq})` }] : []),
                ...(counts.mustdo > 0 ? [{ id: 'mustdo', label: `Must-Do (${counts.mustdo})` }] : []),
                ...(counts.difficult > 0 ? [{ id: 'difficult', label: `Difficult (${counts.difficult})` }] : []),
                ...(counts.important > 0 ? [{ id: 'important', label: `Important (${counts.important})` }] : []),
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setSourceFilter(
                    item.id as 'all' | 'pyq' | 'mustdo' | 'due' | 'difficult' | 'important'
                  )
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  sourceFilter === item.id
                    ? 'bg-card text-ink shadow-xs'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {faqs.length > 4 && (
            <div className="relative sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions..."
                className="w-full rounded-lg border border-line-strong bg-card pl-8 pr-7 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear question search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-line bg-card p-10 text-center space-y-3">
          <p className="text-sm text-ink-soft">
            No questions match this filter right now.
          </p>
          <button
            type="button"
            onClick={() => {
              setSourceFilter('all');
              setLevelFilter('all');
              setSearchQuery('');
            }}
            className="rounded-lg bg-elevated border border-line-strong px-4 py-1.5 text-xs font-medium text-ink cursor-pointer"
          >
            Show all questions
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((faq, index) => (
            <QuestionCard
              key={faq.id}
              faq={faq}
              chapter={getChapterById(faq.chapterId)}
              indexLabel={`Q${String(index + 1).padStart(2, '0')}`}
              isSolved={Boolean(solvedFaqs[faq.id])}
              isBookmarked={bookmarkedFaqs.includes(faq.id)}
              flags={questionFlags[faq.id]}
              personalNote={questionNotes[faq.id] ?? ''}
              srs={questionSrs[faq.id]}
              attempt={questionAttempts[faq.id]}
              selectedOption={selectedOptions[faq.id]}
              showSubject={showSubject}
              onSelectOption={(optIdx) => handleSelectOption(faq, optIdx)}
              onToggleSolved={() => onToggleSolved(faq.id)}
              onToggleBookmark={() => onToggleBookmark(faq.id)}
              onToggleFlag={onToggleFlag ? (flag) => onToggleFlag(faq.id, flag) : undefined}
              onSaveNote={onSaveNote ? (note) => onSaveNote(faq.id, note) : undefined}
              inMistakeNotebook={mistakeQuestionIds.includes(faq.id)}
              onOpenMistakeNotebook={
                onOpenMistakeNotebook ? () => onOpenMistakeNotebook(faq) : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
