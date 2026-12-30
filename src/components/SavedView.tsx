import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import { ALL_CHAPTERS, ALL_FAQS, SUBJECT_MAP } from '../data';
import {
  CardRating,
  Chapter,
  Flashcard,
  FrequentQuestion,
  StudyStoreState,
} from '../types';
import { getLocalDateIso } from '../utils/spacedRepetition';
import { FaqList } from './FaqList';
import { FlashcardDeck } from './FlashcardDeck';

interface SavedViewProps {
  allFlashcards: Flashcard[];
  allFaqs?: FrequentQuestion[];
  state: StudyStoreState;
  onRateCard: (cardId: string, rating: CardRating) => void;
  onClearCardRating: (cardId: string) => void;
  onToggleBookmarkCard: (cardId: string) => void;
  onToggleBookmarkFaq: (faqId: string) => void;
  onToggleBookmarkChapter: (chapterId: string) => void;
  onToggleFlag: (faqId: string, flag: 'difficult' | 'important') => void;
  onSaveQuestionNote: (faqId: string, note: string) => void;
  onOpenMistakeNotebook?: (faq: FrequentQuestion) => void;
  onToggleFaqSolved: (faqId: string, solved?: boolean) => void;
  onRecordAttempt?: (faq: FrequentQuestion, selectedOptionIndex: number) => void;
  onOpenChapter: (chapter: Chapter) => void;
  modalOpen?: boolean;
}

type QuestionBucket = 'bookmarked' | 'important' | 'difficult' | 'notes' | 'due';

