import { SubjectId } from '../types';

interface SubjectBlueprintProps {
  subject: SubjectId;
}

export function SubjectBlueprint({ subject }: SubjectBlueprintProps) {
  if (subject === 'physics') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#ebe5d9] dark:bg-[#151a22] transition-colors">
        <svg
          viewBox="0 0 400 250"
          className="h-full w-full"
          role="img"
          aria-label="JEE Physics diagram showing rolling on an incline, electric dipole field lines, optical prism refraction, and magnetic field of a loop"
        >
          {/* Subtle drafting grid */}
          <defs>
            <pattern id="phy-grid" width="25" height="25" patternUnits="userSpaceOnUse">
              <path
                d="M 25 0 L 0 0 0 25"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-sky-900/[0.08] dark:text-sky-200/[0.06]"
              />
            </pattern>
            <marker
              id="phy-arrow"
              viewBox="0 0 8 8"
              refX="6"
              refY="4"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" className="fill-sky-700 dark:fill-sky-300" />
            </marker>
            <marker
              id="phy-arrow-ink"
              viewBox="0 0 8 8"
              refX="6"
              refY="4"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" className="fill-[#223042] dark:fill-[#e2ded5]" />
            </marker>
          </defs>
          <rect width="400" height="250" fill="url(#phy-grid)" />

          {/* Clean quadrant hairlines */}
          <line
            x1="200"
            y1="22"
            x2="200"
            y2="228"
            stroke="currentColor"
            strokeWidth="0.75"
            className="text-sky-900/15 dark:text-sky-100/10"
          />
          <line
            x1="22"
            y1="125"
            x2="378"
            y2="125"
            stroke="currentColor"
            strokeWidth="0.75"
            className="text-sky-900/15 dark:text-sky-100/10"
          />

          {/* Q1: Rolling sphere on incline */}
          <g transform="translate(0, 0)">
            <polygon
              points="40,104 40,36 168,104"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              className="text-[#223042] dark:text-[#e2ded5]"
            />
            {/* Angle theta arc */}
            <path
              d="M 142 104 A 26 26 0 0 0 146 92"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="text-sky-700 dark:text-sky-300"
            />
            <text
              x="130"
              y="99"
              fontSize="10"
              className="fill-sky-800 dark:fill-sky-300 font-mono"
            >
              θ
            </text>
            {/* Sphere */}
            <circle
              cx="106"
              cy="52"
              r="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[#223042] dark:text-[#e2ded5]"
            />
            {/* Normal N */}
            <line
              x1="106"
              y1="52"
              x2="123"
              y2="22"
              stroke="currentColor"
              strokeWidth="1.2"
              markerEnd="url(#phy-arrow)"
              className="text-sky-700 dark:text-sky-300"
            />
            {/* Gravity mg */}
            <line
              x1="106"
              y1="52"
              x2="106"
              y2="90"
              stroke="currentColor"
              strokeWidth="1.2"
              markerEnd="url(#phy-arrow-ink)"
              className="text-[#223042] dark:text-[#e2ded5]"
            />
            {/* Friction f up incline */}
            <line
              x1="97"
              y1="68"
              x2="68"
              y2="53"
              stroke="currentColor"
              strokeWidth="1.2"
              markerEnd="url(#phy-arrow)"
              className="text-sky-700 dark:text-sky-300"
            />
            <text x="128" y="28" fontSize="9.5" className="fill-sky-800 dark:fill-sky-300 font-mono">
              N
            </text>
            <text x="58" y="50" fontSize="9.5" className="fill-sky-800 dark:fill-sky-300 font-mono">
              f
            </text>
            <text x="111" y="91" fontSize="9.5" className="fill-[#223042] dark:fill-[#e2ded5] font-mono">
              mg
            </text>
            <text x="40" y="24" fontSize="8.5" className="fill-[#4d5b6e] dark:fill-[#8f9cae] font-mono">
              a = g sinθ / (1+β)
            </text>
          </g>

          {/* Q2: Electric dipole field lines */}
          <g transform="translate(200, 0)">
            {/* Field curves */}
            <path
              d="M 70 64 C 82 28, 118 28, 130 64"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
              className="text-sky-700 dark:text-sky-300"
            />
            <path
              d="M 70 64 C 86 43, 114 43, 130 64"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
              className="text-sky-700 dark:text-sky-300"
            />
            <path
              d="M 70 64 C 82 100, 118 100, 130 64"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
              className="text-sky-700 dark:text-sky-300"
            />
            <path
              d="M 70 64 C 86 85, 114 85, 130 64"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
              className="text-sky-700 dark:text-sky-300"
            />
            <line
              x1="78"
              y1="64"
              x2="122"
              y2="64"
              stroke="currentColor"
              strokeWidth="1.1"
              markerEnd="url(#phy-arrow)"
              className="text-sky-700 dark:text-sky-300"
            />
            {/* Outer diverging lines */}
            <path d="M 60 64 L 30 64" fill="none" stroke="currentColor" strokeWidth="1" className="text-sky-700/70 dark:text-sky-300/70" />
            <path d="M 140 64 L 170 64" fill="none" stroke="currentColor" strokeWidth="1" className="text-sky-700/70 dark:text-sky-300/70" />
            <path d="M 64 56 Q 48 34 28 32" fill="none" stroke="currentColor" strokeWidth="1" className="text-sky-700/70 dark:text-sky-300/70" />
            <path d="M 64 72 Q 48 94 28 96" fill="none" stroke="currentColor" strokeWidth="1" className="text-sky-700/70 dark:text-sky-300/70" />
            <path d="M 136 56 Q 152 34 172 32" fill="none" stroke="currentColor" strokeWidth="1" className="text-sky-700/70 dark:text-sky-300/70" />
            <path d="M 136 72 Q 152 94 172 96" fill="none" stroke="currentColor" strokeWidth="1" className="text-sky-700/70 dark:text-sky-300/70" />
            {/* Dipole charges */}
            <circle cx="68" cy="64" r="11" className="fill-[#ebe5d9] dark:fill-[#151a22] stroke-[#223042] dark:stroke-[#e2ded5]" strokeWidth="1.4" />
            <circle cx="132" cy="64" r="11" className="fill-[#ebe5d9] dark:fill-[#151a22] stroke-sky-700 dark:stroke-sky-300" strokeWidth="1.4" />
            <text x="61.5" y="67.5" fontSize="9.5" className="fill-[#223042] dark:fill-[#e2ded5] font-mono font-semibold">
              +q
            </text>
            <text x="125.5" y="67.5" fontSize="9.5" className="fill-sky-800 dark:fill-sky-300 font-mono font-semibold">
              −q
            </text>
            <text x="62" y="114" fontSize="8.5" className="fill-[#4d5b6e] dark:fill-[#8f9cae] font-mono">
              ∮ E·dA = q / ε₀
            </text>
          </g>

          {/* Q3: Optical prism refraction */}
          <g transform="translate(0, 125)">
            <polygon
              points="100,24 54,102 146,102"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              className="text-sky-700 dark:text-sky-300"
            />
            <line
              x1="28"
              y1="82"
              x2="75"
              y2="67"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[#223042] dark:text-[#e2ded5]"
            />
            <line
              x1="75"
              y1="67"
              x2="125"
              y2="67"
              stroke="currentColor"
              strokeWidth="1.3"
              className="text-[#d97706] dark:text-amber-300"
            />
            <line
              x1="75"
              y1="67"
              x2="128"
              y2="75"
              stroke="currentColor"
              strokeWidth="1.3"
              className="text-sky-600 dark:text-sky-300"
            />
            <line
              x1="125"
              y1="67"
              x2="174"
              y2="82"
              stroke="currentColor"
              strokeWidth="1.3"
              className="text-[#d97706] dark:text-amber-300"
            />
            <line
              x1="128"
              y1="75"
              x2="172"
              y2="98"
              stroke="currentColor"
              strokeWidth="1.3"
              className="text-sky-600 dark:text-sky-300"
            />
            <text x="96" y="42" fontSize="9.5" className="fill-[#223042] dark:fill-[#e2ded5] font-mono">
              A
            </text>
            <text x="58" y="24" fontSize="8.5" className="fill-[#4d5b6e] dark:fill-[#8f9cae] font-mono">
              δ = (n − 1)A
            </text>
          </g>

          {/* Q4: Bohr orbits / Wave packet */}
          <g transform="translate(200, 125)">
            {/* Circular current coil + B loops */}
            <ellipse
              cx="100"
              cy="64"
              rx="66"
              ry="19"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 3"
              className="text-sky-700/70 dark:text-sky-300/70"
            />
            <ellipse
              cx="100"
              cy="64"
              rx="46"
              ry="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.15"
              className="text-sky-700 dark:text-sky-300"
            />
            <ellipse
              cx="100"
              cy="64"
              rx="18"
              ry="40"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="text-[#223042] dark:text-[#e2ded5]"
            />
            <line
              x1="100"
              y1="64"
              x2="156"
              y2="64"
              stroke="currentColor"
              strokeWidth="1.2"
              markerEnd="url(#phy-arrow)"
              className="text-sky-700 dark:text-sky-300"
            />
            <text x="150" y="56" fontSize="10" className="fill-sky-800 dark:fill-sky-300 font-mono">
              B
            </text>
            <text x="80" y="21" fontSize="9.5" className="fill-[#223042] dark:fill-[#e2ded5] font-mono">
              I
            </text>
            <text x="58" y="114" fontSize="8.5" className="fill-[#4d5b6e] dark:fill-[#8f9cae] font-mono">
              B = μ₀I / (2R)
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (subject === 'chemistry') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#e7ece8] dark:bg-[#141c1a] transition-colors">
        <svg
          viewBox="0 0 400 250"
          className="h-full w-full"
          role="img"
          aria-label="JEE Chemistry diagram showing aromatic benzene ring, octahedral coordination complex, pH titration curve, and atomic d-orbitals"
        >
          <defs>
            <pattern id="chem-grid" width="25" height="25" patternUnits="userSpaceOnUse">
              <path
                d="M 25 0 L 0 0 0 25"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-emerald-900/[0.08] dark:text-emerald-200/[0.06]"
              />
            </pattern>
          </defs>
          <rect width="400" height="250" fill="url(#chem-grid)" />

          {/* Quadrant hairlines */}
          <line x1="200" y1="22" x2="200" y2="228" stroke="currentColor" strokeWidth="0.75" className="text-emerald-900/15 dark:text-emerald-100/10" />
          <line x1="22" y1="125" x2="378" y2="125" stroke="currentColor" strokeWidth="0.75" className="text-emerald-900/15 dark:text-emerald-100/10" />

          {/* Q1: Octahedral coordination complex [ML6] */}
          <g transform="translate(100, 66)">
            {/* Square plane */}
            <polygon
              points="-42,8 0,-10 42,8 0,24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              className="text-emerald-700/80 dark:text-emerald-300/80"
            />
            {/* Axial & pyramid edges */}
            <line x1="0" y1="-40" x2="-42" y2="8" stroke="currentColor" strokeWidth="1" className="text-[#20332d] dark:text-[#e2ded5]/65" />
            <line x1="0" y1="-40" x2="42" y2="8" stroke="currentColor" strokeWidth="1" className="text-[#20332d] dark:text-[#e2ded5]/65" />
            <line x1="0" y1="-40" x2="0" y2="24" stroke="currentColor" strokeWidth="1" className="text-[#20332d] dark:text-[#e2ded5]/65" />
            <line x1="0" y1="48" x2="-42" y2="8" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" className="text-[#20332d]/60 dark:text-[#e2ded5]/45" />
            <line x1="0" y1="48" x2="42" y2="8" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" className="text-[#20332d]/60 dark:text-[#e2ded5]/45" />
            <line x1="0" y1="48" x2="0" y2="24" stroke="currentColor" strokeWidth="1" className="text-[#20332d]/70 dark:text-[#e2ded5]/55" />
            {/* Metal center & ligand nodes */}
            <circle cx="0" cy="6" r="10" className="fill-[#e7ece8] dark:fill-[#141c1a] stroke-[#20332d] dark:stroke-[#e2ded5]" strokeWidth="1.4" />
            <text x="-4" y="9.5" fontSize="9.5" className="fill-[#20332d] dark:fill-[#e2ded5] font-mono font-semibold">
              M
            </text>
            {[
              [0, -40],
              [0, 48],
              [-42, 8],
              [42, 8],
              [0, -10],
              [0, 24],
            ].map(([cx, cy], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="4"
                className="fill-emerald-700 dark:fill-emerald-300"
              />
            ))}
            <text x="-66" y="-40" fontSize="8.5" className="fill-[#485d55] dark:fill-[#8da39a] font-mono">
              Δt = 4/9 Δo
            </text>
          </g>

          {/* Q2: Aromatic Benzene ring */}
          <g transform="translate(300, 65)">
            <polygon
              points="0,-38 33,-19 33,19 0,38 -33,19 -33,-19"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="text-[#20332d] dark:text-[#e2ded5]"
            />
            <circle
              cx="0"
              cy="0"
              r="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeDasharray="4 3"
              className="text-emerald-700 dark:text-emerald-300"
            />
            <text x="-28" y="51" fontSize="8.5" className="fill-[#485d55] dark:fill-[#8da39a] font-mono">
              4n + 2 π e⁻
            </text>
          </g>

          {/* Q3: Strong Acid–Base pH Titration Curve */}
          <g transform="translate(38, 144)">
            <line x1="12" y1="78" x2="132" y2="78" stroke="currentColor" strokeWidth="1.2" className="text-[#20332d] dark:text-[#e2ded5]" />
            <line x1="12" y1="78" x2="12" y2="8" stroke="currentColor" strokeWidth="1.2" className="text-[#20332d] dark:text-[#e2ded5]" />
            <path
              d="M 16 68 C 52 67, 66 64, 70 43 C 74 22, 88 18, 126 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="text-emerald-700 dark:text-emerald-300"
            />
            <circle cx="70" cy="43" r="3.5" className="fill-[#20332d] dark:fill-[#e2ded5]" />
            <line x1="12" y1="43" x2="67" y2="43" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" className="text-[#485d55]/60 dark:text-[#8da39a]/60" />
            <text x="-6" y="46" fontSize="8.5" className="fill-[#20332d] dark:fill-[#e2ded5] font-mono">
              7
            </text>
            <text x="-10" y="14" fontSize="8" className="fill-[#485d55] dark:fill-[#8da39a] font-mono">
              pH
            </text>
            <text x="58" y="92" fontSize="8.5" className="fill-[#485d55] dark:fill-[#8da39a] font-mono">
              V_eq
            </text>
          </g>

          {/* Q4: Accurate dz² (with torus!) and dxy orbitals */}
          <g transform="translate(200, 125)">
            {/* dz² orbital */}
            <g transform="translate(64, 60)">
              <line x1="0" y1="-40" x2="0" y2="40" stroke="currentColor" strokeWidth="0.8" className="text-emerald-900/30 dark:text-emerald-100/20" />
              <line x1="-24" y1="0" x2="24" y2="0" stroke="currentColor" strokeWidth="0.8" className="text-emerald-900/30 dark:text-emerald-100/20" />
              <ellipse cx="0" cy="-19" rx="8" ry="16" fill="none" stroke="currentColor" strokeWidth="1.35" className="text-[#20332d] dark:text-[#e2ded5]" />
              <ellipse cx="0" cy="19" rx="8" ry="16" fill="none" stroke="currentColor" strokeWidth="1.35" className="text-[#20332d] dark:text-[#e2ded5]" />
              {/* Characteristic dz² torus ring */}
              <ellipse cx="0" cy="0" rx="18" ry="6" fill="none" stroke="currentColor" strokeWidth="1.3" className="text-emerald-700 dark:text-emerald-300" />
              <text x="-9" y="51" fontSize="8.5" className="fill-[#485d55] dark:fill-[#8da39a] font-mono">
                d_z²
              </text>
            </g>

            {/* dxy orbital */}
            <g transform="translate(142, 60)">
              <line x1="0" y1="-36" x2="0" y2="36" stroke="currentColor" strokeWidth="0.8" className="text-emerald-900/30 dark:text-emerald-100/20" />
              <line x1="-34" y1="0" x2="34" y2="0" stroke="currentColor" strokeWidth="0.8" className="text-emerald-900/30 dark:text-emerald-100/20" />
              {[45, 135, 225, 315].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-17"
                  rx="7.5"
                  ry="15"
                  transform={`rotate(${deg})`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  className={
                    deg === 45 || deg === 225
                      ? 'text-[#20332d] dark:text-[#e2ded5]'
                      : 'text-emerald-700 dark:text-emerald-300'
                  }
                />
              ))}
              <text x="-10" y="51" fontSize="8.5" className="fill-[#485d55] dark:fill-[#8da39a] font-mono">
                d_xy
              </text>
            </g>
          </g>
        </svg>
      </div>
    );
  }

  // Mathematics blueprint
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#efe8db] dark:bg-[#1b1915] transition-colors">
      <svg
        viewBox="0 0 400 250"
        className="h-full w-full"
        role="img"
        aria-label="JEE Mathematics diagram showing definite integral area under curve, 3D Cartesian axes and vectors, parabola with tangent and focus, and ellipse with foci"
      >
        <defs>
          <pattern id="math-grid" width="25" height="25" patternUnits="userSpaceOnUse">
            <path
              d="M 25 0 L 0 0 0 25"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-amber-900/[0.08] dark:text-amber-200/[0.06]"
            />
          </pattern>
          <pattern id="math-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="currentColor"
              strokeWidth="1.1"
              className="text-amber-700/50 dark:text-amber-300/45"
            />
          </pattern>
          <marker
            id="math-arrow"
            viewBox="0 0 8 8"
            refX="6"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 7 4 L 0 7 z" className="fill-[#2f281d] dark:fill-[#e6dfd1]" />
          </marker>
          <marker
            id="math-arrow-amber"
            viewBox="0 0 8 8"
            refX="6"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 7 4 L 0 7 z" className="fill-amber-700 dark:fill-amber-300" />
          </marker>
        </defs>
        <rect width="400" height="250" fill="url(#math-grid)" />

        {/* Quadrant hairlines */}
        <line x1="200" y1="22" x2="200" y2="228" stroke="currentColor" strokeWidth="0.75" className="text-amber-900/15 dark:text-amber-100/10" />
        <line x1="22" y1="125" x2="378" y2="125" stroke="currentColor" strokeWidth="0.75" className="text-amber-900/15 dark:text-amber-100/10" />

        {/* Q1: Definite Integral area under curve */}
        <g transform="translate(28, 22)">
          <path
            d="M 38 78 L 38 40 C 58 18, 76 58, 108 30 L 108 78 Z"
            fill="url(#math-hatch)"
            stroke="none"
          />
          <line x1="12" y1="78" x2="136" y2="78" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#math-arrow)" className="text-[#2f281d] dark:text-[#e6dfd1]" />
          <line x1="20" y1="88" x2="20" y2="8" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#math-arrow)" className="text-[#2f281d] dark:text-[#e6dfd1]" />
          <path
            d="M 24 66 C 46 16, 74 62, 124 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="text-[#2f281d] dark:text-[#e6dfd1]"
          />
          <line x1="38" y1="78" x2="38" y2="40" stroke="currentColor" strokeWidth="1" className="text-amber-700 dark:text-amber-300" />
          <line x1="108" y1="78" x2="108" y2="30" stroke="currentColor" strokeWidth="1" className="text-amber-700 dark:text-amber-300" />
          <text x="35" y="90" fontSize="9" className="fill-amber-800 dark:fill-amber-300 font-mono">
            a
          </text>
          <text x="105" y="90" fontSize="9" className="fill-amber-800 dark:fill-amber-300 font-mono">
            b
          </text>
          <text x="54" y="14" fontSize="8.5" className="fill-[#625642] dark:fill-[#a99c85] font-mono">
            ∫ₐᵇ f(x) dx
          </text>
        </g>

        {/* Q2: 3D Cartesian axes & vector */}
        <g transform="translate(292, 76)">
          {/* Faint bounding box */}
          <path
            d="M 0 -46 L 44 -46 L 44 -6 M 0 -46 L -28 -26 L -28 16 L 16 16 L 44 -6 M 16 16 L 16 -26 L 44 -46 M -28 -26 L 16 -26"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeDasharray="2 2"
            className="text-amber-900/30 dark:text-amber-100/20"
          />
          {/* Axes */}
          <line x1="0" y1="0" x2="0" y2="-56" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#math-arrow)" className="text-[#2f281d] dark:text-[#e6dfd1]" />
          <line x1="0" y1="0" x2="64" y2="0" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#math-arrow)" className="text-[#2f281d] dark:text-[#e6dfd1]" />
          <line x1="0" y1="0" x2="-42" y2="30" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#math-arrow)" className="text-[#2f281d] dark:text-[#e6dfd1]" />
          {/* Vector r */}
          <line x1="0" y1="0" x2="43" y2="-45" stroke="currentColor" strokeWidth="1.7" markerEnd="url(#math-arrow-amber)" className="text-amber-700 dark:text-amber-300" />
          <text x="6" y="-52" fontSize="9" className="fill-[#2f281d] dark:fill-[#e6dfd1] font-mono">
            Z
          </text>
          <text x="66" y="4" fontSize="9" className="fill-[#2f281d] dark:fill-[#e6dfd1] font-mono">
            Y
          </text>
          <text x="-52" y="34" fontSize="9" className="fill-[#2f281d] dark:fill-[#e6dfd1] font-mono">
            X
          </text>
          <text x="48" y="-42" fontSize="9" className="fill-amber-800 dark:fill-amber-300 font-mono font-semibold">
            r⃗
          </text>
          <text x="-20" y="38" fontSize="8.5" className="fill-[#625642] dark:fill-[#a99c85] font-mono">
            a × (b × c)
          </text>
        </g>

        {/* Q3: Parabola y² = 4ax with focus & tangent */}
        <g transform="translate(26, 138)">
          {/* Axes */}
          <line x1="8" y1="50" x2="142" y2="50" stroke="currentColor" strokeWidth="1" className="text-amber-900/40 dark:text-amber-100/25" />
          <line x1="48" y1="12" x2="48" y2="88" stroke="currentColor" strokeWidth="1" className="text-amber-900/40 dark:text-amber-100/25" />
          {/* Directrix */}
          <line x1="26" y1="12" x2="26" y2="88" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" className="text-amber-700/80 dark:text-amber-300/75" />
          {/* Parabola opening right */}
          <path
            d="M 124 14 Q -28 50 124 86"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="text-[#2f281d] dark:text-[#e6dfd1]"
          />
          {/* Tangent */}
          <line x1="28" y1="45" x2="136" y2="8" stroke="currentColor" strokeWidth="1.2" className="text-amber-700 dark:text-amber-300" />
          {/* Focus S */}
          <circle cx="70" cy="50" r="3" className="fill-amber-700 dark:fill-amber-300" />
          <text x="68" y="63" fontSize="8.5" className="fill-amber-800 dark:fill-amber-300 font-mono">
            S
          </text>
          <text x="90" y="92" fontSize="8.5" className="fill-[#625642] dark:fill-[#a99c85] font-mono">
            y² = 4ax
          </text>
        </g>

        {/* Q4: Ellipse with foci S, S' and triangle SP + S'P = 2a */}
        <g transform="translate(300, 188)">
          <line x1="-68" y1="0" x2="68" y2="0" stroke="currentColor" strokeWidth="0.9" className="text-amber-900/35 dark:text-amber-100/25" />
          <line x1="0" y1="-44" x2="0" y2="44" stroke="currentColor" strokeWidth="0.9" className="text-amber-900/35 dark:text-amber-100/25" />
          <ellipse
            cx="0"
            cy="0"
            rx="54"
            ry="32"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="text-[#2f281d] dark:text-[#e6dfd1]"
          />
          {/* Focal segments SP + S'P */}
          <polyline
            points="-36,0 24,-28.5 36,0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            className="text-amber-700 dark:text-amber-300"
          />
          <circle cx="-36" cy="0" r="3" className="fill-amber-700 dark:fill-amber-300" />
          <circle cx="36" cy="0" r="3" className="fill-amber-700 dark:fill-amber-300" />
          <circle cx="24" cy="-28.5" r="2.8" className="fill-[#2f281d] dark:fill-[#e6dfd1]" />
          <text x="29" y="-31" fontSize="8.5" className="fill-[#2f281d] dark:fill-[#e6dfd1] font-mono">
            P
          </text>
          <text x="-38" y="47" fontSize="8.5" className="fill-[#625642] dark:fill-[#a99c85] font-mono">
            SP + S′P = 2a
          </text>
        </g>
      </svg>
    </div>
  );
}
