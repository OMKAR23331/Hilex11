import { useMemo, useRef, useState } from 'react';
import { AlertTriangle, Download, Moon, RotateCcw, Sun, Upload } from 'lucide-react';
import { AddCardModal } from './components/AddCardModal';
import { AddPyqModal } from './components/AddPyqModal';
import { AnalyticsView } from './components/AnalyticsView';
import { ChaptersView } from './components/ChaptersView';
import { ChapterTrackerView } from './components/ChapterTrackerView';
import { ChapterWorkspace } from './components/ChapterWorkspace';
import { CustomCardsView } from './components/CustomCardsView';
import { FormulaVaultView } from './components/FormulaVaultView';
import { HomeView } from './components/HomeView';
import { MistakeNotebookModal } from './components/MistakeNotebookModal';
import { MistakeNotebookView } from './components/MistakeNotebookView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QuickReviseModal } from './components/QuickReviseModal';
import { SavedView } from './components/SavedView';
import { TopBar } from './components/TopBar';
import { ALL_BUILTIN_FLASHCARDS, ALL_FAQS, getChapterById } from './data';
import { useStudyStore } from './hooks/useStudyStore';
import { AppView, Chapter, FrequentQuestion, SubjectId, WorkspaceTab } from './types';
import { getLocalDateIso } from './utils/spacedRepetition';

