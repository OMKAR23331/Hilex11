import { useEffect, useState } from 'react';
import { CheckCircle2, NotebookPen, X } from 'lucide-react';
import { getChapterById, SUBJECT_MAP } from '../data';
import { FrequentQuestion, MistakeCategory, MistakeEntry } from '../types';
import { MISTAKE_CATEGORIES } from '../utils/learningMeta';
import { MathText } from './MathText';

interface MistakeNotebookModalProps {
  isOpen: boolean;
  question: FrequentQuestion | null;
  existing?: MistakeEntry;
  onClose: () => void;
  onSave: (payload: {
    questionId: string;
    chapterId: string;
    subject: FrequentQuestion['subject'];
    topic: string;
    category: MistakeCategory;
    whyWrong: string;
    correctApproach: string;
    resolved?: boolean;
  }) => void;
  onDelete?: (questionId: string) => void;
}

export function MistakeNotebookModal({
  isOpen,
  question,
  existing,
  onClose,
  onSave,
  onDelete,
}: MistakeNotebookModalProps) {
  const [category, setCategory] = useState<MistakeCategory>('conceptual');
  const [whyWrong, setWhyWrong] = useState('');
  const [correctApproach, setCorrectApproach] = useState('');
  const [resolved, setResolved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !question) return;
    setCategory(existing?.category ?? 'conceptual');
    setWhyWrong(existing?.whyWrong ?? '');
    setCorrectApproach(existing?.correctApproach ?? '');
    setResolved(existing?.resolved ?? false);
    setError(null);
  }, [isOpen, question, existing]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !question) return null;

  const chapter = getChapterById(question.chapterId);
  const meta = SUBJECT_MAP[question.subject];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whyWrong.trim() && !correctApproach.trim()) {
      setError('Add a brief note explaining why the mistake happened or the correct approach.');
      return;
    }
    onSave({
      questionId: question.id,
      chapterId: question.chapterId,
      subject: question.subject,
      topic: question.topic,
      category,
      whyWrong,
      correctApproach,
      resolved,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mistake-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto clean-scroll rounded-2xl border border-line-strong bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-card/95 backdrop-blur-xs px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <NotebookPen className="h-4 w-4 text-blue-700 dark:text-[#86aef5] shrink-0" />
            <h2 id="mistake-modal-title" className="font-display text-base sm:text-lg font-bold text-ink truncate">
              {existing ? 'Edit Mistake Entry' : 'Save to Mistake Notebook'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-elevated cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {/* Question Preview */}
          <div className="rounded-xl border border-line bg-sunken p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
              <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
              {chapter && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {chapter.number}. {chapter.title}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{question.topic}</span>
            </div>
            <p className="text-sm font-medium leading-relaxed text-ink break-words">
              <MathText text={question.question} />
            </p>
          </div>

          {/* Mistake Category */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Mistake Category
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {MISTAKE_CATEGORIES.map((cat) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-blue-600 dark:border-blue-400 bg-blue-50/70 dark:bg-[#1b273a] text-ink'
                        : 'border-line bg-sunken/60 text-ink-soft hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    <p className="text-xs font-semibold">{cat.label}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted leading-snug">
                      {cat.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Why did I make this mistake */}
          <div className="space-y-1.5">
            <label
              htmlFor="mistake-why"
              className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
            >
              Why I Made This Mistake
            </label>
            <textarea
              id="mistake-why"
              rows={3}
              value={whyWrong}
              onChange={(e) => {
                setWhyWrong(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Write honestly what went wrong (e.g., forgot negative sign, applied formula when h wasn't << R, misread unit)..."
              className="w-full rounded-lg border border-line-strong bg-sunken/60 px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none resize-y"
            />
          </div>

          {/* Correct Approach / Solution */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mistake-approach"
                className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
              >
                Correct Approach / Key Takeaway
              </label>
              <button
                type="button"
                onClick={() =>
                  setCorrectApproach((prev) =>
                    prev.trim() ? prev : question.solution.join('\n')
                  )
                }
                className="text-[11px] font-medium text-blue-700 dark:text-[#86aef5] hover:underline cursor-pointer"
              >
                Fill from solution
              </button>
            </div>
            <textarea
              id="mistake-approach"
              rows={3}
              value={correctApproach}
              onChange={(e) => {
                setCorrectApproach(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Write the exact step, shortcut, or condition to follow next time..."
              className="w-full rounded-lg border border-line-strong bg-sunken/60 px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none resize-y"
            />
          </div>

          {/* Resolution toggle */}
          {existing && (
            <button
              type="button"
              onClick={() => setResolved((r) => !r)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                resolved
                  ? 'border-emerald-600 bg-emerald-50/75 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                  : 'border-line-strong bg-sunken text-ink-soft hover:text-ink'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {resolved ? 'Marked as resolved' : 'Mark as resolved after revising'}
            </button>
          )}

          {error && (
            <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-line">
            <div>
              {existing && onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(question.id);
                    onClose();
                  }}
                  className="text-xs font-medium text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Remove from notebook
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-line-strong bg-elevated px-4 py-2 text-xs sm:text-sm font-medium text-ink-soft hover:text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] transition-colors cursor-pointer"
              >
                {existing ? 'Update entry' : 'Save mistake'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
