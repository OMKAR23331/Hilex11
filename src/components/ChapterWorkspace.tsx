import { ArrowLeft, Bookmark, BookOpen, Columns2, HelpCircle, Layers } from 'lucide-react';
import { SUBJECT_MAP } from '../data';
import {
  CardRating,
  Chapter,
  CustomNote,
  Flashcard,
  FrequentQuestion,
  QuestionAttempt,
  QuestionFlags,
  SrsItem,
  WorkspaceTab,
} from '../types';
import { FaqList } from './FaqList';
import { FlashcardDeck } from './FlashcardDeck';
import { MathText } from './MathText';
import { PyqArchiveView } from './PyqArchiveView';
import { ShortNotesView } from './ShortNotesView';
import { SprintTimer } from './SprintTimer';

interface ChapterWorkspaceProps {
  chapter: Chapter;
  chapterCards: Flashcard[];
  chapterPyqs: FrequentQuestion[];
  chapterNotes: CustomNote[];
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  ratings: Record<string, CardRating>;
  solvedFaqs: Record<string, boolean>;
  questionFlags: Record<string, QuestionFlags>;
  questionNotes: Record<string, string>;
  questionSrs: Record<string, SrsItem>;
  questionAttempts: Record<string, QuestionAttempt>;
  bookmarkedCards: string[];
  bookmarkedFaqs: string[];
  isChapterBookmarked: boolean;
  onBack: () => void;
  onRateCard: (cardId: string, rating: CardRating) => void;
  onClearCardRating: (cardId: string) => void;
  onToggleBookmarkCard: (cardId: string) => void;
  onToggleBookmarkFaq: (faqId: string) => void;
  onToggleBookmarkChapter: (chapterId: string) => void;
  onToggleFaqSolved: (faqId: string, solved?: boolean) => void;
  onToggleFlag: (faqId: string, flag: 'difficult' | 'important') => void;
  onSaveQuestionNote: (faqId: string, note: string) => void;
  mistakeQuestionIds?: string[];
  onOpenMistakeNotebook?: (faq: FrequentQuestion) => void;
  onRecordAttempt?: (faq: FrequentQuestion, selectedOptionIndex: number) => void;
  onOpenAddCard: () => void;
  onDeleteCustomCard: (cardId: string) => void;
  onOpenAddPyq: (defaultTrack?: 'main' | 'advanced') => void;
  onDeleteCustomPyq: (pyqId: string) => void;
  onSaveNote: (payload: { id?: string; chapterId: string; subject: Chapter['subject']; title: string; content: string }) => void;
  onDeleteNote: (noteId: string) => void;
  modalOpen?: boolean;
}

