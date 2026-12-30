import { useState } from 'react';
import { AlertTriangle, Check, Copy, Plus, Printer, Trash2 } from 'lucide-react';
import { SUBJECT_MAP } from '../data';
import { Chapter, CustomNote, WorkspaceTab } from '../types';
import { ChapterMindMap } from './ChapterMindMap';
import { MathFormula, MathText } from './MathText';

interface ShortNotesViewProps {
  chapter: Chapter;
  chapterNotes: CustomNote[];
  onSaveNote: (payload: {
    id?: string;
    chapterId: string;
    subject: Chapter['subject'];
    title: string;
    content: string;
  }) => void;
  onDeleteNote: (noteId: string) => void;
  onJumpToTab?: (tab: WorkspaceTab) => void;
}

type NotesFilter = 'all' | 'mindmap' | 'formulas' | 'concepts';

export function ShortNotesView({
  chapter,
  chapterNotes,
  onSaveNote,
  onDeleteNote,
  onJumpToTab,
}: ShortNotesViewProps) {
  const [sectionView, setSectionView] = useState<NotesFilter>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [showAddNote, setShowAddNote] = useState(false);

  const meta = SUBJECT_MAP[chapter.subject];

  const handleCopy = async (expr: string, key: string) => {
    try {
      await navigator.clipboard.writeText(expr);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard may be restricted in sandbox
    }
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    onSaveNote({
      chapterId: chapter.id,
      subject: chapter.subject,
      title: newTitle.trim() || `${chapter.title} takeaway`,
      content: newContent.trim(),
    });
    setNewTitle('');
    setNewContent('');
    setShowAddNote(false);
  };

  const showMindMap = sectionView === 'all' || sectionView === 'mindmap';
  const showFormulas = sectionView === 'all' || sectionView === 'formulas';
  const showConcepts = sectionView === 'all' || sectionView === 'concepts';

  return (
    <div className="print-container space-y-8">
      {/* Clean Overview + Section Focus Switcher */}
      <div className="rounded-2xl border border-line bg-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className={`text-xs font-semibold ${meta.accentText}`}>
              {meta.name} · One-Page Cheat Sheet
            </p>
            <h2 className="font-display text-2xl font-bold text-ink">
              {chapter.title} Revision Sheet
            </h2>
            <p className="text-sm leading-relaxed text-ink-soft">
              <MathText text={chapter.notes.overview} />
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-2 rounded-lg border border-line-strong bg-elevated px-3.5 py-2 text-xs font-medium text-ink-soft hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Sheet
          </button>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line/70">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-sunken w-fit max-w-full overflow-x-auto clean-scroll">
            {(
              [
                { id: 'all', label: 'Full Sheet' },
                { id: 'mindmap', label: 'Mind Map' },
                { id: 'formulas', label: `Formula Sheet (${chapter.notes.formulas.length})` },
                { id: 'concepts', label: 'Concepts & Traps' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSectionView(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sectionView === item.id
                    ? 'bg-card text-ink shadow-xs'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-ink-muted tabular-nums">
            {chapter.topics.length} connected topics · {chapter.notes.exceptions.length} traps
          </p>
        </div>
      </div>

      {/* Interactive Chapter Mind Map */}
      {showMindMap && (
        <div className="print-break-inside-avoid">
          <ChapterMindMap chapter={chapter} onJumpToTab={onJumpToTab} />
        </div>
      )}

      {/* Upgraded Visual Formula Sheet (2-Column Wall-Poster Cards) */}
      {showFormulas && (
        <section className="space-y-4 print-break-inside-avoid">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-bold text-ink">
                Formula Sheet
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted">
                Clean wall-poster layout — tap copy to grab any formula for your revision notes.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chapter.notes.formulas.map((f, idx) => {
              const key = `${chapter.id}-f-${idx}`;
              const isCopied = copiedKey === key;
              const num = String(idx + 1).padStart(2, '0');

              return (
                <article
                  key={key}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-line bg-card transition-colors hover:border-line-strong print-break-inside-avoid"
                >
                  {/* Thin subject hairline top accent */}
                  <div className={`h-[3px] w-full ${meta.accentBar} opacity-80`} aria-hidden="true" />

                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                          {num}
                        </span>
                        <h4 className="font-display text-sm font-bold text-ink truncate">
                          {f.label}
                        </h4>
                      </div>

                      <button
                        type="button"
                        aria-label={`Copy ${f.label} formula`}
                        onClick={() => handleCopy(f.expression, key)}
                        className="no-print inline-flex items-center gap-1 rounded-md border border-transparent px-2 py-1 text-[11px] font-medium text-ink-muted hover:text-ink hover:border-line hover:bg-elevated transition-colors cursor-pointer shrink-0"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>

                    {/* Prominent Formula Well */}
                    <div className="flex min-h-[72px] items-center justify-center rounded-xl border border-line bg-sunken/80 px-4 py-4 text-center overflow-x-auto clean-scroll text-ink">
                      <MathFormula expr={f.expression} compact />
                    </div>

                    {/* Variable / Condition Note */}
                    <p className="text-xs sm:text-[0.8125rem] leading-relaxed text-ink-soft break-words">
                      <MathText text={f.note} />
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Key Concepts, Comparison Table & Traps */}
      {showConcepts && (
        <div className="space-y-6">
          {chapter.notes.sections.length > 0 && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-5 print-break-inside-avoid">
              {chapter.notes.sections.map((section, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-line bg-card p-5 sm:p-6 space-y-3"
                >
                  <h3 className="font-display text-base font-bold text-ink">
                    {section.title}
                  </h3>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-ink-soft list-disc pl-5">
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="break-words">
                        <MathText text={b} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {chapter.notes.comparison && (
            <section className="space-y-3 print-break-inside-avoid">
              <h3 className="font-display text-lg font-bold text-ink">
                {chapter.notes.comparison.title}
              </h3>
              <div className="overflow-x-auto clean-scroll rounded-xl border border-line bg-card">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-line bg-sunken">
                      {chapter.notes.comparison.headers.map((h, i) => (
                        <th
                          key={i}
                          className="px-4 py-3 text-xs font-semibold text-ink-soft whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70 tabular-nums">
                    {chapter.notes.comparison.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                              cIdx === 0
                                ? 'font-semibold text-ink'
                                : 'text-ink-soft'
                            }`}
                          >
                            <MathText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {chapter.notes.exceptions.length > 0 && (
            <section className="rounded-xl border border-amber-300/60 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-5 sm:p-6 space-y-3 print-break-inside-avoid">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <h3 className="font-display text-base font-bold">
                  Watch Out: Common Exceptions &amp; Mistakes
                </h3>
              </div>
              <ul className="space-y-2 text-sm leading-relaxed text-amber-950/90 dark:text-amber-100/90 list-disc pl-5">
                {chapter.notes.exceptions.map((ex, idx) => (
                  <li key={idx} className="break-words">
                    <MathText text={ex} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Personal Margin Notes */}
      <section className="no-print space-y-4 pt-6 border-t border-line">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              My Margin Notes
            </h3>
            <p className="text-xs text-ink-muted">
              Save tricky mistakes or teacher shortcuts for this chapter on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddNote((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-card px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-ink hover:bg-elevated cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            {showAddNote ? 'Close' : 'Add Note'}
          </button>
        </div>

        {showAddNote && (
          <form
            onSubmit={handleCreateNote}
            className="rounded-xl border border-line bg-card p-4 space-y-3"
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Short title (optional)"
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none"
            />
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Write your shortcut, exception, or mock-test mistake..."
              rows={3}
              required
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none resize-y"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddNote(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-4 py-1.5 text-xs font-medium text-[#f8f6f2] hover:bg-blue-800 dark:hover:bg-[#4e7dd6] cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </form>
        )}

        {chapterNotes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chapterNotes.map((note) => (
              <div
                key={note.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-line bg-card p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-sm font-semibold text-ink">
                    {note.title}
                  </h4>
                  <button
                    type="button"
                    aria-label="Delete note"
                    onClick={() => onDeleteNote(note.id)}
                    className="text-ink-muted hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-sm whitespace-pre-wrap text-ink-soft leading-relaxed">
                  {note.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
