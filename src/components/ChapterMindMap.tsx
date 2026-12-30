import { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, Maximize2, Minimize2 } from 'lucide-react';
import { SUBJECT_MAP } from '../data';
import { Chapter, SubjectId, WorkspaceTab } from '../types';
import { MathFormula, MathText } from './MathText';

interface MindNode {
  id: string;
  group: 'formulas' | 'concepts' | 'traps' | 'practice';
  side: 'left' | 'right';
  title: string;
  subtitle?: string;
  detail: string;
  copyText?: string;
  jumpTab?: WorkspaceTab;
}

interface ChapterMindMapProps {
  chapter: Chapter;
  onJumpToTab?: (tab: WorkspaceTab) => void;
}

const ACCENT_HEX: Record<SubjectId, { stroke: string; strokeDark: string; softBg: string; label: string }> = {
  physics: {
    stroke: '#0369a1',
    strokeDark: '#7dd3fc',
    softBg: 'bg-sky-50/70 dark:bg-sky-950/30',
    label: 'text-sky-800 dark:text-sky-300',
  },
  chemistry: {
    stroke: '#047857',
    strokeDark: '#6ee7b7',
    softBg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
    label: 'text-emerald-800 dark:text-emerald-300',
  },
  mathematics: {
    stroke: '#b45309',
    strokeDark: '#fcd34d',
    softBg: 'bg-amber-50/70 dark:bg-amber-950/30',
    label: 'text-amber-800 dark:text-amber-300',
  },
};

const GROUP_META: Record<
  MindNode['group'],
  { heading: string; badgeClass: string; strokeClass: string; dotClass: string }
> = {
  concepts: {
    heading: 'Core Concepts',
    badgeClass: 'text-sky-800 dark:text-sky-300',
    strokeClass: 'text-sky-700/75 dark:text-sky-300/70',
    dotClass: 'bg-sky-700 dark:bg-sky-300',
  },
  formulas: {
    heading: 'Key Formulas',
    badgeClass: 'text-blue-800 dark:text-[#9cbdf7]',
    strokeClass: 'text-blue-700/75 dark:text-[#86aef5]/70',
    dotClass: 'bg-blue-700 dark:bg-[#86aef5]',
  },
  traps: {
    heading: 'Traps & Exceptions',
    badgeClass: 'text-amber-800 dark:text-amber-300',
    strokeClass: 'text-amber-700/75 dark:text-amber-300/70',
    dotClass: 'bg-amber-700 dark:bg-amber-300',
  },
  practice: {
    heading: 'Recall & PYQs',
    badgeClass: 'text-emerald-800 dark:text-emerald-300',
    strokeClass: 'text-emerald-700/75 dark:text-emerald-300/70',
    dotClass: 'bg-emerald-700 dark:bg-emerald-300',
  },
};

