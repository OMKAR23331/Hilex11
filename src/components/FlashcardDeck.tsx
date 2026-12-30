import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { SUBJECT_MAP } from '../data';
import { CardRating, Flashcard } from '../types';
import { MathFormula, MathText } from './MathText';

type DeckFilter = 'all' | 'practice' | 'reviewed' | 'unseen' | 'bookmarked';

interface FlashcardDeckProps {
  cards: Flashcard[];
  ratings: Record<string, CardRating>;
  bookmarkedCards: string[];
  onRateCard: (cardId: string, rating: CardRating) => void;
  onClearRating?: (cardId: string) => void;
  onToggleBookmark: (cardId: string) => void;
  onRequestAddCard?: () => void;
  onDeleteCustomCard?: (cardId: string) => void;
  emptyLabel?: string;
  showOverviewList?: boolean;
  autoAdvanceOnRate?: boolean;
  enableKeyboard?: boolean;
}

export function FlashcardDeck({
  cards,
  ratings,
  bookmarkedCards,
  onRateCard,
  onClearRating,
  onToggleBookmark,
  onRequestAddCard,
  onDeleteCustomCard,
  emptyLabel = 'No flashcards in this filter yet.',
  showOverviewList = true,
  autoAdvanceOnRate = true,
  enableKeyboard = true,
}: FlashcardDeckProps) {
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [orderIds, setOrderIds] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<{ label: string; type: 'practice' | 'reviewed' } | null>(null);

  const counts = useMemo(() => {
    let reviewed = 0;
    let practice = 0;
    let unseen = 0;
    let bookmarked = 0;

    for (const card of cards) {
      const r = ratings[card.id];
      if (r === 'mastered') reviewed++;
      else if (r === 'hard' || r === 'again') practice++;
      else unseen++;
      if (bookmarkedCards.includes(card.id)) bookmarked++;
    }

    return { all: cards.length, reviewed, practice, unseen, bookmarked };
  }, [cards, ratings, bookmarkedCards]);

  const orderedCards = useMemo(() => {
    if (!orderIds) return cards;
    const map = new Map(cards.map((c) => [c.id, c]));
    const inOrder = orderIds.map((id) => map.get(id)).filter((c): c is Flashcard => Boolean(c));
    const extras = cards.filter((c) => !orderIds.includes(c.id));
    return [...inOrder, ...extras];
  }, [cards, orderIds]);

  const filteredCards = useMemo(() => {
    return orderedCards.filter((card) => {
      const r = ratings[card.id];
      if (filter === 'reviewed') return r === 'mastered';
      if (filter === 'practice') return r === 'hard' || r === 'again';
      if (filter === 'unseen') return !r;
      if (filter === 'bookmarked') return bookmarkedCards.includes(card.id);
      return true;
    });
  }, [orderedCards, filter, ratings, bookmarkedCards]);

  const safeIndex = filteredCards.length > 0 ? Math.min(currentIndex, filteredCards.length - 1) : 0;
  const activeCard = filteredCards[safeIndex];

  useEffect(() => {
    setIsFlipped(false);
    setShowHint(false);
  }, [safeIndex, filter, activeCard?.id]);

  useEffect(() => {
    if (!lastFeedback) return;
    const timer = window.setTimeout(() => setLastFeedback(null), 1600);
    return () => window.clearTimeout(timer);
  }, [lastFeedback]);

  const handleNext = useCallback(() => {
    if (filteredCards.length <= 1) return;
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev + 1 >= filteredCards.length ? 0 : prev + 1));
  }, [filteredCards.length]);

  const handlePrev = useCallback(() => {
    if (filteredCards.length <= 1) return;
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev - 1 < 0 ? filteredCards.length - 1 : prev - 1));
  }, [filteredCards.length]);

  const handleRate = useCallback(
    (rating: CardRating) => {
      if (!activeCard) return;
      onRateCard(activeCard.id, rating);
      setLastFeedback({
        label: rating === 'mastered' ? 'Marked as Reviewed' : 'Marked as Need Practice',
        type: rating === 'mastered' ? 'reviewed' : 'practice',
      });

      if (autoAdvanceOnRate && filteredCards.length > 1) {
        // When filtering by a status that removes the card, keep index clamped; otherwise advance
        const willLeaveFilter =
          (filter === 'unseen') ||
          (filter === 'practice' && rating === 'mastered') ||
          (filter === 'reviewed' && rating !== 'mastered');

        if (!willLeaveFilter) {
          window.setTimeout(() => {
            setIsFlipped(false);
            setShowHint(false);
            setCurrentIndex((prev) => (prev + 1 >= filteredCards.length ? 0 : prev + 1));
          }, 180);
        } else {
          setIsFlipped(false);
          setShowHint(false);
        }
      }
    },
    [activeCard, onRateCard, autoAdvanceOnRate, filteredCards.length, filter]
  );

  const handleShuffle = () => {
    const ids = cards.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setOrderIds(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
  };

  useEffect(() => {
    if (!enableKeyboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
      ) {
        return;
      }
      if (!activeCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === '1') {
        e.preventDefault();
        handleRate('hard');
      } else if (e.key === '2') {
        e.preventDefault();
        handleRate('mastered');
      } else if (e.key.toLowerCase() === 'h' && activeCard.hint) {
        e.preventDefault();
        setShowHint((h) => !h);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableKeyboard, activeCard, handleNext, handlePrev, handleRate]);

  const progressPct = cards.length > 0 ? Math.round((counts.reviewed / cards.length) * 100) : 0;
  const activeRating = activeCard ? ratings[activeCard.id] : undefined;
  const activeIsBookmarked = activeCard ? bookmarkedCards.includes(activeCard.id) : false;
  const activeMeta = activeCard ? SUBJECT_MAP[activeCard.subject] : null;

  return (
    <div className="space-y-6">
      {/* Summary Progress Bar & Filter Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-ink-soft tabular-nums">
            <span>
              <strong className="font-semibold text-emerald-800 dark:text-emerald-300">
                {counts.reviewed}
              </strong>{' '}
              reviewed
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-semibold text-amber-800 dark:text-amber-300">
                {counts.practice}
              </strong>{' '}
              need practice
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-semibold text-ink">
                {counts.unseen}
              </strong>{' '}
              unseen
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-card px-3 py-1.5 text-xs font-medium text-ink-soft hover:bg-elevated transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Shuffle
            </button>
            {onRequestAddCard && (
              <button
                type="button"
                onClick={onRequestAddCard}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1f242c] dark:bg-[#e4e0d8] px-3 py-1.5 text-xs font-medium text-[#f8f6f2] dark:text-[#171a20] hover:bg-[#2d333d] dark:hover:bg-[#f0ede6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Card
              </button>
            )}
          </div>
        </div>

        {/* Deck completion track */}
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-sunken flex">
            {cards.length > 0 && (
              <>
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                  style={{ width: `${(counts.reviewed / cards.length) * 100}%` }}
                />
                <div
                  className="h-full bg-amber-500 dark:bg-amber-400 transition-all duration-300"
                  style={{ width: `${(counts.practice / cards.length) * 100}%` }}
                />
              </>
            )}
          </div>
          <span className="font-mono text-xs text-ink-muted tabular-nums shrink-0">
            {progressPct}%
          </span>
        </div>

        {/* Filter Segmented Control */}
        <div className="flex items-center gap-1 overflow-x-auto clean-scroll p-1 rounded-lg bg-sunken w-fit max-w-full">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'practice', label: `Need Practice (${counts.practice})` },
              { id: 'reviewed', label: `Reviewed (${counts.reviewed})` },
              { id: 'unseen', label: `Unseen (${counts.unseen})` },
              { id: 'bookmarked', label: `Saved (${counts.bookmarked})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setFilter(item.id);
                setCurrentIndex(0);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                filter === item.id
                  ? 'bg-card text-ink shadow-xs'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Flip Card Stage */}
      {!activeCard ? (
        <div className="rounded-2xl border border-line bg-card p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-ink">
            {emptyLabel}
          </p>
          <p className="text-sm text-ink-muted">
            {filter === 'practice'
              ? 'No cards are currently flagged for extra practice.'
              : filter === 'reviewed'
                ? 'Flip a card and mark it Reviewed once you know it cold.'
                : 'Try switching back to All cards.'}
          </p>
          {filter !== 'all' && (
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-2 rounded-lg bg-[#1f242c] dark:bg-[#e4e0d8] px-4 py-2 text-sm font-medium text-[#f8f6f2] dark:text-[#171a20] cursor-pointer"
            >
              Show all cards
            </button>
          )}
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-5">
          {/* Card Header Bar */}
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span className="font-mono tabular-nums">
              Card {safeIndex + 1} of {filteredCards.length}
            </span>

            <div className="flex items-center gap-3">
              {lastFeedback && (
                <span
                  role="status"
                  className={`font-medium ${
                    lastFeedback.type === 'reviewed'
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : 'text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {lastFeedback.label}
                </span>
              )}
              {activeRating === 'mastered' && !lastFeedback && (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-800 dark:text-emerald-300">
                  <Check className="h-3.5 w-3.5" />
                  Reviewed
                </span>
              )}
              {(activeRating === 'hard' || activeRating === 'again') && !lastFeedback && (
                <span className="inline-flex items-center gap-1 font-medium text-amber-800 dark:text-amber-300">
                  <RotateCcw className="h-3.5 w-3.5" />
                  Need practice
                </span>
              )}
              {!activeRating && !lastFeedback && <span>Not yet reviewed</span>}
            </div>
          </div>

          {/* 3D Flip Card */}
          <div className="flashcard-perspective">
            <div
              role="button"
              tabIndex={0}
              aria-label={isFlipped ? 'Flashcard answer side. Click or press Space to show question.' : 'Flashcard question side. Click or press Space to reveal answer.'}
              onClick={() => setIsFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setIsFlipped((prev) => !prev);
                }
              }}
              className={`flashcard-inner cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-2xl ${
                isFlipped ? 'is-flipped' : ''
              }`}
            >
              {/* FRONT FACE */}
              <div className="flashcard-face flex min-h-[300px] sm:min-h-[340px] flex-col justify-between gap-4 rounded-2xl border border-line bg-card p-5 sm:p-8 shadow-sm min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    {activeMeta && (
                      <span className={`font-semibold ${activeMeta.accentText}`}>
                        {activeMeta.name}
                      </span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{activeCard.topic}</span>
                    {activeCard.tag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{activeCard.tag}</span>
                      </>
                    )}
                    {activeCard.isCustom && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Custom</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {activeCard.isCustom && onDeleteCustomCard && (
                      <button
                        type="button"
                        aria-label="Delete custom flashcard"
                        onClick={() => onDeleteCustomCard(activeCard.id)}
                        className="p-1.5 rounded-md text-ink-muted hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={activeIsBookmarked ? 'Remove bookmark' : 'Bookmark flashcard'}
                      onClick={() => onToggleBookmark(activeCard.id)}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        activeIsBookmarked
                          ? 'text-blue-800 dark:text-[#86aef5] bg-blue-50/80 dark:bg-[#1e2c42]'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${activeIsBookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 flex flex-col justify-center py-5 sm:py-7 px-1 sm:px-4 text-center space-y-4 min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Question
                  </p>
                  <div
                    className={`font-display font-medium text-ink max-w-[40rem] mx-auto w-full break-words ${
                      activeCard.front.length > 95
                        ? 'text-[1rem] sm:text-[1.125rem] leading-[1.68]'
                        : activeCard.front.length > 60
                          ? 'text-[1.0625rem] sm:text-[1.2rem] leading-[1.62]'
                          : 'text-[1.125rem] sm:text-[1.3rem] leading-[1.55]'
                    }`}
                  >
                    <MathText text={activeCard.front} />
                  </div>
                  {showHint && activeCard.hint && (
                    <div className="mx-auto max-w-lg rounded-lg bg-sunken border border-line px-4 py-2.5 text-sm leading-relaxed text-ink-soft break-words">
                      <span className="font-semibold text-ink">Hint: </span>
                      <MathText text={activeCard.hint} />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 pt-3 border-t border-line/70 text-xs text-ink-muted">
                  <div onClick={(e) => e.stopPropagation()}>
                    {activeCard.hint ? (
                      <button
                        type="button"
                        onClick={() => setShowHint((h) => !h)}
                        className="inline-flex items-center gap-1.5 font-medium text-ink-soft hover:text-ink cursor-pointer"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        {showHint ? 'Hide hint' : 'Show hint'}
                      </button>
                    ) : (
                      <span>Active recall</span>
                    )}
                  </div>
                  <span className="font-medium text-blue-800 dark:text-[#86aef5]">
                    Click card or press Space to flip
                  </span>
                </div>
              </div>

              {/* BACK FACE */}
              <div className="flashcard-face flashcard-back flex min-h-[300px] sm:min-h-[340px] flex-col justify-between gap-4 rounded-2xl border border-blue-200/80 dark:border-[#304568] bg-elevated p-5 sm:p-8 shadow-sm min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span className="font-semibold text-blue-800 dark:text-[#86aef5]">Answer</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCard.topic}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      aria-label={activeIsBookmarked ? 'Remove bookmark' : 'Bookmark flashcard'}
                      onClick={() => onToggleBookmark(activeCard.id)}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        activeIsBookmarked
                          ? 'text-blue-800 dark:text-[#86aef5] bg-blue-50/80 dark:bg-[#1e2c42]'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${activeIsBookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 flex flex-col justify-center py-4 sm:py-6 px-1 sm:px-3 space-y-5 text-center min-w-0">
                  {activeCard.formula && (
                    <div className="mx-auto w-full max-w-full overflow-x-auto clean-scroll rounded-xl border border-line bg-card/85 px-4 sm:px-5 py-3.5 text-blue-900 dark:text-[#b2cdfa]">
                      <MathFormula expr={activeCard.formula} />
                    </div>
                  )}

                  <div className="text-[0.95rem] sm:text-[1.03rem] leading-[1.68] text-ink max-w-[40rem] mx-auto w-full break-words">
                    <MathText text={activeCard.back} />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-3 border-t border-line text-xs text-ink-muted">
                  <span>Rate below to save progress</span>
                  <span className="font-medium text-blue-800 dark:text-[#86aef5]">
                    Click to view question
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Action & Navigation Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 order-2 sm:order-1 justify-between sm:justify-start">
              <button
                type="button"
                onClick={handlePrev}
                disabled={filteredCards.length <= 1}
                aria-label="Previous card"
                className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-card px-3.5 py-2.5 text-sm font-medium text-ink-soft hover:bg-elevated disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => setIsFlipped((f) => !f)}
                className="rounded-lg border border-line-strong bg-card px-4 py-2.5 text-sm font-medium text-ink hover:bg-elevated transition-colors cursor-pointer"
              >
                {isFlipped ? 'Show Question' : 'Flip Card'}
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={filteredCards.length <= 1}
                aria-label="Next card"
                className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-card px-3.5 py-2.5 text-sm font-medium text-ink-soft hover:bg-elevated disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5 order-1 sm:order-2">
              <button
                type="button"
                onClick={() => handleRate('hard')}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeRating === 'hard' || activeRating === 'again'
                    ? 'border-amber-600 bg-amber-600 text-white'
                    : 'border-amber-300 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/70'
                }`}
              >
                <RotateCcw className="h-4 w-4" />
                Need Practice
              </button>

              <button
                type="button"
                onClick={() => handleRate('mastered')}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeRating === 'mastered'
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/70'
                }`}
              >
                <Check className="h-4 w-4" />
                Reviewed
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-ink-muted">
            <span>Shortcuts: Space flip</span>
            <span aria-hidden="true">·</span>
            <span>← / → navigate</span>
            <span aria-hidden="true">·</span>
            <span>1 need practice</span>
            <span aria-hidden="true">·</span>
            <span>2 reviewed</span>
            {activeRating && onClearRating && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onClearRating(activeCard.id)}
                  className="underline hover:text-ink cursor-pointer"
                >
                  Clear rating
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Compact Card Index Grid for fast scanning */}
      {showOverviewList && filteredCards.length > 1 && (
        <div className="pt-6 border-t border-line space-y-3">
          <h3 className="text-sm font-semibold text-ink">
            All cards in this view
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCards.map((card, idx) => {
              const r = ratings[card.id];
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setIsFlipped(false);
                    setShowHint(false);
                  }}
                  className={`flex flex-col justify-between gap-2 rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-blue-600 dark:border-blue-500 bg-blue-50/70 dark:bg-[#1b273a]'
                      : 'border-line bg-card hover:border-line-strong'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted">
                    <span className="truncate">{card.topic}</span>
                    <span
                      className={`shrink-0 font-medium ${
                        r === 'mastered'
                          ? 'text-emerald-800 dark:text-emerald-300'
                          : r === 'hard' || r === 'again'
                            ? 'text-amber-800 dark:text-amber-300'
                            : 'text-ink-muted'
                      }`}
                    >
                      {r === 'mastered' ? 'Reviewed' : r === 'hard' || r === 'again' ? 'Practice' : `#${idx + 1}`}
                    </span>
                  </div>
                  <div className="line-clamp-2 text-xs font-medium leading-relaxed text-ink break-words">
                    <MathText text={card.front} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
