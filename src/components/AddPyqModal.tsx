import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, X } from 'lucide-react';
import { ALL_CHAPTERS, ALL_FAQS } from '../data';
import { DifficultyLevel, FrequentQuestion, SubjectId } from '../types';
import {
  QUESTION_LEVEL_META,
  QuestionLevel,
  validateQuestionDraft,
} from '../utils/questionQuality';

interface AddPyqModalProps {
  isOpen: boolean;
  defaultChapterId?: string;
  defaultTrack?: 'main' | 'advanced';
  existingQuestions?: FrequentQuestion[];
  onClose: () => void;
  onSave: (payload: Omit<FrequentQuestion, 'id' | 'isCustom' | 'isPyq'>) => void;
}

const YEAR_BANDS: NonNullable<FrequentQuestion['yearBand']>[] = [
  '2024–2026',
  '2021–2023',
  '2016–2020',
  'Classic',
];

const LEVEL_TO_DIFFICULTY: Record<QuestionLevel, DifficultyLevel> = {
  1: 'Easy',
  2: 'Medium',
  3: 'Hard',
};

export function AddPyqModal({
  isOpen,
  defaultChapterId,
  defaultTrack = 'main',
  existingQuestions = ALL_FAQS,
  onClose,
  onSave,
}: AddPyqModalProps) {
  const [chapterId, setChapterId] = useState(defaultChapterId || ALL_CHAPTERS[0].id);
  const [examTrack, setExamTrack] = useState<'main' | 'advanced'>(defaultTrack);
  const [yearBand, setYearBand] = useState<NonNullable<FrequentQuestion['yearBand']>>(
    defaultTrack === 'advanced' ? 'Classic' : '2024–2026'
  );
  const [yearLabel, setYearLabel] = useState('');
  const [topic, setTopic] = useState('');
  const [type, setType] = useState<FrequentQuestion['type']>('MCQ');
  const [level, setLevel] = useState<QuestionLevel>(defaultTrack === 'advanced' ? 3 : 2);
  const [question, setQuestion] = useState('');
  const [includeOptions, setIncludeOptions] = useState(true);
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOptionIndex, setCorrectOptionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [hint, setHint] = useState('');
  const [solutionText, setSolutionText] = useState('');
  const [formula, setFormula] = useState('');
  const [concept, setConcept] = useState('');
  const [commonTrap, setCommonTrap] = useState('');
  const [examTip, setExamTip] = useState('');
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setChapterId(defaultChapterId || ALL_CHAPTERS[0].id);
      setExamTrack(defaultTrack);
      setYearBand(defaultTrack === 'advanced' ? 'Classic' : '2024–2026');
      setLevel(defaultTrack === 'advanced' ? 3 : 2);
      setAttemptedSubmit(false);
    }
  }, [isOpen, defaultChapterId, defaultTrack]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const qcReport = useMemo(() => {
    return validateQuestionDraft(
      {
        chapterId,
        question,
        answer,
        options: includeOptions ? [optA, optB, optC, optD] : undefined,
        correctOptionIndex: includeOptions ? correctOptionIndex : undefined,
      },
      existingQuestions
    );
  }, [chapterId, question, answer, includeOptions, optA, optB, optC, optD, correctOptionIndex, existingQuestions]);

  if (!isOpen) return null;

  const resetFields = () => {
    setYearLabel('');
    setTopic('');
    setQuestion('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectOptionIndex(0);
    setAnswer('');
    setHint('');
    setSolutionText('');
    setFormula('');
    setConcept('');
    setCommonTrap('');
    setExamTip('');
    setAttemptedSubmit(false);
  };

  const handleTrackChange = (next: 'main' | 'advanced') => {
    setExamTrack(next);
    if (next === 'advanced') {
      setLevel(3);
      if (yearBand === '2024–2026') setYearBand('Classic');
    } else {
      if (level === 3) setLevel(2);
      if (yearBand === 'Classic') setYearBand('2024–2026');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);
    if (!qcReport.valid) return;

    const chapter = ALL_CHAPTERS.find((c) => c.id === chapterId) || ALL_CHAPTERS[0];
    const subject: SubjectId = chapter.subject;

    const filledOptions = [optA, optB, optC, optD].map((o) => o.trim());
    const hasAllFourOptions = includeOptions && filledOptions.every((o) => o.length > 0);
    const parsedSteps = solutionText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const trackName = examTrack === 'main' ? 'JEE Main' : 'JEE Adv';
    const trimmedYear = yearLabel.trim();

    onSave({
      chapterId: chapter.id,
      subject,
      topic: topic.trim() || chapter.title,
      examRef: trimmedYear ? `${trackName} · ${trimmedYear}` : `${trackName} (Added)`,
      examTrack,
      yearBand,
      yearLabel: trimmedYear || (examTrack === 'main' ? yearBand : 'Adv Archive'),
      type,
      level,
      difficulty: LEVEL_TO_DIFFICULTY[level],
      question: question.trim(),
      options: hasAllFourOptions ? filledOptions : undefined,
      correctOptionIndex: hasAllFourOptions ? correctOptionIndex : undefined,
      answer: answer.trim(),
      hint: hint.trim() || 'Identify the governing principle or standard formula first.',
      solution:
        parsedSteps.length > 0
          ? parsedSteps
          : [`Final answer: ${answer.trim()}`],
      formula: formula.trim() || undefined,
      concept: concept.trim() || undefined,
      commonTrap:
        commonTrap.trim() || 'Double-check units, sign conventions, and boundary conditions.',
      examTip: examTip.trim() || undefined,
    });

    resetFields();
    onClose();
  };

  const showErrors = attemptedSubmit && qcReport.errors.length > 0;
  const showWarnings =
    (attemptedSubmit || question.trim().length >= 15) && qcReport.warnings.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-pyq-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-line bg-card p-6 shadow-xl max-h-[92vh] overflow-y-auto clean-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-line/70">
          <div>
            <h2 id="add-pyq-title" className="font-display text-xl font-bold text-ink">
              Add Official PYQ
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Log a verified past JEE Main or Advanced question from your official paper or coaching sheet. Checked automatically for completeness and duplicates.
            </p>
          </div>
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
          {/* Column / Exam track switcher */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">Archive Column</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTrackChange('main')}
                className={`rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  examTrack === 'main'
                    ? 'border-blue-600 bg-blue-50/75 dark:bg-[#1e2c42] text-blue-900 dark:text-[#9cbdf7]'
                    : 'border-line-strong bg-elevated text-ink-soft hover:text-ink'
                }`}
              >
                JEE Main Column
              </button>
              <button
                type="button"
                onClick={() => handleTrackChange('advanced')}
                className={`rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  examTrack === 'advanced'
                    ? 'border-amber-600 bg-amber-50/75 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300'
                    : 'border-line-strong bg-elevated text-ink-soft hover:text-ink'
                }`}
              >
                JEE Advanced Column
              </button>
            </div>
          </div>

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
                    {c.subject.charAt(0).toUpperCase() + c.subject.slice(1)} · {c.number}. {c.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">Year / Shift Label</span>
              <input
                type="text"
                value={yearLabel}
                onChange={(e) => setYearLabel(e.target.value)}
                placeholder={examTrack === 'main' ? 'e.g. 2025 Jan S1' : 'e.g. 2023 Paper 1'}
                className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">Year Band</span>
              <select
                value={yearBand}
                onChange={(e) => setYearBand(e.target.value as NonNullable<FrequentQuestion['yearBand']>)}
                className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink focus:border-blue-600 focus:outline-none"
              >
                {YEAR_BANDS.map((band) => (
                  <option key={band} value={band}>
                    {band}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">Question Type</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as FrequentQuestion['type'])}
                className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink focus:border-blue-600 focus:outline-none"
              >
                <option value="MCQ">MCQ</option>
                <option value="Numerical">Numerical</option>
                <option value="Conceptual">Conceptual</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">JEE Level</span>
              <select
                value={level}
                onChange={(e) => setLevel(Number(e.target.value) as QuestionLevel)}
                className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink focus:border-blue-600 focus:outline-none"
              >
                {([1, 2, 3] as const).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {QUESTION_LEVEL_META[lvl].fullLabel}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">Topic name (optional)</span>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Pure Rolling, Nernst Equation, King’s Rule"
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">Question statement *</span>
            <textarea
              required
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Write the complete, grammatically clear question statement..."
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none resize-y"
            />
          </label>

          {/* Optional MCQ choices */}
          <div className="rounded-xl border border-line bg-sunken/70 p-4 space-y-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-ink-soft cursor-pointer">
              <input
                type="checkbox"
                checked={includeOptions}
                onChange={(e) => setIncludeOptions(e.target.checked)}
                className="rounded border-line-strong accent-blue-600"
              />
              Include 4 distinct MCQ options for self-testing
            </label>

            {includeOptions && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { label: 'Option A', value: optA, set: setOptA },
                    { label: 'Option B', value: optB, set: setOptB },
                    { label: 'Option C', value: optC, set: setOptC },
                    { label: 'Option D', value: optD, set: setOptD },
                  ].map((item) => (
                    <input
                      key={item.label}
                      type="text"
                      value={item.value}
                      onChange={(e) => item.set(e.target.value)}
                      placeholder={item.label}
                      className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                  <span>Correct option:</span>
                  {[0, 1, 2, 3].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCorrectOptionIndex(idx)}
                      className={`px-2.5 py-1 rounded-md border font-mono font-semibold cursor-pointer ${
                        correctOptionIndex === idx
                          ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                          : 'border-line-strong bg-card text-ink-muted hover:text-ink'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">Final Answer *</span>
            <input
              required
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="e.g. √(3g / L) or 4.76"
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">Relevant formula (optional)</span>
              <input
                type="text"
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                placeholder="e.g. E = E° − (0.0591 / n) log Q"
                className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm font-mono text-ink placeholder:font-sans placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">Hint (optional)</span>
              <input
                type="text"
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                placeholder="Brief nudge before opening solution"
                className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">
              Step-by-step explanation (optional, one step per line)
            </span>
            <textarea
              rows={3}
              value={solutionText}
              onChange={(e) => setSolutionText(e.target.value)}
              placeholder={'Write energy conservation between top and bottom positions.\nSubstitute I = ML²/3 for the pivoted rod.'}
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none resize-y"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">Important concept (optional)</span>
              <input
                type="text"
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                placeholder="Core principle tested by this question"
                className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">Common mistake to avoid (optional)</span>
              <input
                type="text"
                value={commonTrap}
                onChange={(e) => setCommonTrap(e.target.value)}
                placeholder="Typical student error or sign trap"
                className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">JEE exam tip (optional)</span>
            <input
              type="text"
              value={examTip}
              onChange={(e) => setExamTip(e.target.value)}
              placeholder="Time-saving shortcut or elimination tip"
              className="w-full rounded-lg border border-line-strong bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-blue-600 focus:outline-none"
            />
          </label>

          {/* Live QC feedback */}
          {showErrors && (
            <div className="rounded-lg border border-red-400/70 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/30 px-3.5 py-2.5 space-y-1 text-xs text-red-900 dark:text-red-200">
              {qcReport.errors.map((err, i) => (
                <p key={i} className="flex items-start gap-2">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{err}</span>
                </p>
              ))}
            </div>
          )}

          {showWarnings && (
            <div className="rounded-lg border border-amber-300/70 dark:border-amber-900/70 bg-amber-50/60 dark:bg-amber-950/25 px-3.5 py-2.5 space-y-1 text-xs text-amber-950 dark:text-amber-200">
              {qcReport.warnings.map((warn, i) => (
                <p key={i} className="flex items-start gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{warn}</span>
                </p>
              ))}
            </div>
          )}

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
              Save PYQ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
