import { useEffect, useMemo, useState } from 'react';
import { HelpCircle, Layers, X } from 'lucide-react';
import {
  CardRating,
  Flashcard,
  FrequentQuestion,
  QuestionAttempt,
  QuestionFlags,
  SrsItem,
  SubjectId,
} from '../types';
import {
  buildSmartRevisionQueue,
  getLocalDateIso,
} from '../utils/spacedRepetition';
import { FaqList } from './FaqList';
import { FlashcardDeck } from './FlashcardDeck';

interface QuickReviseModalProps {
  isOpen: boolean;
  initialMode?: 'flashcards' | 'pyqs';
  allFlashcards: Flashcard[];
  allFaqs: FrequentQuestion[];
  ratings: Record<string, CardRating>;
  cardSrs: Record<string, SrsItem>;
  solvedFaqs: Record<string, boolean>;
  questionAttempts: Record<string, QuestionAttempt>;
  questionSrs: Record<string, SrsItem>;
  questionFlags: Record<string, QuestionFlags>;
  questionNotes: Record<string, string>;
  bookmarkedCards: string[];
  bookmarkedFaqs: string[];
  onClose: () => void;
  onRateCard: (cardId: string, rating: CardRating) => void;
  onClearCardRating: (cardId: string) => void;
  onToggleBookmarkCard: (cardId: string) => void;
  onToggleBookmarkFaq: (faqId: string) => void;
  onToggleFlag: (faqId: string, flag: 'difficult' | 'important') => void;
  onSaveNote: (faqId: string, note: string) => void;
  mistakeQuestionIds?: string[];
  onOpenMistakeNotebook?: (faq: FrequentQuestion) => void;
  onToggleFaqSolved: (faqId: string, solved?: boolean) => void;
  onRecordAttempt?: (faq: FrequentQuestion, selectedOptionIndex: number) => void;
}

