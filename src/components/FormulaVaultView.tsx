import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
  Play,
  Search,
  ShieldAlert,
  Sigma,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_CHAPTERS, SUBJECT_MAP, SUBJECTS } from '../data';
import { ALL_VAULT_FORMULAS } from '../data/formulaVault';
import {
  Chapter,
  SubjectId,
  VaultFormula,
  WorkspaceTab,
} from '../types';
import { renderKatexSafe } from '../utils/mathFormat';
import { MathFormula, MathText } from './MathText';

interface FormulaVaultViewProps {
  bookmarkedFormulas: string[];
  onToggleBookmark: (formulaId: string) => void;
  onOpenChapter: (chapter: Chapter, tab: WorkspaceTab) => void;
}

type ClassFilter = 'all' | 'Class 11' | 'Class 12';

function FormulaSymbol({ symbol }: { symbol: string }) {
  const html = useMemo(() => renderKatexSafe(symbol, false), [symbol]);
  return (
    <span
      className="sutra-math-inline text-ink font-medium"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function FormulaVaultView({
  bookmarkedFormulas,
  onToggleBookmark,
  onOpenChapter,
}: FormulaVaultViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [classFilter, setClassFilter] = useState<ClassFilter>('all');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Quick Revision Mode (over bookmarked formulas)
  const [revisionActive, setRevisionActive] = useState(false);
  const [revisionIndex, setRevisionIndex] = useState(0);
  const [revisionRevealed, setRevisionRevealed] = useState(false);

  const chapterMap = useMemo(() => {
    const map = new Map<string, Chapter>();
    for (const ch of ALL_CHAPTERS) map.set(ch.id, ch);
    return map;
  }, []);

  const bookmarkSet = useMemo(() => new Set(bookmarkedFormulas), [bookmarkedFormulas]);

  const availableChapters = useMemo(() => {
    return ALL_CHAPTERS.filter((ch) => {
      if (subjectFilter !== 'all' && ch.subject !== subjectFilter) return false;
      if (classFilter === 'Class 11' && ch.classLevel === 'Class 12') return false;
      if (classFilter === 'Class 12' && ch.classLevel === 'Class 11') return false;
      return true;
    });
  }, [subjectFilter, classFilter]);

  const filteredFormulas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_VAULT_FORMULAS.filter((f) => {
      if (onlyBookmarked && !bookmarkSet.has(f.id)) return false;
      if (subjectFilter !== 'all' && f.subject !== subjectFilter) return false;
      if (classFilter === 'Class 11' && f.classLevel === 'Class 12') return false;
      if (classFilter === 'Class 12' && f.classLevel === 'Class 11') return false;
      if (chapterFilter !== 'all' && f.chapterId !== chapterFilter) return false;
      if (q) {
        const chTitle = chapterMap.get(f.chapterId)?.title ?? '';
        const haystack = [
          f.name,
          f.topic,
          f.concept,
          f.commonMistake,
          f.examApplication,
          f.expression,
          chTitle,
          ...f.conditions,
          ...f.variables.map((v) => `${v.symbol} ${v.meaning} ${v.unit ?? ''}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [onlyBookmarked, bookmarkSet, subjectFilter, classFilter, chapterFilter, searchQuery, chapterMap]);

  const bookmarkedList = useMemo(
    () => ALL_VAULT_FORMULAS.filter((f) => bookmarkSet.has(f.id)),
    [bookmarkSet]
  );

  // Clamp revision index when bookmarks change
  useEffect(() => {
    if (revisionActive && bookmarkedList.length === 0) {
      setRevisionActive(false);
      setRevisionIndex(0);
    } else if (revisionIndex >= bookmarkedList.length && bookmarkedList.length > 0) {
      setRevisionIndex(bookmarkedList.length - 1);
    }
  }, [revisionActive, bookmarkedList.length, revisionIndex]);

  // Keyboard navigation in Quick Revision Mode
  useEffect(() => {
    if (!revisionActive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        setRevisionActive(false);
      } else if (e.key === 'ArrowRight') {
        setRevisionRevealed(false);
        setRevisionIndex((prev) => (prev + 1) % Math.max(1, bookmarkedList.length));
      } else if (e.key === 'ArrowLeft') {
        setRevisionRevealed(false);
        setRevisionIndex((prev) => (prev - 1 + bookmarkedList.length) % Math.max(1, bookmarkedList.length));
      } else if (e.key === ' ') {
        e.preventDefault();
        setRevisionRevealed((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [revisionActive, bookmarkedList.length]);

  const handleCopy = async (formula: VaultFormula) => {
    try {
      const plain = `${formula.name}\n${formula.expression.replace(/\s+\|\s+/g, '  |  ')}`;
      await navigator.clipboard.writeText(plain);
      setCopiedId(formula.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === formula.id ? null : prev)), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const toggleDetails = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetFilters = () => {
    setSubjectFilter('all');
    setClassFilter('all');
    setChapterFilter('all');
    setSearchQuery('');
    setOnlyBookmarked(false);
  };

  const hasActiveFilters =
    subjectFilter !== 'all' ||
    classFilter !== 'all' ||
    chapterFilter !== 'all' ||
    searchQuery.trim().length > 0 ||
    onlyBookmarked;

  const subjectCounts = useMemo(() => {
    const counts: Record<SubjectId, number> = { physics: 0, chemistry: 0, mathematics: 0 };
    for (const f of ALL_VAULT_FORMULAS) counts[f.subject] += 1;
    return counts;
  }, []);

  // === QUICK REVISION MODE ===
  if (revisionActive && bookmarkedList.length > 0) {
    const current = bookmarkedList[revisionIndex] ?? bookmarkedList[0];
    const ch = chapterMap.get(current.chapterId);
    const meta = SUBJECT_MAP[current.subject];

    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setRevisionActive(false)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Formula Vault
          </button>
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            {revisionIndex + 1} / {bookmarkedList.length} bookmarked
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunken">
          <div
            className="h-full rounded-full bg-blue-700 dark:bg-[#5c8ce6] transition-all duration-300"
            style={{ width: `${((revisionIndex + 1) / bookmarkedList.length) * 100}%` }}
          />
        </div>

        <article className="rounded-xl border border-line bg-card p-5 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
                <span aria-hidden="true">·</span>
                <span>{current.classLevel}</span>
                {ch && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{ch.title}</span>
                  </>
                )}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
                {current.name}
              </h2>
              <p className="text-xs text-ink-muted">{current.topic}</p>
            </div>

            <button
              type="button"
              onClick={() => onToggleBookmark(current.id)}
              aria-label="Remove formula bookmark"
              title="Remove bookmark"
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/60 dark:border-blue-700/70 bg-blue-50/70 dark:bg-blue-950/35 px-3 py-1.5 text-xs font-medium text-blue-800 dark:text-blue-300 hover:opacity-85 transition-opacity cursor-pointer shrink-0"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              Saved
            </button>
          </div>

          {/* Recall prompt before revealing */}
          {!revisionRevealed ? (
            <div className="rounded-xl border border-dashed border-line-strong bg-sunken/50 px-5 py-10 text-center space-y-4">
              <p className="text-sm text-ink-soft max-w-md mx-auto">
                Recall the exact expression, variable units, and validity conditions from memory before revealing.
              </p>
              <button
                type="button"
                onClick={() => setRevisionRevealed(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] transition-colors cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                Reveal formula &amp; details
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-xl border border-line bg-sunken/60 px-4 py-5 sm:px-6 overflow-x-auto clean-scroll">
                <MathFormula expr={current.expression} />
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Variables &amp; SI Units
                </h3>
                <div className="divide-y divide-line/60 rounded-lg border border-line bg-canvas/40">
                  {current.variables.map((v, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-baseline justify-between gap-2 px-3.5 py-2 text-xs sm:text-sm"
                    >
                      <div className="flex items-baseline gap-2.5 min-w-0">
                        <span className="inline-block min-w-[2.2rem] shrink-0">
                          <FormulaSymbol symbol={v.symbol} />
                        </span>
                        <span className="text-ink-soft">
                          <MathText text={v.meaning} />
                        </span>
                      </div>
                      {v.unit && (
                        <span className="font-mono text-[11px] text-ink-muted shrink-0">
                          {v.unit}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="rounded-lg border border-line bg-sunken/40 p-3.5 space-y-1.5">
                  <p className="inline-flex items-center gap-1.5 font-semibold text-ink">
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300" />
                    Conditions &amp; limitations
                  </p>
                  <ul className="space-y-1 text-ink-soft leading-relaxed list-disc pl-4">
                    {current.conditions.map((cond, i) => (
                      <li key={i}>
                        <MathText text={cond} />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-line bg-sunken/40 p-3.5 space-y-1.5">
                  <p className="inline-flex items-center gap-1.5 font-semibold text-ink">
                    <AlertTriangle className="h-3.5 w-3.5 text-rose-700 dark:text-rose-300" />
                    Common mistake
                  </p>
                  <p className="text-ink-soft leading-relaxed">
                    <MathText text={current.commonMistake} />
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs sm:text-sm border-t border-line/70 pt-4">
                <p className="text-ink-soft leading-relaxed">
                  <span className="font-semibold text-ink">Concept: </span>
                  <MathText text={current.concept} />
                </p>
                <p className="text-ink-soft leading-relaxed">
                  <span className="font-semibold text-ink">Exam application: </span>
                  <MathText text={current.examApplication} />
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRevisionRevealed(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                <EyeOff className="h-3.5 w-3.5" />
                Hide again to test recall
              </button>
            </div>
          )}
        </article>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setRevisionRevealed(false);
              setRevisionIndex((prev) => (prev - 1 + bookmarkedList.length) % bookmarkedList.length);
            }}
            disabled={bookmarkedList.length <= 1}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-card px-4 py-2 text-sm font-medium text-ink hover:bg-elevated disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <span className="hidden sm:inline text-xs text-ink-muted">
            Space to reveal · Arrows to navigate
          </span>

          <button
            type="button"
            onClick={() => {
              setRevisionRevealed(false);
              setRevisionIndex((prev) => (prev + 1) % bookmarkedList.length);
            }}
            disabled={bookmarkedList.length <= 1}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // === MAIN FORMULA VAULT ===
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-700 dark:text-[#86aef5]">
            <Sigma className="h-4 w-4" />
            Verified JEE Main &amp; Advanced Reference
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Formula Vault
          </h1>
          <p className="text-sm sm:text-base text-ink-soft max-w-2xl">
            Every key formula across Physics, Chemistry, and Mathematics with SI units, exact validity conditions, and common exam traps.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setRevisionIndex(0);
            setRevisionRevealed(false);
            setRevisionActive(true);
          }}
          disabled={bookmarkedList.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 dark:hover:bg-[#4e7dd6] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="h-4 w-4" />
          Quick Revise Saved ({bookmarkedList.length})
        </button>
      </div>

      {/* Summary metrics strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-line bg-card px-4 py-3.5">
          <p className="text-xs text-ink-muted">Total formulas</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
            {ALL_VAULT_FORMULAS.length}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-card px-4 py-3.5">
          <p className="text-xs text-ink-muted">Physics · Chem · Math</p>
          <p className="mt-1 font-display text-lg font-bold text-ink tabular-nums">
            {subjectCounts.physics} · {subjectCounts.chemistry} · {subjectCounts.mathematics}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-card px-4 py-3.5">
          <p className="text-xs text-ink-muted">Chapters covered</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
            {ALL_CHAPTERS.length}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOnlyBookmarked((v) => !v)}
          className={`rounded-xl border px-4 py-3.5 text-left transition-colors cursor-pointer ${
            onlyBookmarked
              ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-950/30'
              : 'border-line bg-card hover:border-line-strong'
          }`}
        >
          <p className="text-xs text-ink-muted">Bookmarked formulas</p>
          <p className="mt-1 font-display text-2xl font-bold text-blue-700 dark:text-[#86aef5] tabular-nums">
            {bookmarkedList.length}
          </p>
        </button>
      </div>

      {/* Filters toolbar */}
      <div className="rounded-xl border border-line bg-card p-4 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search formula, variable, concept, or chapter..."
              className="w-full rounded-lg border border-line-strong bg-canvas pl-9 pr-9 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Class selector */}
          <select
            aria-label="Filter by class"
            value={classFilter}
            onChange={(e) => {
              setClassFilter(e.target.value as ClassFilter);
              setChapterFilter('all');
            }}
            className="rounded-lg border border-line-strong bg-canvas px-3 py-2 text-sm text-ink focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Classes</option>
            <option value="Class 11">Class 11</option>
            <option value="Class 12">Class 12</option>
          </select>

          {/* Chapter selector */}
          <select
            aria-label="Filter by chapter"
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value)}
            className="rounded-lg border border-line-strong bg-canvas px-3 py-2 text-sm text-ink focus:border-blue-500 focus:outline-none lg:max-w-[260px]"
          >
            <option value="all">All Chapters ({availableChapters.length})</option>
            {availableChapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {SUBJECT_MAP[ch.subject].shortName} · {ch.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-line/60">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', ...SUBJECTS.map((s) => s.id)] as const).map((sub) => {
              const active = subjectFilter === sub;
              const label = sub === 'all' ? 'All Subjects' : SUBJECT_MAP[sub].name;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    setSubjectFilter(sub);
                    setChapterFilter('all');
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'border-blue-600 bg-blue-50/80 dark:bg-[#1e2c42] text-blue-800 dark:text-[#86aef5]'
                      : 'border-line bg-sunken/50 text-ink-soft hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setOnlyBookmarked((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                onlyBookmarked
                  ? 'border-blue-600 bg-blue-50/80 dark:bg-[#1e2c42] text-blue-800 dark:text-[#86aef5]'
                  : 'border-line bg-sunken/50 text-ink-soft hover:text-ink'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              Bookmarked only
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-ink-muted">
            <span className="tabular-nums">
              Showing {filteredFormulas.length} of {ALL_VAULT_FORMULAS.length}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-ink-soft hover:text-ink underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Formula cards */}
      {filteredFormulas.length === 0 ? (
        <div className="rounded-xl border border-line bg-card p-10 text-center space-y-3">
          <Sigma className="mx-auto h-7 w-7 text-ink-muted" />
          <h2 className="font-display text-lg font-bold text-ink">
            {onlyBookmarked && bookmarkedList.length === 0
              ? 'No bookmarked formulas yet'
              : 'No matching formulas found'}
          </h2>
          <p className="text-sm text-ink-soft max-w-md mx-auto">
            {onlyBookmarked && bookmarkedList.length === 0
              ? 'Bookmark key formulas while studying to build your personal quick-revision deck.'
              : 'Try broadening your search text or clearing a subject, class, or chapter filter.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-line-strong bg-elevated px-4 py-2 text-xs font-medium text-ink hover:border-blue-500 transition-colors cursor-pointer"
            >
              Show all formulas
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {filteredFormulas.map((formula) => {
            const chapter = chapterMap.get(formula.chapterId);
            const meta = SUBJECT_MAP[formula.subject];
            const isBookmarked = bookmarkSet.has(formula.id);
            const isCopied = copiedId === formula.id;
            const detailsOpen = expandedIds[formula.id] ?? true;

            return (
              <article
                key={formula.id}
                className="rounded-xl border border-line bg-card p-5 sm:p-6 space-y-4 transition-colors hover:border-line-strong"
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                      <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formula.classLevel}</span>
                      {chapter && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{chapter.title}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{formula.topic}</span>
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
                      {formula.name}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(formula)}
                      aria-label={`Copy ${formula.name} formula`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-sunken/70 px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(formula.id)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark formula'}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        isBookmarked
                          ? 'border-blue-500/70 bg-blue-50/75 dark:bg-blue-950/35 text-blue-800 dark:text-blue-300'
                          : 'border-line bg-sunken/70 text-ink-soft hover:text-ink hover:border-line-strong'
                      }`}
                    >
                      {isBookmarked ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" />
                          Save
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* KaTeX expression display */}
                <div className="rounded-xl border border-line bg-sunken/60 px-4 py-4 sm:px-6 sm:py-5 overflow-x-auto clean-scroll">
                  <MathFormula expr={formula.expression} />
                </div>

                {/* Short concept explanation */}
                <p className="text-sm leading-relaxed text-ink-soft">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink mr-1.5">
                    <Lightbulb className="h-3.5 w-3.5 text-blue-700 dark:text-[#86aef5]" />
                    Concept:
                  </span>
                  <MathText text={formula.concept} />
                </p>

                {/* Collapsible deep reference section */}
                <div className="pt-1 border-t border-line/60">
                  <button
                    type="button"
                    onClick={() => toggleDetails(formula.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
                  >
                    {detailsOpen ? 'Hide variables, conditions & exam notes' : 'Show variables, conditions & exam notes'}
                  </button>

                  {detailsOpen && (
                    <div className="mt-4 space-y-4">
                      {/* Variables & SI Units */}
                      <div className="space-y-2">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                          Variables &amp; SI Units
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {formula.variables.map((v, idx) => (
                            <div
                              key={idx}
                              className="flex items-baseline justify-between gap-3 rounded-lg border border-line/80 bg-canvas/50 px-3 py-2 text-xs sm:text-sm"
                            >
                              <div className="flex items-baseline gap-2.5 min-w-0">
                                <span className="inline-block min-w-[2.2rem] shrink-0">
                                  <FormulaSymbol symbol={v.symbol} />
                                </span>
                                <span className="text-ink-soft">
                                  <MathText text={v.meaning} />
                                </span>
                              </div>
                              {v.unit && (
                                <span className="font-mono text-[11px] text-ink-muted shrink-0">
                                  {v.unit}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Conditions + Common Mistake + Exam Application */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 text-xs sm:text-sm">
                        <div className="rounded-lg border border-line bg-sunken/35 p-3.5 space-y-1.5">
                          <h4 className="inline-flex items-center gap-1.5 font-semibold text-ink">
                            <ShieldAlert className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300 shrink-0" />
                            Conditions &amp; limitations
                          </h4>
                          <ul className="space-y-1 text-ink-soft leading-relaxed list-disc pl-4">
                            {formula.conditions.map((c, i) => (
                              <li key={i}>
                                <MathText text={c} />
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-lg border border-line bg-sunken/35 p-3.5 space-y-1.5">
                          <h4 className="inline-flex items-center gap-1.5 font-semibold text-ink">
                            <AlertTriangle className="h-3.5 w-3.5 text-rose-700 dark:text-rose-300 shrink-0" />
                            Common mistake
                          </h4>
                          <p className="text-ink-soft leading-relaxed">
                            <MathText text={formula.commonMistake} />
                          </p>
                        </div>

                        <div className="rounded-lg border border-line bg-sunken/35 p-3.5 space-y-1.5">
                          <h4 className="inline-flex items-center gap-1.5 font-semibold text-ink">
                            <Sparkles className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300 shrink-0" />
                            Exam application
                          </h4>
                          <p className="text-ink-soft leading-relaxed">
                            <MathText text={formula.examApplication} />
                          </p>
                        </div>
                      </div>

                      {chapter && (
                        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => onOpenChapter(chapter, 'notes')}
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-[#86aef5] hover:underline cursor-pointer"
                          >
                            Open {chapter.title} short notes
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
