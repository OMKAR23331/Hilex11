import katex from 'katex';

// Unicode subscript/superscript maps for clean normalization into LaTeX
const SUB_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  '₊': '+',
  '₋': '-',
  'ₐ': 'a',
  'ₑ': 'e',
  'ₒ': 'o',
  'ₓ': 'x',
  'ₙ': 'n',
  'ₘ': 'm',
  'ₖ': 'k',
  'ₚ': 'p',
  'ₛ': 's',
  'ₜ': 't',
  'ᵢ': 'i',
  'ⱼ': 'j',
  'ᵣ': 'r',
  'ᵤ': 'u',
  'ᵥ': 'v',
};

const SUP_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁺': '+',
  '⁻': '-',
  'ⁿ': 'n',
  'ⁱ': 'i',
};

const GREEK_CHARS = 'αβγδΔεϵθλΛμνπρσΣτφϕωΩκηζξψχ';
const SUP_CHARS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿⁱᵐ';
const SUB_CHARS = '₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₒₓₙₘₖₚₛₜᵢⱼᵣᵤᵥ';

const GREEK_TO_TEX: Record<string, string> = {
  α: '\\alpha ',
  β: '\\beta ',
  γ: '\\gamma ',
  δ: '\\delta ',
  Δ: '\\Delta ',
  ε: '\\varepsilon ',
  ϵ: '\\epsilon ',
  θ: '\\theta ',
  λ: '\\lambda ',
  Λ: '\\Lambda ',
  μ: '\\mu ',
  ν: '\\nu ',
  π: '\\pi ',
  ρ: '\\rho ',
  σ: '\\sigma ',
  Σ: '\\Sigma ',
  τ: '\\tau ',
  φ: '\\varphi ',
  ϕ: '\\phi ',
  ω: '\\omega ',
  Ω: '\\Omega ',
  κ: '\\kappa ',
  η: '\\eta ',
  ζ: '\\zeta ',
  ξ: '\\xi ',
  ψ: '\\psi ',
  χ: '\\chi ',
};

const OP_TO_TEX: Record<string, string> = {
  '−': '-',
  '×': '\\times ',
  '·': '\\cdot ',
  '÷': '\\div ',
  '±': '\\pm ',
  '∓': '\\mp ',
  '≤': '\\leq ',
  '≥': '\\geq ',
  '≠': '\\neq ',
  '≈': '\\approx ',
  '∝': '\\propto ',
  '∞': '\\infty ',
  '⇒': '\\Rightarrow ',
  '⇔': '\\Leftrightarrow ',
  '→': '\\rightarrow ',
  '←': '\\leftarrow ',
  '⇌': '\\rightleftharpoons ',
  '∫': '\\int ',
  '∮': '\\oint ',
  '∑': '\\sum ',
  '∏': '\\prod ',
  '∂': '\\partial ',
  '∇': '\\nabla ',
  '°': '^{\\circ}',
  '∈': '\\in ',
  '∉': '\\notin ',
  '⊂': '\\subset ',
  '⊆': '\\subseteq ',
  '∪': '\\cup ',
  '∩': '\\cap ',
  '∀': '\\forall ',
  '∃': '\\exists ',
  '…': '\\ldots ',
  '⌊': '\\lfloor ',
  '⌋': '\\rfloor ',
  '⌈': '\\lceil ',
  '⌉': '\\rceil ',
  '½': '\\frac{1}{2}',
  '⅓': '\\frac{1}{3}',
  '⅔': '\\frac{2}{3}',
  '¼': '\\frac{1}{4}',
  '¾': '\\frac{3}{4}',
  'Å': '\\text{Å}',
  '′': "'",
  '″': "''",
};