export function QuickReviseModal({
  isOpen,
  initialMode = 'flashcards',
  allFlashcards,
  allFaqs,
  ratings,
  cardSrs,
  solvedFaqs,
  questionAttempts,
  questionSrs,
  questionFlags,
  questionNotes,
  bookmarkedCards,
  bookmarkedFaqs,
  onClose,
  onRateCard,
  onClearCardRating,
  onToggleBookmarkCard,
  onToggleBookmarkFaq,
  onToggleFlag,
  onSaveNote,
  mistakeQuestionIds = [],
  onOpenMistakeNotebook,
  onToggleFaqSolved,
  onRecordAttempt,
}: QuickReviseModalProps) {
  const [mode, setMode] = useState<'flashcards' | 'pyqs'>(initialMode);
  const [subject, setSubject] = useState<'all' | SubjectId>('all');
  const [source, setSource] = useState<'due' | 'priority' | 'practice' | 'all'>('due');

  const today = getLocalDateIso();

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const deckCards = useMemo(() => {
    const bySubject = allFlashcards.filter((c) => subject === 'all' || c.subject === subject);
    if (source === 'due') {
      const dueOrFlagged = bySubject.filter((c) => {
        const srs = cardSrs[c.id];
        return (srs && srs.nextReviewAt <= today) || ratings[c.id] === 'again' || ratings[c.id] === 'hard';
      });
      if (dueOrFlagged.length > 0) return dueOrFlagged;
      // Fallback gracefully to unseen high-yield cards when queue is clear
      return bySubject.filter((c) => !ratings[c.id]).slice(0, 15);
    }
    if (source === 'practice') {
      return bySubject.filter((c) => ratings[c.id] === 'hard' || ratings[c.id] === 'again');
    }
    if (source === 'priority') {
      const due = bySubject.filter((c) => {
        const srs = cardSrs[c.id];
        return srs && srs.nextReviewAt <= today;
      });
      const practice = bySubject.filter(
        (c) => (ratings[c.id] === 'hard' || ratings[c.id] === 'again') && !due.includes(c)
      );
      const unseen = bySubject.filter((c) => !ratings[c.id]);
      const reviewed = bySubject.filter((c) => ratings[c.id] === 'mastered');
      return [...due, ...practice, ...unseen, ...reviewed].slice(0, 15);
    }
    return bySubject;
  }, [allFlashcards, subject, source, ratings, cardSrs, today]);

  const queuedFaqs = useMemo(() => {
    const scoped = allFaqs.filter((q) => subject === 'all' || q.subject === subject);
    return buildSmartRevisionQueue(scoped, questionSrs, questionAttempts, questionFlags, today);
  }, [allFaqs, subject, questionSrs, questionAttempts, questionFlags, today]);

  const dueFaqCount = useMemo(() => {
    return queuedFaqs.filter((q) => {
      const att = questionAttempts[q.id];
      const srs = questionSrs[q.id];
      return Boolean((att && !att.isCorrect) || (srs && srs.nextReviewAt <= today));
    }).length;
  }, [queuedFaqs, questionAttempts, questionSrs, today]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-canvas/98 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-revise-title"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <div>
            <h2
              id="quick-revise-title"
              className="font-display text-2xl font-bold text-ink"
            >
              Smart Revision Queue
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              {mode === 'flashcards'
                ? 'Spaced-repetition deck: due and tricky flashcards appear first.'
                : 'Missed questions first, followed by due reviews, flagged Difficult/Important items, and high-yield patterns.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-card px-3.5 py-2 text-sm font-medium text-ink-soft hover:text-ink hover:bg-elevated cursor-pointer"
          >
            <X className="h-4 w-4" />
            Exit
          </button>
        </div>

        {/* Mode Switcher: Flashcards | Smart Question Queue */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken w-fit">
            <button
              type="button"
              onClick={() => setMode('flashcards')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'flashcards'
                  ? 'bg-card text-ink shadow-xs'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Flashcards
            </button>
            <button
              type="button"
              onClick={() => setMode('pyqs')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'pyqs'
                  ? 'bg-card text-ink shadow-xs'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Question Queue
              {dueFaqCount > 0 && (
                <span className="font-mono text-[11px] text-amber-700 dark:text-amber-300 tabular-nums">
                  ({dueFaqCount})
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-sunken w-fit">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'physics', label: 'Physics' },
                { id: 'chemistry', label: 'Chemistry' },
                { id: 'mathematics', label: 'Math' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSubject(s.id)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  subject === s.id
                    ? 'bg-card text-ink shadow-xs'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {mode === 'flashcards' ? (
          <div className="space-y-4">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken w-fit max-w-full overflow-x-auto clean-scroll">
              {(
                [
                  { id: 'due', label: 'Due Now' },
                  { id: 'priority', label: 'Top 15 Priority' },
                  { id: 'practice', label: 'Need Practice' },
                  { id: 'all', label: 'Full Deck' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSource(m.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                    source === m.id
                      ? 'bg-card text-ink shadow-xs'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <FlashcardDeck
              cards={deckCards}
              ratings={ratings}
              bookmarkedCards={bookmarkedCards}
              onRateCard={onRateCard}
              onClearRating={onClearCardRating}
              onToggleBookmark={onToggleBookmarkCard}
              showOverviewList={false}
              emptyLabel={
                source === 'practice'
                  ? 'No cards are flagged as Need Practice in this subject right now.'
                  : 'All cards caught up for today! Switch to Full Deck to keep reviewing.'
              }
            />
          </div>
        ) : (
          <FaqList
            faqs={queuedFaqs}
            solvedFaqs={solvedFaqs}
            bookmarkedFaqs={bookmarkedFaqs}
            questionFlags={questionFlags}
            questionNotes={questionNotes}
            questionSrs={questionSrs}
            questionAttempts={questionAttempts}
            onToggleSolved={onToggleFaqSolved}
            onToggleBookmark={onToggleBookmarkFaq}
            onToggleFlag={onToggleFlag}
            onSaveNote={onSaveNote}
            mistakeQuestionIds={mistakeQuestionIds}
            onOpenMistakeNotebook={onOpenMistakeNotebook}
            onRecordAttempt={onRecordAttempt}
            showSubject
            defaultSourceFilter={dueFaqCount > 0 ? 'due' : 'all'}
          />
        )}
      </div>
    </div>
  );
}
