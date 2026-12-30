import { useMemo } from 'react';
import {
  formulaToTex,
  parseMathText,
  renderKatexSafe,
  splitFormulaLines,
} from '../utils/mathFormat';

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders natural prose seamlessly mixed with KaTeX-typeset mathematical
 * expressions (subscripts, superscripts, roots, Greek symbols, chemical
 * notation, vectors, matrices, and explicit $...$ / $$...$$ LaTeX).
 */
export function MathText({ text, className }: MathTextProps) {
  const segments = useMemo(() => parseMathText(text), [text]);

  if (!text) return null;

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.kind === 'text') {
          return <span key={idx}>{seg.value}</span>;
        }
        if (seg.kind === 'display-math') {
          const html = renderKatexSafe(seg.value, true);
          return (
            <span
              key={idx}
              className="my-2 block overflow-x-auto clean-scroll text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        const html = renderKatexSafe(seg.value, false);
        return (
          <span
            key={idx}
            className="sutra-math-inline"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
}

interface MathFormulaProps {
  expr: string;
  className?: string;
  compact?: boolean;
}

/**
 * Renders a standalone equation or pipe-separated group of formulas using
 * centered KaTeX display math with clean wrapping on mobile screens.
 */
export function MathFormula({ expr, className = '', compact = false }: MathFormulaProps) {
  const lines = useMemo(() => {
    const parts = splitFormulaLines(expr);
    return parts.map((part) => renderKatexSafe(formulaToTex(part), false));
  }, [expr]);

  if (lines.length === 0) return null;

  return (
    <div
      className={`sutra-formula-block flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-center leading-relaxed ${
        compact ? 'text-[0.95rem] sm:text-base' : 'text-[1.02rem] sm:text-[1.12rem]'
      } ${className}`}
    >
      {lines.map((html, idx) => (
        <span
          key={idx}
          className="inline-flex items-center max-w-full overflow-x-auto clean-scroll py-0.5"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ))}
    </div>
  );
}