const WORD_SUBSCRIPTS = new Set([
  'min', 'max', 'avg', 'rms', 'mp', 'rel', 'ext', 'rev', 'irr', 'eq', 'eff',
  'net', 'tot', 'total', 'abs', 'ref', 'bat', 'bulb', 'rated', 'th', 'lens',
  'mirror', 'med', 'axial', 'thrust', 'river', 'boat', 'reactants', 'products',
  'system', 'sys', 'surr', 'cell', 'sp', 'sol', 'sat', 'obs', 'calc', 'theo',
  'vap', 'crit', 'boil', 'melt', 'int', 'ext', 'in', 'out', 'app', 'true',
  'com', 'cm', 'kin', 'pot', 'mech', 'rot', 'trans', 'rad', 'ang', 'tang',
  'cent', 'grav', 'fric', 'air', 'water', 'glass', 'ice', 'gas', 'liq', 'mix',
  'initial', 'final', 'init', 'fin', 'half', 'life', 'peak', 'zero', 'center',
  'tan', 'sin', 'cos', 'lim', 'inc', 'dec', 'left', 'right', 'top', 'bot',
  'bottom', 'up', 'down', 'hor', 'ver', 'par', 'perp', 'iso', 'adi', 'exp',
  'isothermal', 'adiabatic', 'comp', 'form', 'comb', 'neut', 'hyd', 'soln',
  'ion', 'mol', 'atm', 'std', 'red', 'ox', 'anode', 'cathode', 'cath', 'an',
  'slit', 'screen', 'obj', 'img', 'opt', 'brew', 'pol', 'unpol', 'bind', 'sep',
  'esc', 'orb', 'geo', 'mag', 'elec', 'ind', 'cap', 'res', 'coil', 'wire',
  'rod', 'disc', 'ring', 'sph', 'cyl', 'pipe', 'open', 'closed', 'src',
  'surface', 'electron', 'proton', 'alpha', 'beat', 'critical', 'threshold',
  'cutoff', 'stopping', 'drift', 'mean', 'true', 'apparent', 'ideal', 'real',
  'normal', 'static', 'kinetic', 'max', 'min', 'rms', 'peak', 'total', 'even',
  'odd', 'start', 'end', 'gas', 'solid', 'liquid', 'vacuum', 'medium', 'unit',
]);