export default function App() {
  const {
    state,
    storageError,
    rateCard,
    clearCardRating,
    toggleFaqSolved,
    recordQuestionAttempt,
    clearQuestionAttempt,
    toggleQuestionFlag,
    saveQuestionNote,
    saveMistakeEntry,
    toggleMistakeResolved,
    markMistakeRevised,
    deleteMistakeEntry,
    toggleBookmarkFormula,
    toggleChapterStage,
    setChapterConfirmedComplete,
    resetChapterProgress,
    recordRecentChapter,
    setDailyTarget,
    toggleBookmarkCard,
    toggleBookmarkFaq,
    toggleBookmarkChapter,
    addCustomCard,
    deleteCustomCard,
    addCustomPyq,
    deleteCustomPyq,
    saveCustomNote,
    deleteCustomNote,
    exportStudyData,
    importStudyData,
    toggleTheme,
    resetProgress,
  } = useStudyStore();

  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('flashcards');
  const [preferredChapterTab, setPreferredChapterTab] = useState<WorkspaceTab>('flashcards');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [quickReviseOpen, setQuickReviseOpen] = useState(false);
  const [quickReviseMode, setQuickReviseMode] = useState<'flashcards' | 'pyqs'>('flashcards');
  const [addCardOpen, setAddCardOpen] = useState(false);
  const [addPyqOpen, setAddPyqOpen] = useState(false);
  const [mistakeModalQuestion, setMistakeModalQuestion] = useState<FrequentQuestion | null>(null);
  const [defaultPyqTrack, setDefaultPyqTrack] = useState<'main' | 'advanced'>('main');
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const anyModalOpen = quickReviseOpen || addCardOpen || addPyqOpen || Boolean(mistakeModalQuestion);

  const mistakeQuestionIds = useMemo(
    () => Object.keys(state.mistakeEntries),
    [state.mistakeEntries]
  );

  const allFlashcards = useMemo(
    () => [...state.customCards, ...ALL_BUILTIN_FLASHCARDS],
    [state.customCards]
  );

  const allFaqs = useMemo(
    () => [...state.customPyqs, ...ALL_FAQS],
    [state.customPyqs]
  );

  const pendingRevisionCount = useMemo(() => {
    const today = getLocalDateIso();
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
    return dueQuestions + dueCards;
  }, [allFaqs, allFlashcards, state.questionAttempts, state.questionSrs, state.cardSrs, state.cardRatings]);

  const activeChapter = selectedChapterId ? getChapterById(selectedChapterId) : undefined;

  const chapterCards = useMemo(() => {
    if (!activeChapter) return [];
    const customForChapter = state.customCards.filter((c) => c.chapterId === activeChapter.id);
    return [...customForChapter, ...activeChapter.flashcards];
  }, [activeChapter, state.customCards]);

  const chapterPyqs = useMemo(() => {
    if (!activeChapter) return [];
    const customForChapter = state.customPyqs.filter((q) => q.chapterId === activeChapter.id);
    const builtInPyqs = activeChapter.faqs.filter((q) => q.isPyq);
    return [...customForChapter, ...builtInPyqs];
  }, [activeChapter, state.customPyqs]);

  const chapterNotes = useMemo(() => {
    if (!activeChapter) return [];
    return state.customNotes.filter((n) => n.chapterId === activeChapter.id);
  }, [activeChapter, state.customNotes]);

  const handleNavigate = (view: AppView) => {
    if (view === 'chapters') {
      setPreferredChapterTab('flashcards');
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSubject = (subject: SubjectId) => {
    setPreferredChapterTab('flashcards');
    setSubjectFilter(subject);
    setOnlyFlagged(false);
    setSearchQuery('');
    setActiveView('chapters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMode = (mode: WorkspaceTab) => {
    if (mode === 'flashcards') {
      setQuickReviseMode('flashcards');
      setQuickReviseOpen(true);
      return;
    }
    if (mode === 'faqs') {
      setQuickReviseMode('pyqs');
      setQuickReviseOpen(true);
      return;
    }
    setPreferredChapterTab(mode);
    setSubjectFilter('all');
    setOnlyFlagged(false);
    setSearchQuery('');
    setActiveView('chapters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchJump = (q: string) => {
    setPreferredChapterTab('flashcards');
    setSearchQuery(q);
    setSubjectFilter('all');
    setOnlyFlagged(false);
    setActiveView('chapters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenChapter = (chapter: Chapter, initialTab: WorkspaceTab = 'flashcards') => {
    recordRecentChapter(chapter.id);
    setSelectedChapterId(chapter.id);
    setWorkspaceTab(initialTab);
    setActiveView('chapter');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartSmartRevision = () => {
    const today = getLocalDateIso();
    const hasDueQuestions = allFaqs.some((q) => {
      const att = state.questionAttempts[q.id];
      const srs = state.questionSrs[q.id];
      return Boolean((att && !att.isCorrect) || (srs && srs.nextReviewAt <= today));
    });
    setQuickReviseMode(hasDueQuestions ? 'pyqs' : 'flashcards');
    setQuickReviseOpen(true);
  };

  const handleOpenAddPyq = (track: 'main' | 'advanced' = 'main') => {
    setDefaultPyqTrack(track);
    setAddPyqOpen(true);
  };

  const handleExportBackup = () => {
    try {
      const json = exportStudyData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sutra-backup-${getLocalDateIso()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupFeedback('Backup downloaded.');
      window.setTimeout(() => setBackupFeedback(null), 2500);
    } catch {
      setBackupFeedback('Could not export backup.');
      window.setTimeout(() => setBackupFeedback(null), 2500);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = importStudyData(text);
      setBackupFeedback(result.ok ? 'Backup restored.' : result.error || 'Import failed.');
      window.setTimeout(() => setBackupFeedback(null), 3000);
    } catch {
      setBackupFeedback('Failed to read file.');
      window.setTimeout(() => setBackupFeedback(null), 3000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink transition-colors">
      <TopBar
        activeView={activeView}
        pendingCount={pendingRevisionCount}
        onNavigate={handleNavigate}
        onStartQuickRevise={handleStartSmartRevision}
      />

      {storageError && (
        <div
          role="alert"
          className="border-b border-amber-300/70 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-4 py-2 text-center text-xs text-amber-900 dark:text-amber-200"
        >
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            {storageError}
          </span>
        </div>
      )}

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            allFlashcards={allFlashcards}
            allFaqs={allFaqs}
            state={state}
            onSelectSubject={handleSelectSubject}
            onOpenChapter={handleOpenChapter}
            onOpenMode={handleOpenMode}
            onStartSmartRevision={handleStartSmartRevision}
            onOpenSaved={() => handleNavigate('saved')}
            onOpenView={handleNavigate}
            onSearchJump={handleSearchJump}
            onSetDailyTarget={setDailyTarget}
            onToggleTheme={toggleTheme}
          />
        )}

        {activeView === 'chapters' && (
          <ChaptersView
            subjectFilter={subjectFilter}
            onSubjectFilterChange={setSubjectFilter}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            onlyFlagged={onlyFlagged}
            onOnlyFlaggedChange={setOnlyFlagged}
            allFlashcards={allFlashcards}
            allFaqs={allFaqs}
            state={state}
            preferredTab={preferredChapterTab}
            onOpenChapter={(ch, tab) => handleOpenChapter(ch, tab ?? preferredChapterTab)}
            onToggleBookmarkChapter={toggleBookmarkChapter}
          />
        )}

        {activeView === 'chapter' && activeChapter && (
          <ChapterWorkspace
            chapter={activeChapter}
            chapterCards={chapterCards}
            chapterPyqs={chapterPyqs}
            chapterNotes={chapterNotes}
            activeTab={workspaceTab}
            onTabChange={setWorkspaceTab}
            ratings={state.cardRatings}
            solvedFaqs={state.solvedFaqs}
            questionFlags={state.questionFlags}
            questionNotes={state.questionNotes}
            questionSrs={state.questionSrs}
            questionAttempts={state.questionAttempts}
            bookmarkedCards={state.bookmarkedCards}
            bookmarkedFaqs={state.bookmarkedFaqs}
            isChapterBookmarked={state.bookmarkedChapters.includes(activeChapter.id)}
            onBack={() => handleNavigate('chapters')}
            onRateCard={rateCard}
            onClearCardRating={clearCardRating}
            onToggleBookmarkCard={toggleBookmarkCard}
            onToggleBookmarkFaq={toggleBookmarkFaq}
            onToggleBookmarkChapter={toggleBookmarkChapter}
            onToggleFaqSolved={toggleFaqSolved}
            onToggleFlag={toggleQuestionFlag}
            onSaveQuestionNote={saveQuestionNote}
            mistakeQuestionIds={mistakeQuestionIds}
            onOpenMistakeNotebook={setMistakeModalQuestion}
            onRecordAttempt={recordQuestionAttempt}
            onOpenAddCard={() => setAddCardOpen(true)}
            onDeleteCustomCard={deleteCustomCard}
            onOpenAddPyq={handleOpenAddPyq}
            onDeleteCustomPyq={deleteCustomPyq}
            onSaveNote={saveCustomNote}
            onDeleteNote={deleteCustomNote}
            modalOpen={anyModalOpen}
          />
        )}

        {activeView === 'mistakes' && (
          <MistakeNotebookView
            allFaqs={allFaqs}
            mistakeEntries={state.mistakeEntries}
            questionAttempts={state.questionAttempts}
            onSaveMistake={saveMistakeEntry}
            onToggleResolved={toggleMistakeResolved}
            onMarkRevised={markMistakeRevised}
            onDeleteMistake={deleteMistakeEntry}
            onOpenChapter={handleOpenChapter}
            onBrowseChapters={() => handleNavigate('chapters')}
          />
        )}

        {activeView === 'formulas' && (
          <FormulaVaultView
            bookmarkedFormulas={state.bookmarkedFormulas}
            onToggleBookmark={toggleBookmarkFormula}
            onOpenChapter={handleOpenChapter}
          />
        )}

        {activeView === 'tracker' && (
          <ChapterTrackerView
            chapterProgress={state.chapterProgress}
            onToggleStage={toggleChapterStage}
            onSetConfirmedComplete={setChapterConfirmedComplete}
            onResetChapter={resetChapterProgress}
            onOpenChapter={handleOpenChapter}
          />
        )}

        {activeView === 'analytics' && (
          <AnalyticsView
            allFlashcards={allFlashcards}
            allFaqs={allFaqs}
            state={state}
            onRecordAttempt={recordQuestionAttempt}
            onClearAttempt={clearQuestionAttempt}
            onOpenChapter={handleOpenChapter}
            onOpenMistakeNotebook={setMistakeModalQuestion}
            onStartPyqPractice={() => {
              setQuickReviseMode('pyqs');
              setQuickReviseOpen(true);
            }}
            onBrowseChapters={() => handleNavigate('chapters')}
          />
        )}

        {activeView === 'saved' && (
          <SavedView
            allFlashcards={allFlashcards}
            allFaqs={allFaqs}
            state={state}
            onRateCard={rateCard}
            onClearCardRating={clearCardRating}
            onToggleBookmarkCard={toggleBookmarkCard}
            onToggleBookmarkFaq={toggleBookmarkFaq}
            onToggleBookmarkChapter={toggleBookmarkChapter}
            onToggleFlag={toggleQuestionFlag}
            onSaveQuestionNote={saveQuestionNote}
            onOpenMistakeNotebook={setMistakeModalQuestion}
            onToggleFaqSolved={toggleFaqSolved}
            onRecordAttempt={recordQuestionAttempt}
            onOpenChapter={(ch) => handleOpenChapter(ch, 'flashcards')}
            modalOpen={anyModalOpen}
          />
        )}

        {activeView === 'custom' && (
          <CustomCardsView
            state={state}
            onOpenAddCard={() => setAddCardOpen(true)}
            onRateCard={rateCard}
            onClearCardRating={clearCardRating}
            onToggleBookmarkCard={toggleBookmarkCard}
            onDeleteCustomCard={deleteCustomCard}
            onDeleteNote={deleteCustomNote}
            modalOpen={anyModalOpen}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-line bg-card/70">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <p>
            <span className="font-display font-semibold text-ink">
              Sutra
            </span>{' '}
            · Fast revision deck for JEE Main &amp; Advanced. Progress saves automatically in your browser.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <div className="sm:hidden">
              <PWAInstallButton compact />
            </div>
            {backupFeedback && (
              <span className="font-medium text-emerald-800 dark:text-emerald-300">
                {backupFeedback}
              </span>
            )}

            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 hover:text-ink transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export backup
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 hover:text-ink transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Restore backup
            </button>

            {confirmReset ? (
              <div className="flex items-center gap-2">
                <span>Reset progress?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                  }}
                  className="font-semibold text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="hover:text-ink cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 hover:text-ink transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset progress
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-elevated px-2.5 py-1.5 text-ink-soft hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
            >
              {state.theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  Warm paper
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  Night mode
                </>
              )}
            </button>
          </div>
        </div>
      </footer>

      <QuickReviseModal
        isOpen={quickReviseOpen}
        initialMode={quickReviseMode}
        allFlashcards={allFlashcards}
        allFaqs={allFaqs}
        ratings={state.cardRatings}
        cardSrs={state.cardSrs}
        solvedFaqs={state.solvedFaqs}
        questionAttempts={state.questionAttempts}
        questionSrs={state.questionSrs}
        questionFlags={state.questionFlags}
        questionNotes={state.questionNotes}
        bookmarkedCards={state.bookmarkedCards}
        bookmarkedFaqs={state.bookmarkedFaqs}
        onClose={() => setQuickReviseOpen(false)}
        onRateCard={rateCard}
        onClearCardRating={clearCardRating}
        onToggleBookmarkCard={toggleBookmarkCard}
        onToggleBookmarkFaq={toggleBookmarkFaq}
        onToggleFlag={toggleQuestionFlag}
        onSaveNote={saveQuestionNote}
        mistakeQuestionIds={mistakeQuestionIds}
        onOpenMistakeNotebook={setMistakeModalQuestion}
        onToggleFaqSolved={toggleFaqSolved}
        onRecordAttempt={recordQuestionAttempt}
      />

      <AddCardModal
        isOpen={addCardOpen}
        defaultChapterId={activeView === 'chapter' && activeChapter ? activeChapter.id : undefined}
        onClose={() => setAddCardOpen(false)}
        onSave={addCustomCard}
      />

      <AddPyqModal
        isOpen={addPyqOpen}
        defaultChapterId={activeView === 'chapter' && activeChapter ? activeChapter.id : undefined}
        defaultTrack={defaultPyqTrack}
        existingQuestions={allFaqs}
        onClose={() => setAddPyqOpen(false)}
        onSave={addCustomPyq}
      />

      <MistakeNotebookModal
        isOpen={Boolean(mistakeModalQuestion)}
        question={mistakeModalQuestion}
        existing={mistakeModalQuestion ? state.mistakeEntries[mistakeModalQuestion.id] : undefined}
        onClose={() => setMistakeModalQuestion(null)}
        onSave={saveMistakeEntry}
        onDelete={deleteMistakeEntry}
      />

      <OfflineIndicator />
    </div>
  );
}
