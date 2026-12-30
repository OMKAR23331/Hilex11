import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Lightbulb,
  NotebookPen,
  Sparkles,
  Star,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { SUBJECT_MAP } from '../data';
import {
  Chapter,
  FrequentQuestion,
  QuestionAttempt,
  QuestionFlags,
  SrsItem,
} from '../types';
import {
  getImportantConcept,
  getQuestionLevelMeta,
  getRelevantFormula,
} from '../utils/questionQuality';
import { formatNextReviewLabel } from '../utils/spacedRepetition';
import { MathFormula, MathText } from './MathText';

interface QuestionCardProps {
  faq: FrequentQuestion;
  chapter?: Chapter;
  indexLabel: string;
  isSolved: boolean;
  isBookmarked: boolean;
  flags?: QuestionFlags;
  personalNote?: string;
  srs?: SrsItem;
  attempt?: QuestionAttempt;
  selectedOption?: number;
  showSubject?: boolean;
  compact?: boolean;
  onSelectOption: (optIdx: number) => void;
  onToggleSolved: () => void;
  onToggleBookmark: () => void;
  onToggleFlag?: (flag: 'difficult' | 'important') => void;
  onSaveNote?: (note: string) => void;
  inMistakeNotebook?: boolean;
  onOpenMistakeNotebook?: () => void;
  onDeleteCustom?: () => void;
}