function normalizeUnicodeToTex(raw: string): string {
  let s = raw;

  // Replace sqrt(...) BEFORE symbol replacement using balanced-paren walker
  s = replaceSqrtCalls(s);
  s = replaceUnicodeRadicals(s);

  // Convert leading superscript binomials like ⁿC_r or ⁹C_r or ᵐC_{k−r}
  s = s.replace(
    new RegExp(`([${SUP_CHARS}]+)([A-Za-z])_(\\{[^}]+\\}|[A-Za-z0-9${SUB_CHARS}${GREEK_CHARS}]+)`, 'g'),
    (_, preSup: string, sym: string, sub: string) => {
      const mappedPre = Array.from(preSup).map((ch) => (ch === 'ᵐ' ? 'm' : SUP_MAP[ch] ?? ch)).join('');
      const cleanSub = sub.startsWith('{') ? sub : `{${sub}}`;
      return `{}^{${mappedPre}}${sym}_${cleanSub}`;
    }
  );

  // Convert unicode superscript runs e.g. ²⁻ or ² or ³⁺ or ⁿ
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿⁱᵐ]+/g, (run) => {
    const mapped = Array.from(run)
      .map((ch) => (ch === 'ᵐ' ? 'm' : SUP_MAP[ch] ?? ch))
      .join('');
    return `^{${mapped}}`;
  });

  // Convert unicode subscript runs e.g. ₂ or ₁₂ or ᵢ
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₒₓₙₘₖₚₛₜᵢⱼᵣᵤᵥ]+/g, (run) => {
    const mapped = Array.from(run)
      .map((ch) => SUB_MAP[ch] ?? ch)
      .join('');
    return `_{${mapped}}`;
  });

  // Convert combining overbar (e.g. ω̄, z̄) BEFORE Greek replacement
  s = s.replace(new RegExp(`([A-Za-z${GREEK_CHARS}])\u0304`, 'g'), (_, ch: string) => {
    const texCh = GREEK_TO_TEX[ch]?.trim() ?? ch;
    return `\\bar{${texCh}}`;
  });

  // Replace Greek letters & math operators
  s = s.replace(/[αβγδΔεϵθλΛμνπρσΣτφϕωΩκηζξψχ]/g, (ch) => GREEK_TO_TEX[ch] ?? ch);
  s = s.replace(/[−×·÷±∓≤≥≠≈∝∞⇒⇔→←⇌∫∮∑∏∂∇°∈∉⊂⊆∪∩∀∃…⌊⌋⌈⌉½⅓⅔¼¾Å′″]/g, (ch) => OP_TO_TEX[ch] ?? ch);

  // Convert nested-paren caret exponents via balanced-paren walker: |A|^((n−1)^2), e^(lim g(x)·[f(x) − 1])
  s = replaceCaretExponents(s);

  // Convert Delta followed by variable name: Delta x -> \Delta x
  s = s.replace(/\bDelta\s+([A-Za-z])/g, '\\Delta $1');

  // Fix fused variable subscripts like P_fV_f -> P_f V_f (before subscript wrapping)
  s = s.replace(/([A-Z])_([a-z0-9])([A-Z])_([a-z0-9])/g, '$1_{$2}$3_{$4}');

  // Convert bare subscript identifiers including upright word subscripts & Greek/∞ subscripts:
  // v_b -> v_{b}, I_max -> I_{\text{max}}, E°_cell -> E^{\circ}_{\text{cell}},
  // λ_α -> \lambda_{\alpha}, S_∞ -> S_{\infty}, T_H₂ -> T_{\text{H}_2}
  s = s.replace(
    /([A-Za-z0-9\)\|]|\\[A-Za-z]+\s*)(\^\{[^}]+\})?_([A-Za-z0-9]+|\{[^}]+\}|\\[A-Za-z]+)(_\{[^}]+\})?/g,
    (_, base: string, sup: string | undefined, sub: string, nestedSub: string | undefined) => {
      const cleanBase = base.trimEnd();
      const supPart = sup ?? '';
      if (nestedSub) {
        const innerLabel = sub.startsWith('{') || sub.startsWith('\\') ? sub.replace(/^\{|\}$/g, '') : `\\text{${sub}}`;
        return `${cleanBase}${supPart}_{${innerLabel}${nestedSub}}`;
      }
      if (sub.startsWith('{') || sub.startsWith('\\')) {
        return `${cleanBase}${supPart}_${sub.startsWith('{') ? sub : `{${sub}}`}`;
      }
      if (sub.length > 1 && WORD_SUBSCRIPTS.has(sub.toLowerCase())) {
        return `${cleanBase}${supPart}_{\\text{${sub}}}`;
      }
      return `${cleanBase}${supPart}_{${sub}}`;
    }
  );

  // Guard any remaining bare underscore before a single Greek/word token inside math
  s = s.replace(/_(\\[A-Za-z]+)/g, '_{$1}');

  // Collapse any accidental double subscripts like _{H}_{2} -> _{H_2}
  s = s.replace(/(\_\{[^{}]+\})\_\{([^{}]+)\}/g, (_, first: string, second: string) => {
    const inner = first.slice(2, -1);
    return `_{\\text{${inner}}_{${second}}}`;
  });

  // Convert common plain function names to upright TeX operators inside math
  s = s.replace(
    /(?<![\\a-zA-Z])(sin|cos|tan|cot|sec|csc|log|ln|lim|exp|max|min|det|arg)(?=\s*[\(\[^{_]|\s+[a-zA-Z0-9\\])/g,
    '\\$1'
  );
  // Use \operatorname for adj and Tr (not built-in KaTeX macros)
  s = s.replace(/(?<![\\a-zA-Z])(adj|Tr)(?=\s*\()/g, '\\operatorname{$1}');

  // Clean trailing spaces inside braces like { \alpha }
  s = s.replace(/\{\s+/g, '{').replace(/\s+\}/g, '}');

  return s;
}

function replaceCaretExponents(input: string): string {
  let out = '';
  let i = 0;
  while (i < input.length) {
    if (input[i] === '^') {
      if (input[i + 1] === '(') {
        const end = findMatchingParen(input, i + 1);
        if (end !== -1) {
          const inner = replaceCaretExponents(input.slice(i + 2, end));
          out += `^{${inner}}`;
          i = end + 1;
          continue;
        }
      } else if (input[i + 1] === '{') {
        out += '^';
        i += 1;
        continue;
      } else {
        const rest = input.slice(i + 1);
        const m = rest.match(/^(\\[A-Za-z]+\s*|-?[A-Za-z0-9]+(?:\([A-Za-z0-9]+\))?|[^{}\s])/);
        if (m) {
          out += `^{${m[1].trim()}}`;
          i += 1 + m[1].length;
          continue;
        }
      }
    }
    out += input[i];
    i += 1;
  }
  return out;
}

function replaceSqrtCalls(input: string): string {
  let out = '';
  let i = 0;
  while (i < input.length) {
    if (input.slice(i, i + 5) === 'sqrt(' && (i === 0 || !/[A-Za-z]/.test(input[i - 1]))) {
      const end = findMatchingParen(input, i + 4);
      if (end !== -1) {
        const inner = replaceSqrtCalls(input.slice(i + 5, end));
        out += `\\sqrt{${inner}}`;
        i = end + 1;
        continue;
      }
    }
    out += input[i];
    i += 1;
  }
  return out;
}

function replaceUnicodeRadicals(input: string): string {
  let out = '';
  let i = 0;
  while (i < input.length) {
    if (input[i] === '√') {
      const next = input[i + 1];
      if (next === '(') {
        const end = findMatchingParen(input, i + 1);
        if (end !== -1) {
          const inner = replaceUnicodeRadicals(input.slice(i + 2, end));
          out += `\\sqrt{${inner}}`;
          i = end + 1;
          continue;
        }
      } else if (next === '[') {
        const end = findMatchingBracket(input, i + 1);
        if (end !== -1) {
          const inner = replaceUnicodeRadicals(input.slice(i + 2, end));
          out += `\\sqrt{${inner}}`;
          i = end + 1;
          continue;
        }
      } else {
        // Capture simple radicand like √2, √3, √I₁, √n, √g, √(ab)
        const m = input
          .slice(i + 1)
          .match(new RegExp(`^([A-Za-z0-9${GREEK_CHARS}]+(?:[${SUB_CHARS}]+|_[A-Za-z0-9${GREEK_CHARS}]+)?)`));
        if (m) {
          out += `\\sqrt{${m[1]}}`;
          i += 1 + m[1].length;
          continue;
        }
      }
    }
    out += input[i];
    i += 1;
  }
  return out;
}

function findMatchingParen(s: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < s.length; i++) {
    if (s[i] === '(') depth += 1;
    else if (s[i] === ')') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function findMatchingBracket(s: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < s.length; i++) {
    if (s[i] === '[') depth += 1;
    else if (s[i] === ']') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Safely renders a LaTeX expression using KaTeX (bundled offline).
 */
export function renderKatexSafe(tex: string, displayMode: boolean = false): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return tex;
  }
}

export interface MathSegment {
  kind: 'text' | 'inline-math' | 'display-math';
  value: string;
}

/**
 * Tokenizes plain prose mixed with:
 * - Explicit $$...$$ display math or $...$ inline LaTeX
 * - Inline programming/unicode math tokens such as V_b, v_r, x^2, sqrt(2), √(3g/L),
 *   Delta x, Δn_g, e^(−t/τ), K_sp, E°_cell, μ_s, I_max, δ_m, λ_α, PV^γ,
 *   (R² + x²)^(3/2), 2^(sin²x), T_{r+1}, ⁿC_{k−r}, ∫_a^b, [f(x)]^g(x), etc.
 *
 * Keeps ordinary English sentences completely untouched for crisp reading flow.
 */
const BASE_VAR = `[A-Za-z0-9${GREEK_CHARS}∫∮∑∏]`;
const SUB_PART = `_(?:\\{[^}]+\\}|[A-Za-z0-9${SUB_CHARS}${GREEK_CHARS}∞]+)`;
const SUP_PART = `\\^(?:\\((?:[^()]|\\([^()]*\\))+\\)|\\{[^}]+\\}|-?[A-Za-z0-9${GREEK_CHARS}∞]+(?:\\([A-Za-z0-9]+\\))?)`;

const INLINE_MATH_PATTERN = new RegExp(
  [
    // Explicit display math $$...$$
    '\\$\\$[\\s\\S]+?\\$\\$',
    // Explicit inline math $...$
    '\\$(?!\\s)[^$]+?(?<!\\s)\\$',
    // sqrt(...) calls (supports one level of nested parens)
    '\\bsqrt\\([^()]+(?:\\([^()]*\\)[^()]*)*\\)',
    // Unicode radical expressions √(...), √[...], √I₁, √2
    `√(?:\\([^()]+(?:\\([^()]*\\)[^()]*)*\\)|\\[[^\\]]+\\]|[A-Za-z0-9${GREEK_CHARS}]+(?:[${SUB_CHARS}]+|_[A-Za-z0-9${GREEK_CHARS}]+)?)`,
    // Delta x style prose notation
    '\\bDelta\\s+[A-Za-z](?:_[A-Za-z0-9]+)?',
    // Integral with subscript/superscript limits: ∫₀^{π/2}, ∫₀^π, ∫₀^a, ∫_a^b
    `[∫∮∑∏](?:[${SUB_CHARS}]+|${SUB_PART})?(?:[${SUP_CHARS}]+|${SUP_PART})`,
    // Leading superscript binomials: ⁿC_r, ⁹C_r, ᵐC_{k−r}
    `[${SUP_CHARS}]+[A-Za-z]${SUB_PART}`,
    // Bracketed or parenthesized or |...| expression followed by _sub or ^sup:
    // (R² + x²)^(3/2), (1/K)^(1/2), [f(x)]^g(x), (dP/dV)_isothermal, |z|_min, |A|^((n−1)^2)
    `(?:\\[[^\\]]+\\]|\\((?:[^()]|\\([^()]*\\))+\\)|\\|[A-Za-z0-9${SUB_CHARS}]+\\|)(?:${SUB_PART}|${SUP_PART})+`,
    // Variable / operator / number (with optional ° or unicode super/subs) followed by _sub or ^sup:
    // v_b, E°_cell, δ_m, λ_α, PV^γ, 1^∞, S_∞, 2^(sin²x), T_{r+1}, e^(lim g(x)·[f(x) − 1])
    `(?:[A-Za-z0-9${GREEK_CHARS}∫∮∑∏]+(?:°|[${SUP_CHARS}${SUB_CHARS}])*)(?:${SUB_PART}|${SUP_PART})+`,
    // Standalone scientific variable + unicode sub/super e.g. x², v₀, s⁻¹, T₁, ω̄
    `(?<![A-Za-z])[A-Za-z${GREEK_CHARS}](?:\u0304|[${SUB_CHARS}]+|[${SUP_CHARS}]+)(?![A-Za-z])`,
    // Standalone Greek symbol words when clearly isolated
    '(?<![A-Za-z])(?:theta|alpha|beta|gamma|lambda|omega|delta|sigma|tau|phi|rho)(?![A-Za-z])',
  ].join('|'),
  'g'
);

const GREEK_WORDS = new Set([
  'theta',
  'alpha',
  'beta',
  'gamma',
  'lambda',
  'omega',
  'delta',
  'sigma',
  'tau',
  'phi',
  'rho',
]);

export function parseMathText(input: string): MathSegment[] {
  if (!input) return [];

  const segments: MathSegment[] = [];
  let lastIndex = 0;

  INLINE_MATH_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = INLINE_MATH_PATTERN.exec(input)) !== null) {
    const token = match[0];
    const start = match.index;

    // Avoid converting plain English Greek words unless in math context or commonly symbolic
    if (GREEK_WORDS.has(token.toLowerCase())) {
      const prevChar = start > 0 ? input[start - 1] : ' ';
      const nextChar = start + token.length < input.length ? input[start + token.length] : ' ';
      const isMathContext = /[=<>+\-*/×·^_(\[]/.test(prevChar) || /[=<>+\-*/×·^_)\]]/.test(nextChar);
      const isCommonStandalone = /^(theta|alpha|beta|gamma|lambda|omega|sigma|tau|phi)$/i.test(token);
      if (!isMathContext && !isCommonStandalone) {
        continue;
      }
      if (start > lastIndex) {
        segments.push({ kind: 'text', value: input.slice(lastIndex, start) });
      }
      segments.push({ kind: 'inline-math', value: `\\${token.toLowerCase()}` });
      lastIndex = start + token.length;
      continue;
    }

    // Avoid swallowing plain English words that happen to contain digits/subscripts mistakenly
    if (
      !token.startsWith('$') &&
      !token.includes('_') &&
      !token.includes('^') &&
      !token.includes('√') &&
      !token.startsWith('sqrt(') &&
      !token.startsWith('Delta ') &&
      new RegExp(`^[A-Z][a-z]+$`).test(token)
    ) {
      continue;
    }

    // Skip single bare digits/letters with no math markup (defensive guard)
    if (token.length === 1 && new RegExp(`^${BASE_VAR}$`).test(token)) {
      continue;
    }

    if (start > lastIndex) {
      segments.push({ kind: 'text', value: input.slice(lastIndex, start) });
    }

    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ kind: 'display-math', value: token.slice(2, -2).trim() });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      segments.push({ kind: 'inline-math', value: token.slice(1, -1).trim() });
    } else {
      segments.push({ kind: 'inline-math', value: normalizeUnicodeToTex(token) });
    }

    lastIndex = start + token.length;
  }

  if (lastIndex < input.length) {
    segments.push({ kind: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}

/**
 * Converts a standalone formula string (from formula sheet or flashcard formula box)
 * into clean LaTeX segments split on major separators (`   |   ` or ` | `).
 */
export function splitFormulaLines(expr: string): string[] {
  const cleaned = expr.trim();
  if (!cleaned) return [];
  if (cleaned.startsWith('$$') && cleaned.endsWith('$$')) {
    return [cleaned.slice(2, -2).trim()];
  }
  if (cleaned.startsWith('$') && cleaned.endsWith('$')) {
    return [cleaned.slice(1, -1).trim()];
  }
  return cleaned
    .split(/\s+\|\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Converts a standalone formula chunk (without outer prose) into safe KaTeX LaTeX,
 * turning simple inline word descriptors inside parentheses like `(zero drift)` into `\text{...}`.
 */
export function formulaToTex(part: string): string {
  // If already explicit LaTeX (contains \frac, \int, \sum, etc.), preserve commands
  if (/\\(frac|sqrt|int|sum|prod|lim|vec|hat|begin|text|Delta|theta|alpha|beta|gamma|lambda|omega|mu|pi|rho|sigma|tau|phi)/.test(part)) {
    return part;
  }

  // Wrap trailing descriptive English parenthetical notes (e.g. `(zero drift)`, `(const)`) in \text{...}
  // Skip math expressions like `(sin x)`, `(cos x)`, `(ln x)`
  let s = part.replace(/\(([a-zA-Z][a-zA-Z\s,–-]{3,})\)/g, (full, inside: string) => {
    if (/^(sin|cos|tan|cot|sec|csc|log|ln|exp|adj|det|lim|mod|arg)\b/i.test(inside.trim())) {
      return full;
    }
    if (/\s/.test(inside) && !/[=<>+\-*/^_]/.test(inside)) {
      return `\\;(\\text{${inside}})`;
    }
    return full;
  });

  // Preserve leading prose label prefixes like "String:" or "Drop / Air bubble:" or "Physics:"
  s = s.replace(/^([A-Za-z][A-Za-z\s/&–-]{1,24}):\s*/, (_, label: string) => {
    return `\\text{${label}:}\\; `;
  });

  // Preserve short upright units and connector words inside formula expressions
  s = s.replace(
    /(?<![A-Za-z_\\])(const|where|for|and|if|when|only|net|with|nm|cm|mm|m\/s|kg\/mol|mol|atm|eV|fm|BM|Hz|Pa|zero|or)(?![A-Za-z_])/g,
    (word) => `\\text{${word}}`
  );

  // Convert raw math syntax into clean TeX
  s = normalizeUnicodeToTex(s);

  // Clean up spacing around \Rightarrow and equals
  s = s.replace(/\\Rightarrow\s*/g, '\\;\\Rightarrow\\;');
  s = s.replace(/,\s{2,}/g, ',\\quad ');
  return s;
}
