import { Plus, Trash2 } from 'lucide-react';
import { getChapterById, SUBJECT_MAP } from '../data';
import { CardRating, StudyStoreState } from '../types';
import { FlashcardDeck } from './FlashcardDeck';

interface CustomCardsViewProps {
  state: StudyStoreState;
  onOpenAddCard: () => void;
  onRateCard: (cardId: string, rating: CardRating) => void;
  onClearCardRating: (cardId: string) => void;
  onToggleBookmarkCard: (cardId: string) => void;
  onDeleteCustomCard: (cardId: string) => void;
  onDeleteNote: (noteId: string) => void;
  modalOpen?: boolean;
}

export function CustomCardsView({
  state,
  onOpenAddCard,
  onRateCard,
  onClearCardRating,
  onToggleBookmarkCard,
  onDeleteCustomCard,
  onDeleteNote,
  modalOpen = false,
}: CustomCardsViewProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            My Cards &amp; Notes
          </h1>
          <p className="text-sm sm:text-base text-ink-soft">
            Create personal flashcards from mock-test mistakes and store quick chapter takeaways locally in your browser.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddCard}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Flashcard
        </button>
      </div>

      {/* Custom Flashcards */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">
          Personal Flashcards ({state.customCards.length})
        </h2>
        {state.customCards.length === 0 ? (
          <div className="rounded-xl border border-line bg-card p-10 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-ink">
              No personal cards yet
            </p>
            <p className="text-sm text-ink-muted max-w-md mx-auto">
              Turn any tricky reaction exception, formula slip, or mock-test mistake into a flashcard to review alongside the built-in deck.
            </p>
            <button
              type="button"
              onClick={onOpenAddCard}
              className="mt-1 rounded-lg bg-[#1f242c] dark:bg-[#e4e0d8] px-4 py-2 text-sm font-medium text-[#f8f6f2] dark:text-[#171a20] cursor-pointer"
            >
              Create your first card
            </button>
          </div>
        ) : (
          <FlashcardDeck
            cards={state.customCards}
            ratings={state.cardRatings}
            bookmarkedCards={state.bookmarkedCards}
            onRateCard={onRateCard}
            onClearRating={onClearCardRating}
            onToggleBookmark={onToggleBookmarkCard}
            onDeleteCustomCard={onDeleteCustomCard}
            enableKeyboard={!modalOpen}
          />
        )}
      </section>

      {/* Personal Margin Notes */}
      <section className="space-y-4 pt-6 border-t border-line">
        <h2 className="font-display text-xl font-semibold text-ink">
          Saved Margin Notes ({state.customNotes.length})
        </h2>
        {state.customNotes.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Margin notes you add inside any chapter&apos;s Short Notes tab will appear here.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.customNotes.map((note) => {
              const chapter = getChapterById(note.chapterId);
              const meta = SUBJECT_MAP[note.subject];
              return (
                <article
                  key={note.id}
                  className="rounded-xl border border-line bg-card p-5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs text-ink-muted">
                        <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
                        {chapter && <> · {chapter.title}</>}
                      </p>
                      <h3 className="font-display text-base font-semibold text-ink">
                        {note.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      aria-label="Delete note"
                      onClick={() => onDeleteNote(note.id)}
                      className="text-ink-muted hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed text-ink-soft">
                    {note.content}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