export function ChapterMindMap({ chapter, onJumpToTab }: ChapterMindMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const meta = SUBJECT_MAP[chapter.subject];
  const accent = ACCENT_HEX[chapter.subject];

  const { leftNodes, rightNodes, allNodes } = useMemo(() => {
    const left: MindNode[] = [];
    const right: MindNode[] = [];

    // Left wing: Core Concepts + Traps & Practice
    chapter.notes.sections.forEach((sec, idx) => {
      left.push({
        id: `concept-${idx}`,
        group: 'concepts',
        side: 'left',
        title: sec.title,
        subtitle: `${sec.bullets.length} key point${sec.bullets.length > 1 ? 's' : ''}`,
        detail: sec.bullets.join('\n'),
      });
    });

    // If fewer sections, add crisp topic cluster node
    if (chapter.topics.length > 0) {
      left.push({
        id: 'topics-cluster',
        group: 'concepts',
        side: 'left',
        title: 'Syllabus Sub-Topics',
        subtitle: `${chapter.topics.length} areas`,
        detail: chapter.topics.join(' · '),
      });
    }

    chapter.notes.exceptions.forEach((ex, idx) => {
      left.push({
        id: `trap-${idx}`,
        group: 'traps',
        side: 'left',
        title: `Trap #${idx + 1}`,
        subtitle: ex.length > 48 ? `${ex.slice(0, 48)}…` : ex,
        detail: ex,
      });
    });

    // Right wing: Formulas + Practice bridges
    chapter.notes.formulas.forEach((f, idx) => {
      right.push({
        id: `formula-${idx}`,
        group: 'formulas',
        side: 'right',
        title: f.label,
        subtitle: f.expression,
        detail: f.note,
        copyText: f.expression,
      });
    });

    right.push({
      id: 'practice-pyq',
      group: 'practice',
      side: 'right',
      title: 'PYQs & FAQs',
      subtitle: `${chapter.faqs.length} questions to test`,
      detail: `Jump directly into ${chapter.faqs.length} JEE Main & Advanced frequently asked questions and PYQs for ${chapter.title}.`,
      jumpTab: 'faqs',
    });

    const archiveCount = chapter.faqs.filter((q) => q.isPyq).length;
    right.push({
      id: 'practice-archive',
      group: 'practice',
      side: 'right',
      title: 'PYQ Archive',
      subtitle: `${archiveCount} Main & Adv split`,
      detail: `Open the 2-column JEE Main (10-year patterns) and JEE Advanced archive for ${chapter.title}.`,
      jumpTab: 'pyqs',
    });

    right.push({
      id: 'practice-cards',
      group: 'practice',
      side: 'right',
      title: 'Flashcards',
      subtitle: `${chapter.flashcards.length} flip cards`,
      detail: `Drill active-recall flashcards for ${chapter.title} to lock in every formula before the exam.`,
      jumpTab: 'flashcards',
    });

    return { leftNodes: left, rightNodes: right, allNodes: [...left, ...right] };
  }, [chapter]);

  const activeId = hoveredId ?? selectedId ?? allNodes[0]?.id ?? null;
  const activeNode = allNodes.find((n) => n.id === activeId) ?? null;

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard may be unavailable
    }
  };

  // Compute balanced SVG bezier positions for desktop view
  const svgHeight = Math.max(leftNodes.length, rightNodes.length, 4) * 76 + 64;
  const centerY = svgHeight / 2;
  const centerX = 500;
  const leftAnchorX = 285;
  const rightAnchorX = 715;

  const getY = (idx: number, count: number) => {
    if (count === 1) return centerY;
    const pad = 48;
    const usable = svgHeight - pad * 2;
    return pad + (usable * idx) / (count - 1);
  };

  return (
    <section
      className={`rounded-2xl border border-line bg-card overflow-hidden transition-all ${
        expanded ? 'fixed inset-3 sm:inset-6 z-50 flex flex-col shadow-2xl' : ''
      }`}
    >
      {/* Mind map header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 bg-elevated/60">
        <div>
          <h3 className="font-display text-lg font-bold text-ink">
            Chapter Mind Map
          </h3>
          <p className="text-xs text-ink-muted">
            Click or hover any branch to explore how concepts, formulas, traps, and PYQs connect.
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Quiet legend */}
          <div className="hidden lg:flex items-center gap-4 text-[11px] text-ink-muted">
            {(['concepts', 'formulas', 'traps', 'practice'] as const).map((g) => (
              <span key={g} className="inline-flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${GROUP_META[g].dotClass}`} />
                {GROUP_META[g].heading}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="no-print inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-card px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:text-ink cursor-pointer"
          >
            {expanded ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                Close
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                Expand
              </>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Connected Radial Mind Map */}
      <div className={`relative bg-sunken/40 ${expanded ? 'flex-1 overflow-auto clean-scroll' : ''}`}>
        {/* Subtle dot grid blueprint backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-25"
          style={{
            backgroundImage: 'radial-gradient(currentColor 0.8px, transparent 0.8px)',
            backgroundSize: '20px 20px',
            color: 'var(--border-strong)',
          }}
        />

        {/* Desktop interactive SVG + HTML overlay */}
        <div className="hidden md:block relative mx-auto max-w-[1100px] px-4 py-6">
          <div className="relative" style={{ height: `${svgHeight}px` }}>
            {/* Smooth Bezier Connector Layer */}
            <svg
              viewBox={`0 0 1000 ${svgHeight}`}
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {leftNodes.map((node, idx) => {
                const y = getY(idx, leftNodes.length);
                const isActive = activeId === node.id;
                const d = `M ${centerX - 102} ${centerY} C ${centerX - 155} ${centerY}, ${leftAnchorX + 55} ${y}, ${leftAnchorX} ${y}`;
                return (
                  <g key={node.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={isActive ? 2.5 : 1.35}
                      className={`transition-all duration-200 ${
                        isActive
                          ? GROUP_META[node.group].strokeClass
                          : 'text-line-strong/70'
                      }`}
                    />
                    <circle
                      cx={leftAnchorX}
                      cy={y}
                      r={isActive ? 4 : 2.8}
                      fill="currentColor"
                      className={
                        isActive
                          ? GROUP_META[node.group].strokeClass
                          : 'text-line-strong'
                      }
                    />
                  </g>
                );
              })}

              {rightNodes.map((node, idx) => {
                const y = getY(idx, rightNodes.length);
                const isActive = activeId === node.id;
                const d = `M ${centerX + 102} ${centerY} C ${centerX + 155} ${centerY}, ${rightAnchorX - 55} ${y}, ${rightAnchorX} ${y}`;
                return (
                  <g key={node.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={isActive ? 2.5 : 1.35}
                      className={`transition-all duration-200 ${
                        isActive
                          ? GROUP_META[node.group].strokeClass
                          : 'text-line-strong/70'
                      }`}
                    />
                    <circle
                      cx={rightAnchorX}
                      cy={y}
                      r={isActive ? 4 : 2.8}
                      fill="currentColor"
                      className={
                        isActive
                          ? GROUP_META[node.group].strokeClass
                          : 'text-line-strong'
                      }
                    />
                  </g>
                );
              })}
            </svg>

            {/* Left Wing Nodes */}
            {leftNodes.map((node, idx) => {
              const y = getY(idx, leftNodes.length);
              const isActive = activeId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedId(node.id)}
                  style={{ top: `${y}px`, left: '0%', width: '28%' }}
                  className={`absolute -translate-y-1/2 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'border-line-strong bg-elevated shadow-md z-10'
                      : 'border-line bg-card/95 hover:border-line-strong'
                  }`}
                >
                  <p className={`text-[10px] font-semibold tracking-wide ${GROUP_META[node.group].badgeClass}`}>
                    {GROUP_META[node.group].heading}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-ink truncate">
                    {node.title}
                  </p>
                  {node.subtitle && (
                    <p className="mt-0.5 text-[11px] text-ink-muted truncate">
                      <MathText text={node.subtitle} />
                    </p>
                  )}
                </button>
              );
            })}

            {/* Center Chapter Hub */}
            <div
              style={{ top: `${centerY}px`, left: '50%' }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-[205px] rounded-2xl border-2 border-line-strong bg-card px-5 py-4 text-center shadow-lg z-20 ${accent.softBg}`}
            >
              <p className={`text-[11px] font-semibold ${accent.label}`}>
                {meta.name} · Ch {chapter.number}
              </p>
              <h4 className="mt-1 font-display text-base font-bold leading-snug text-ink text-balance">
                {chapter.title}
              </h4>
              <p className="mt-1.5 font-mono text-[11px] text-ink-muted tabular-nums">
                {chapter.weightagePercent} weightage · {chapter.classLevel}
              </p>
            </div>

            {/* Right Wing Nodes */}
            {rightNodes.map((node, idx) => {
              const y = getY(idx, rightNodes.length);
              const isActive = activeId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => {
                    if (node.jumpTab && onJumpToTab) {
                      onJumpToTab(node.jumpTab);
                    } else {
                      setSelectedId(node.id);
                    }
                  }}
                  style={{ top: `${y}px`, right: '0%', width: '28%' }}
                  className={`absolute -translate-y-1/2 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'border-line-strong bg-elevated shadow-md z-10'
                      : 'border-line bg-card/95 hover:border-line-strong'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-[10px] font-semibold tracking-wide ${GROUP_META[node.group].badgeClass}`}>
                      {GROUP_META[node.group].heading}
                    </p>
                    {node.jumpTab && (
                      <ArrowRight className="h-3 w-3 text-ink-muted shrink-0" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-ink truncate">
                    {node.title}
                  </p>
                  {node.subtitle && (
                    <p className={`mt-0.5 text-[11px] truncate ${node.group === 'formulas' ? 'text-blue-800 dark:text-[#9cbdf7]' : 'text-ink-muted'}`}>
                      <MathText text={node.subtitle} />
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Connected Branch Tree */}
        <div className="md:hidden p-5 space-y-5">
          <div className={`rounded-xl border border-line-strong p-4 text-center ${accent.softBg}`}>
            <p className={`text-[11px] font-semibold ${accent.label}`}>
              {meta.name} · Ch {chapter.number}
            </p>
            <h4 className="font-display text-lg font-bold text-ink">{chapter.title}</h4>
            <p className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
              {chapter.weightagePercent} weightage
            </p>
          </div>

          <div className="space-y-4 pl-4 border-l border-line-strong">
            {(['concepts', 'formulas', 'traps', 'practice'] as const).map((groupKey) => {
              const items = allNodes.filter((n) => n.group === groupKey);
              if (items.length === 0) return null;
              return (
                <div key={groupKey} className="space-y-2">
                  <p className={`text-xs font-semibold ${GROUP_META[groupKey].badgeClass}`}>
                    {GROUP_META[groupKey].heading}
                  </p>
                  <div className="space-y-2">
                    {items.map((node) => (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => {
                          if (node.jumpTab && onJumpToTab) {
                            onJumpToTab(node.jumpTab);
                          } else {
                            setSelectedId(node.id);
                          }
                        }}
                        className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                          activeId === node.id
                            ? 'border-line-strong bg-elevated'
                            : 'border-line bg-card'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-ink">{node.title}</span>
                          {node.jumpTab && <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />}
                        </div>
                        {node.subtitle && (
                          <p
                            className={`mt-1 text-xs break-words ${
                              node.group === 'formulas'
                                ? 'text-blue-800 dark:text-[#9cbdf7]'
                                : 'text-ink-muted'
                            }`}
                          >
                            <MathText text={node.subtitle} />
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Node Detail Inspector */}
      {activeNode && (
        <div className="border-t border-line bg-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`font-semibold ${GROUP_META[activeNode.group].badgeClass}`}>
                {GROUP_META[activeNode.group].heading}
              </span>
              <span aria-hidden="true" className="text-ink-muted">·</span>
              <span className="font-semibold text-ink">{activeNode.title}</span>
            </div>

            {activeNode.copyText && (
              <div className="text-blue-800 dark:text-[#9cbdf7] overflow-x-auto clean-scroll py-0.5">
                <MathFormula expr={activeNode.copyText} compact />
              </div>
            )}

            <p className="text-xs sm:text-sm leading-relaxed text-ink-soft whitespace-pre-line break-words">
              <MathText text={activeNode.detail} />
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeNode.copyText && (
              <button
                type="button"
                onClick={() => handleCopy(activeNode.copyText!, activeNode.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-blue-500 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedId === activeNode.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy formula
                  </>
                )}
              </button>
            )}
            {activeNode.jumpTab && onJumpToTab && (
              <button
                type="button"
                onClick={() => onJumpToTab(activeNode.jumpTab!)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-3.5 py-1.5 text-xs font-medium text-[#f8f6f2] hover:bg-blue-800 dark:hover:bg-[#4e7dd6] cursor-pointer whitespace-nowrap shrink-0"
              >
                Open {activeNode.title}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