export function QuestionCard({
  faq,
  chapter,
  indexLabel,
  isSolved,
  isBookmarked,
  flags,
  personalNote = '',
  srs,
  attempt,
  selectedOption,
  showSubject = false,
  compact = false,
  onSelectOption,
  onToggleSolved,
  onToggleBookmark,
  onToggleFlag,
  onSaveNote,
  inMistakeNotebook = false,
  onOpenMistakeNotebook,
  onDeleteCustom,
}: QuestionCardProps) {
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [draftNote, setDraftNote] = useState(personalNote);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  useEffect(() => {
    setDraftNote(personalNote);
  }, [personalNote]);

  const hasAnswered = selectedOption !== undefined;
  const isCorrect = hasAnswered && selectedOption === faq.correctOptionIndex;
  const subjectMeta = SUBJECT_MAP[faq.subject];
  const levelMeta = getQuestionLevelMeta(faq);
  const relevantFormula = showExplanation ? getRelevantFormula(faq, chapter) : null;
  const importantConcept = showExplanation ? getImportantConcept(faq, chapter) : '';
  const examTip = faq.examTip?.trim() || faq.patternNote?.trim() || '';
  const reviewLabel = formatNextReviewLabel(srs, attempt);
  const isDue = Boolean((attempt && !attempt.isCorrect) || reviewLabel === 'Due today');

  const sourceBadge = faq.isCustom
    ? 'Verified PYQ'
    : faq.isPyq
      ? 'PYQ Pattern'
      : 'Original Concept';
  const refLabel = faq.yearLabel || faq.yearBand || faq.examRef;
  const correctLetter =
    faq.correctOptionIndex !== undefined &&
    faq.options &&
    faq.options[faq.correctOptionIndex] !== undefined
      ? String.fromCharCode(65 + faq.correctOptionIndex)
      : null;

  const isDifficult = Boolean(flags?.difficult);
  const isImportant = Boolean(flags?.important);
  const hasSavedNote = Boolean(personalNote.trim());

  const handleSaveNote = () => {
    if (!onSaveNote) return;
    onSaveNote(draftNote);
    setNoteSavedFeedback(true);
    window.setTimeout(() => setNoteSavedFeedback(false), 1600);
  };

  return (
    <article
      className={`rounded-xl border bg-card transition-colors flex flex-col gap-4 min-w-0 ${
        isDue
          ? 'border-amber-500/45 dark:border-amber-500/35'
          : 'border-line'
      } ${compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'}`}
    >
      {/* Top aligned header: Index badge + unboxed metadata + action icons */}
      <div className="flex items-start justify-between gap-3 min-w-0">
        <div className="flex items-start gap-3 min-w-0">
          <span className="inline-flex items-center justify-center min-w-[2.6rem] h-7 px-2 rounded-md border border-line bg-sunken font-mono text-xs font-semibold tabular-nums text-ink shrink-0">
            {indexLabel}
          </span>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs leading-snug text-ink-muted">
              <span className={`font-semibold whitespace-nowrap ${levelMeta.colorClass}`}>
                {levelMeta.fullLabel}
              </span>
              {showSubject && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className={`font-semibold whitespace-nowrap ${subjectMeta.accentText}`}>
                    {subjectMeta.name}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{sourceBadge}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{refLabel}</span>
              {faq.priority2027 === 'Must Do' && !faq.isCustom && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-800 dark:text-amber-300 whitespace-nowrap">
                    Must-Do
                  </span>
                </>
              )}
              {isSolved && !isDue && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
                    <Check className="h-3.5 w-3.5" />
                    Solved
                  </span>
                </>
              )}
              {reviewLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
                      isDue
                        ? 'text-amber-800 dark:text-amber-300'
                        : reviewLabel.startsWith('Mastered')
                          ? 'text-emerald-800 dark:text-emerald-300'
                          : 'text-sky-800 dark:text-sky-300'
                    }`}
                  >
                    <Clock className="h-3 w-3" />
                    {reviewLabel}
                  </span>
                </>
              )}
            </div>

            <p className="text-xs font-medium text-ink-soft break-words">
              Topic: <span className="text-ink">{faq.topic}</span>
            </p>
          </div>
        </div>

        {/* Right icon actions: Difficult, Important, Bookmark, Delete */}
        <div className="flex items-center gap-0.5 shrink-0">
          {onToggleFlag && (
            <>
              <button
                type="button"
                aria-label={isDifficult ? 'Remove difficult flag' : 'Mark as difficult'}
                title={isDifficult ? 'Marked Difficult' : 'Mark as Difficult'}
                onClick={() => onToggleFlag('difficult')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  isDifficult
                    ? 'text-red-700 dark:text-red-400 bg-red-50/80 dark:bg-red-950/40'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Flag className={`h-3.5 w-3.5 ${isDifficult ? 'fill-current' : ''}`} />
              </button>

              <button
                type="button"
                aria-label={isImportant ? 'Remove important mark' : 'Mark as important'}
                title={isImportant ? 'Marked Important' : 'Mark as Important'}
                onClick={() => onToggleFlag('important')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  isImportant
                    ? 'text-amber-700 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/40'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${isImportant ? 'fill-current' : ''}`} />
              </button>
            </>
          )}

          {faq.isCustom && onDeleteCustom && (
            <button
              type="button"
              aria-label="Delete added question"
              onClick={onDeleteCustom}
              className="p-1.5 rounded-md text-ink-muted hover:text-red-700 dark:hover:text-red-400 transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}

          {onOpenMistakeNotebook && (
            <button
              type="button"
              aria-label={inMistakeNotebook ? 'Edit Mistake Notebook entry' : 'Save to Mistake Notebook'}
              title={inMistakeNotebook ? 'Saved in Mistake Notebook' : 'Save to Mistake Notebook'}
              onClick={onOpenMistakeNotebook}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                inMistakeNotebook
                  ? 'text-violet-700 dark:text-violet-300 bg-violet-50/80 dark:bg-violet-950/40'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <NotebookPen className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            aria-label={isBookmarked ? 'Remove question bookmark' : 'Bookmark question'}
            title={isBookmarked ? 'Saved' : 'Save / Bookmark question'}
            onClick={onToggleBookmark}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              isBookmarked
                ? 'text-blue-800 dark:text-[#86aef5] bg-blue-50/80 dark:bg-[#1e2c42]'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Question Statement */}
      <div className="min-w-0 px-0.5">
        <h3
          className={`font-medium text-ink break-words leading-[1.72] ${
            compact ? 'text-[14.5px] sm:text-[15px]' : 'text-[15px] sm:text-[15.5px]'
          }`}
        >
          <MathText text={faq.question} />
        </h3>
      </div>

      {/* MCQ Options */}
      {faq.options && faq.options.length > 0 && (
        <div
          className={`grid gap-2.5 pt-0.5 ${
            compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {faq.options.map((opt, optIdx) => {
            const isPicked = selectedOption === optIdx;
            const isRightOption = optIdx === faq.correctOptionIndex;

            let optionClasses =
              'border-line bg-sunken/70 text-ink hover:border-line-strong hover:bg-elevated/70';
            let letterClasses = 'text-ink-muted border-line-strong/60 bg-card';

            if (hasAnswered) {
              if (isRightOption) {
                optionClasses =
                  'border-emerald-600/80 bg-emerald-50/75 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100';
                letterClasses = 'border-emerald-600 bg-emerald-600 text-white';
              } else if (isPicked && !isRightOption) {
                optionClasses =
                  'border-red-500/80 bg-red-50/75 dark:bg-red-950/35 text-red-950 dark:text-red-100';
                letterClasses = 'border-red-600 bg-red-600 text-white';
              } else {
                optionClasses = 'border-line bg-card text-ink-muted';
                letterClasses = 'border-line bg-sunken text-ink-muted';
              }
            }

            return (
              <button
                key={optIdx}
                type="button"
                onClick={() => onSelectOption(optIdx)}
                className={`flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer min-w-0 ${optionClasses}`}
              >
                <span
                  className={`inline-flex items-center justify-center h-6 w-6 rounded border font-mono text-xs font-semibold shrink-0 mt-0.5 ${letterClasses}`}
                >
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span
                  className={`leading-[1.58] break-words min-w-0 flex-1 ${
                    compact ? 'text-[13.5px] sm:text-sm' : 'text-sm'
                  }`}
                >
                  <MathText text={opt} />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Lightweight post-attempt status line (full explanation remains hidden until opened) */}
      {hasAnswered && (
        <p
          className={`text-xs font-medium leading-relaxed ${
            isCorrect
              ? 'text-emerald-800 dark:text-emerald-300'
              : 'text-red-700 dark:text-red-400'
          }`}
        >
          {isCorrect
            ? 'Correct choice recorded and scheduled for spaced review.'
            : 'Incorrect choice recorded — prioritized for immediate revision. Open explanation below.'}
        </p>
      )}

      {/* Card Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-line/70">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-[13px]">
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="inline-flex items-center gap-1.5 font-medium text-ink-soft hover:text-ink transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {showHint ? 'Hide hint' : 'Hint'}
          </button>

          {onSaveNote && (
            <button
              type="button"
              onClick={() => setShowNoteEditor((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                hasSavedNote
                  ? 'text-sky-800 dark:text-sky-300'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              <StickyNote className="h-3.5 w-3.5" />
              {showNoteEditor ? 'Close note' : hasSavedNote ? 'View note' : 'Add note'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowExplanation((prev) => !prev)}
            aria-expanded={showExplanation}
            className="inline-flex items-center gap-1 font-semibold text-blue-800 dark:text-[#86aef5] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            {showExplanation ? 'Hide answer & explanation' : 'View answer & explanation'}
            {showExplanation ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleSolved}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            isSolved
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/80'
              : 'border border-line-strong text-ink-soft hover:text-ink hover:bg-elevated'
          }`}
        >
          <Check className="h-3.5 w-3.5" />
          {isSolved ? 'Solved' : 'Mark solved'}
        </button>
      </div>

      {/* Hint Drawer */}
      {showHint && (
        <div className="rounded-lg border border-line bg-sunken px-4 py-3 text-xs sm:text-sm leading-relaxed text-ink-soft break-words">
          <span className="font-semibold text-ink">Hint: </span>
          <MathText text={faq.hint} />
        </div>
      )}

      {/* Personal Note Drawer */}
      {showNoteEditor && onSaveNote && (
        <div className="rounded-lg border border-line bg-sunken p-3.5 sm:p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`note-${faq.id}`}
              className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted"
            >
              Personal Revision Note
            </label>
            {noteSavedFeedback && (
              <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                Saved locally
              </span>
            )}
          </div>
          <textarea
            id={`note-${faq.id}`}
            rows={2}
            value={draftNote}
            onChange={(e) => setDraftNote(e.target.value)}
            placeholder="Write a personal shortcut, sign reminder, or mistake takeaway..."
            className="w-full rounded-lg border border-line-strong bg-card px-3 py-2 text-xs sm:text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none resize-y"
          />
          <div className="flex items-center justify-end gap-2">
            {hasSavedNote && (
              <button
                type="button"
                onClick={() => {
                  setDraftNote('');
                  onSaveNote('');
                }}
                className="px-2.5 py-1 text-xs text-ink-muted hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveNote}
              className="rounded-md bg-blue-700 dark:bg-[#3f6fc9] px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] cursor-pointer"
            >
              Save note
            </button>
          </div>
        </div>
      )}

      {/* Full 6-Part Answer & Explanation Drawer (hidden until opened) */}
      {showExplanation && (
        <div className="space-y-4 rounded-xl border border-line bg-sunken p-4 sm:p-5 min-w-0">
          {/* 1. Correct Answer */}
          <div className="flex items-start gap-2.5 pb-3 border-b border-line/70">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
            <div className="min-w-0 space-y-0.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Correct Answer
              </p>
              <p className="text-sm sm:text-[15px] font-semibold text-ink break-words leading-relaxed">
                {correctLetter ? `Option ${correctLetter} — ` : ''}
                <MathText text={faq.answer} />
              </p>
            </div>
          </div>

          {/* 2. Step-by-step Explanation */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Step-by-step Explanation
            </p>
            <ol className="space-y-2">
              {faq.solution.map((step, sIdx) => (
                <li
                  key={sIdx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm leading-[1.6] text-ink min-w-0"
                >
                  <span className="inline-flex items-center justify-center h-5 w-5 rounded bg-card border border-line font-mono text-[11px] font-semibold text-ink-muted shrink-0 mt-0.5 tabular-nums">
                    {sIdx + 1}
                  </span>
                  <span className="break-words min-w-0 flex-1">
                    <MathText text={step} />
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* 3. Relevant Formula */}
          {relevantFormula && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Relevant Formula{relevantFormula.label ? ` · ${relevantFormula.label}` : ''}
              </p>
              <div className="rounded-lg border border-line bg-card px-4 py-3 overflow-x-auto clean-scroll text-center">
                <MathFormula expr={relevantFormula.expression} compact className="text-ink" />
                {relevantFormula.note && (
                  <p className="mt-2 text-xs text-ink-muted leading-relaxed break-words">
                    <MathText text={relevantFormula.note} />
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 4. Important Concept */}
          <div className="flex items-start gap-2.5 rounded-lg border border-line bg-card px-3.5 py-3 text-xs sm:text-sm text-ink-soft min-w-0">
            <BookOpen className="h-4 w-4 shrink-0 mt-0.5 text-sky-700 dark:text-sky-300" />
            <div className="min-w-0 space-y-0.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Important Concept
              </p>
              <p className="leading-relaxed text-ink break-words">
                <MathText text={importantConcept} />
              </p>
            </div>
          </div>

          {/* 5. Common Mistake to Avoid */}
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-300/60 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/25 px-3.5 py-3 text-xs sm:text-sm text-amber-950 dark:text-amber-200 min-w-0">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-800 dark:text-amber-300" />
            <div className="min-w-0 space-y-0.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-900/80 dark:text-amber-300/90">
                Common Mistake to Avoid
              </p>
              <p className="leading-relaxed break-words">
                <MathText text={faq.commonTrap} />
              </p>
            </div>
          </div>

          {/* 6. JEE Exam Tip (when relevant) */}
          {examTip && (
            <div className="flex items-start gap-2.5 rounded-lg border border-blue-200/70 dark:border-[#2a3f61] bg-blue-50/50 dark:bg-[#162133] px-3.5 py-3 text-xs sm:text-sm text-blue-950 dark:text-[#c7d9fa] min-w-0">
              <Sparkles className="h-4 w-4 shrink-0 mt-0.5 text-blue-700 dark:text-[#86aef5]" />
              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-800/80 dark:text-[#86aef5]">
                  JEE Exam Tip
                </p>
                <p className="leading-relaxed break-words">
                  <MathText text={examTip} />
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