export function SavedView({
  allFlashcards,
  allFaqs = ALL_FAQS,
  state,
  onRateCard,
  onClearCardRating,
  onToggleBookmarkCard,
  onToggleBookmarkFaq,
  onToggleBookmarkChapter,
  onToggleFlag,
  onSaveQuestionNote,
  onOpenMistakeNotebook,
  onToggleFaqSolved,
  onRecordAttempt,
  onOpenChapter,
  modalOpen = false,
}: SavedViewProps) {
  const [tab, setTab] = useState<'faqs' | 'cards' | 'chapters'>('faqs');
  const [bucket, setBucket] = useState<QuestionBucket>('bookmarked');

  const today = getLocalDateIso();

  const savedCards = useMemo(
    () => allFlashcards.filter((c) => state.bookmarkedCards.includes(c.id)),
    [allFlashcards, state.bookmarkedCards]
  );

  const buckets = useMemo(() => {
    const bookmarked = allFaqs.filter((q) => state.bookmarkedFaqs.includes(q.id));
    const important = allFaqs.filter((q) => state.questionFlags[q.id]?.important);
    const difficult = allFaqs.filter((q) => state.questionFlags[q.id]?.difficult);
    const notes = allFaqs.filter((q) => Boolean(state.questionNotes[q.id]?.trim()));
    const due = allFaqs.filter((q) => {
      const att = state.questionAttempts[q.id];
      const srs = state.questionSrs[q.id];
      return Boolean((att && !att.isCorrect) || (srs && srs.nextReviewAt <= today));
    });
    return { bookmarked, important, difficult, notes, due };
  }, [allFaqs, state, today]);

  const activeQuestions = buckets[bucket];
  const savedChapters = useMemo(
    () => ALL_CHAPTERS.filter((ch) => state.bookmarkedChapters.includes(ch.id)),
    [state.bookmarkedChapters]
  );

  const totalUniqueQuestions = useMemo(() => {
    const set = new Set<string>();
    Object.values(buckets).forEach((list) => list.forEach((q) => set.add(q.id)));
    return set.size;
  }, [buckets]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          Saved &amp; Flagged for Revision
        </h1>
        <p className="text-sm sm:text-base text-ink-soft">
          Your personal night-before revision sheet — bookmarked items, Important &amp; Difficult flags, personal notes, and due reviews.
        </p>
      </div>

      <div className="flex items-center gap-6 border-b border-line overflow-x-auto clean-scroll">
        {(
          [
            { id: 'faqs', label: 'Questions', count: totalUniqueQuestions },
            { id: 'cards', label: 'Flashcards', count: savedCards.length },
            { id: 'chapters', label: 'Chapters', count: savedChapters.length },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative pb-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active ? 'text-ink font-semibold' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {item.label}{' '}
              <span className="font-mono text-xs text-ink-muted tabular-nums">({item.count})</span>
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

      {tab === 'faqs' && (
        <div className="space-y-6">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken w-fit max-w-full overflow-x-auto clean-scroll">
            {(
              [
                { id: 'bookmarked', label: `Bookmarked (${buckets.bookmarked.length})` },
                { id: 'due', label: `Due Now (${buckets.due.length})` },
                { id: 'important', label: `Important (${buckets.important.length})` },
                { id: 'difficult', label: `Difficult (${buckets.difficult.length})` },
                { id: 'notes', label: `With Notes (${buckets.notes.length})` },
              ] as const
            ).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBucket(b.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  bucket === b.id ? 'bg-card text-ink shadow-xs' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          {activeQuestions.length === 0 ? (
            <EmptySaved
              message={
                bucket === 'bookmarked'
                  ? 'Bookmark tricky questions to re-attempt them before your mock test.'
                  : bucket === 'important'
                    ? 'Tap the star icon on any question card to pin high-priority concepts here.'
                    : bucket === 'difficult'
                      ? 'Tap the flag icon on any tough question to build a focused drill list.'
                      : bucket === 'notes'
                        ? 'Click "Add note" on any question card to keep personal mistake reminders here.'
                        : 'No spaced-repetition questions are due right now.'
              }
            />
          ) : (
            <FaqList
              faqs={activeQuestions}
              solvedFaqs={state.solvedFaqs}
              bookmarkedFaqs={state.bookmarkedFaqs}
              questionFlags={state.questionFlags}
              questionNotes={state.questionNotes}
              questionSrs={state.questionSrs}
              questionAttempts={state.questionAttempts}
              onToggleSolved={onToggleFaqSolved}
              onToggleBookmark={onToggleBookmarkFaq}
              onToggleFlag={onToggleFlag}
              onSaveNote={onSaveQuestionNote}
              mistakeQuestionIds={Object.keys(state.mistakeEntries)}
              onOpenMistakeNotebook={onOpenMistakeNotebook}
              onRecordAttempt={onRecordAttempt}
              showSubject
            />
          )}
        </div>
      )}

      {tab === 'cards' &&
        (savedCards.length === 0 ? (
          <EmptySaved message="Bookmark any flashcard while studying to build a fast custom deck here." />
        ) : (
          <FlashcardDeck
            cards={savedCards}
            ratings={state.cardRatings}
            bookmarkedCards={state.bookmarkedCards}
            onRateCard={onRateCard}
            onClearRating={onClearCardRating}
            onToggleBookmark={onToggleBookmarkCard}
            enableKeyboard={!modalOpen}
          />
        ))}

      {tab === 'chapters' &&
        (savedChapters.length === 0 ? (
          <EmptySaved message="Save priority chapters to access them in one click from this page." />
        ) : (
          <div className="divide-y divide-line rounded-xl border border-line bg-card">
            {savedChapters.map((chapter) => {
              const meta = SUBJECT_MAP[chapter.subject];
              return (
                <div
                  key={chapter.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-ink-muted">
                      <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span> ·{' '}
                      {chapter.classLevel} · {chapter.weightagePercent} weightage
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenChapter(chapter)}
                      className="font-display text-lg font-semibold text-ink hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                    >
                      {chapter.title}
                    </button>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      aria-label="Remove chapter bookmark"
                      onClick={() => onToggleBookmarkChapter(chapter.id)}
                      className="p-1.5 rounded-md text-blue-800 dark:text-[#86aef5] bg-blue-50/80 dark:bg-[#1e2c42] cursor-pointer"
                    >
                      <Bookmark className="h-4 w-4 fill-current" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenChapter(chapter)}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-blue-800 dark:text-[#86aef5] hover:underline cursor-pointer"
                    >
                      Open
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
    </div>
  );
}

function EmptySaved({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-line bg-card p-12 text-center">
      <Bookmark className="mx-auto h-6 w-6 text-ink-muted mb-3" />
      <p className="text-sm text-ink-soft max-w-md mx-auto">{message}</p>
    </div>
  );
}
