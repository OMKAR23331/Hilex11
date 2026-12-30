import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ALL_CHAPTERS } from '../data';
import { Flashcard, SubjectId } from '../types';

interface AddCardModalProps {
  isOpen: boolean;
  defaultChapterId?: string;
  onClose: () => void;
  onSave: (payload: {
    chapterId: string;
    subject: SubjectId;
    topic: string;
    front: string;
    formula?: string;
    back: string;
    hint?: string;
    tag?: Flashcard['tag'];
  }) => void;
}

export function AddCardModal({ isOpen, defaultChapterId, onClose, onSave }: AddCardModalProps) {
  const [chapterId, setChapterId] = useState(defaultChapterId || ALL_CHAPTERS[0].id);
  const [topic, setTopic] = useState('');
  const [tag, setTag] = useState<NonNullable<Flashcard['tag']>>('Formula');
  const [front, setFront] = useState('');
  const [formula, setFormula] = useState('');
  const [back, setBack] = useState('');
  const [hint, setHint] = useState('');

  useEffect(() => {
    if (isOpen) {
      setChapterId(defaultChapterId || ALL_CHAPTERS[0].id);
    }
  }, [isOpen, defaultChapterId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    const chapter = ALL_CHAPTERS.find((c) => c.id === chapterId) || ALL_CHAPTERS[0];
    onSave({
      chapterId: chapter.id,
      subject: chapter.subject,
      topic: topic.trim() || chapter.title,
      tag,
      front: front.trim(),
      formula: formula.trim() || undefined,
      back: back.trim(),
      hint: hint.trim() || undefined,
    });
    setTopic('');
    setFront('');
    setFormula('');
    setBack('');
    setHint('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-card-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-line bg-card p-6 shadow-xl max-h-[92vh] overflow-y-auto clean-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-line/70">
          <h2 id="add-card-title" className="font-display text-xl font-bold text-ink">
            Add Flashcard
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="p-1.5 rounded-md text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">Chapter</span>
              <select
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
                className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink focus:border-blue-600 focus:outline-none"
              >
                {ALL_CHAPTERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.subject.charAt(0).toUpperCase() + c.subject.slice(1)} · {c.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">Type</span>
              <select
                value={tag}
                onChange={(e) => setTag(e.target.value as NonNullable<Flashcard['tag']>)}
                className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink focus:border-blue-600 focus:outline-none"
              >
                <option value="Formula">Formula</option>
                <option value="Concept">Concept</option>
                <option value="Exception">Exception</option>
                <option value="Reaction">Reaction</option>
                <option value="Theorem">Theorem</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">
              Topic label (optional)
            </span>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Rolling Friction, CFT, King's Rule"
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">
              Front (Question or Prompt) *
            </span>
            <textarea
              required
              rows={2}
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="What question should trigger your recall?"
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none resize-y"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">
              Key formula (optional)
            </span>
            <input
              type="text"
              value={formula}
              onChange={(e) => setFormula(e.target.value)}
              placeholder="e.g. E = −(0.0591/n)·log(Q)"
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">
              Back (Answer &amp; Explanation) *
            </span>
            <textarea
              required
              rows={3}
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="Concise answer, conditions, or common trap to avoid..."
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none resize-y"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">
              Hint (optional)
            </span>
            <input
              type="text"
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="A gentle nudge before flipping"
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line/70">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft hover:text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-5 py-2 text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] transition-colors cursor-pointer"
            >
              Save Card
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