export function ChapterWorkspace({
  chapter,
  chapterCards,
  chapterPyqs,
  chapterNotes,
  activeTab,
  onTabChange,
  ratings,
  solvedFaqs,
  questionFlags,
  questionNotes,
  questionSrs,
  questionAttempts,
  bookmarkedCards,
  bookmarkedFaqs,
  isChapterBookmarked,
  onBack,
  onRateCard,
  onClearCardRating,
  onToggleBookmarkCard,
  onToggleBookmarkFaq,
  onToggleBookmarkChapter,
  onToggleFaqSolved,
  onToggleFlag,
  onSaveQuestionNote,
  mistakeQuestionIds = [],
  onOpenMistakeNotebook,
  onRecordAttempt,
  onOpenAddCard,
  onDeleteCustomCard,
  onOpenAddPyq,
  onDeleteCustomPyq,
  onSaveNote,
  onDeleteNote,
  modalOpen = false,
}: ChapterWorkspaceProps) {
  const meta = SUBJECT_MAP[chapter.subject];
  const reviewedCount = chapterCards.filter((c) => ratings[c.id] === 'mastered').length;
  const solvedCount = chapter.faqs.filter((q) => solvedFaqs[q.id]).length;
  const solvedPyqCount = chapterPyqs.filter((q) => solvedFaqs[q.id]).length;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
      {/* Breadcrumb & Utility Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to chapters
        </button>

        <div className="flex items-center gap-2.5">
          <SprintTimer defaultMinutes={chapter.estimatedMinutes} />
          <button
            type="button"
            onClick={() => onToggleBookmarkChapter(chapter.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isChapterBookmarked
                ? 'border-blue-600 bg-blue-50/80 dark:bg-[#1e2c42] text-blue-800 dark:text-[#86aef5]'
                : 'border-line-strong bg-card text-ink-soft hover:bg-elevated'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isChapterBookmarked ? 'fill-current' : ''}`} />
            {isChapterBookmarked ? 'Saved' : 'Save chapter'}
          </button>
        </div>
      </div>

      {/* Chapter Title Block */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-ink-muted">
          <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
          <span aria-hidden="true">·</span>
          <span>Chapter {chapter.number}</span>
          <span aria-hidden="true">·</span>
          <span>{chapter.classLevel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{chapter.weightagePercent} weightage</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          {chapter.title}
        </h1>
        <p className="max-w-3xl text-sm sm:text-base text-ink-soft leading-relaxed break-words">
          <MathText text={chapter.summary} />
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="no-print border-b border-line">
        <div className="flex items-center gap-6 overflow-x-auto clean-scroll">
          {(
            [
              {
                id: 'flashcards',
                label: 'Flashcards',
                meta: `${reviewedCount}/${chapterCards.length}`,
                icon: Layers,
              },
              {
                id: 'faqs',
                label: 'PYQs & FAQs',
                meta: `${solvedCount}/${chapter.faqs.length}`,
                icon: HelpCircle,
              },
              {
                id: 'pyqs',
                label: 'PYQ Archive',
                meta: `${solvedPyqCount}/${chapterPyqs.length}`,
                icon: Columns2,
              },
              {
                id: 'notes',
                label: 'Short Notes',
                meta: `${chapter.notes.formulas.length} formulas`,
                icon: BookOpen,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative inline-flex items-center gap-2 pb-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-ink font-semibold'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                <span className="font-mono text-xs text-ink-muted tabular-nums">({tab.meta})</span>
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
      </div>

      {/* Tab Body */}
      <div className="pt-1">
        {activeTab === 'flashcards' && (
          <FlashcardDeck
            cards={chapterCards}
            ratings={ratings}
            bookmarkedCards={bookmarkedCards}
            onRateCard={onRateCard}
            onClearRating={onClearCardRating}
            onToggleBookmark={onToggleBookmarkCard}
            onRequestAddCard={onOpenAddCard}
            onDeleteCustomCard={onDeleteCustomCard}
            enableKeyboard={!modalOpen}
          />
        )}

        {activeTab === 'faqs' && (
          <FaqList
            faqs={chapter.faqs}
            solvedFaqs={solvedFaqs}
            bookmarkedFaqs={bookmarkedFaqs}
            questionFlags={questionFlags}
            questionNotes={questionNotes}
            questionSrs={questionSrs}
            questionAttempts={questionAttempts}
            onToggleSolved={onToggleFaqSolved}
            onToggleBookmark={onToggleBookmarkFaq}
            onToggleFlag={onToggleFlag}
            onSaveNote={onSaveQuestionNote}
            mistakeQuestionIds={mistakeQuestionIds}
            onOpenMistakeNotebook={onOpenMistakeNotebook}
            onRecordAttempt={onRecordAttempt}
          />
        )}

        {activeTab === 'pyqs' && (
          <PyqArchiveView
            chapterTitle={chapter.title}
            pyqs={chapterPyqs}
            solvedFaqs={solvedFaqs}
            bookmarkedFaqs={bookmarkedFaqs}
            questionFlags={questionFlags}
            questionNotes={questionNotes}
            questionSrs={questionSrs}
            questionAttempts={questionAttempts}
            onToggleSolved={onToggleFaqSolved}
            onToggleBookmark={onToggleBookmarkFaq}
            onToggleFlag={onToggleFlag}
            onSaveNote={onSaveQuestionNote}
            mistakeQuestionIds={mistakeQuestionIds}
            onOpenMistakeNotebook={onOpenMistakeNotebook}
            onRecordAttempt={onRecordAttempt}
            onRequestAddPyq={onOpenAddPyq}
            onDeleteCustomPyq={onDeleteCustomPyq}
          />
        )}

        {activeTab === 'notes' && (
          <ShortNotesView
            chapter={chapter}
            chapterNotes={chapterNotes}
            onSaveNote={onSaveNote}
            onDeleteNote={onDeleteNote}
            onJumpToTab={onTabChange}
          />
        )}
      </div>
    </div>
  );
}
