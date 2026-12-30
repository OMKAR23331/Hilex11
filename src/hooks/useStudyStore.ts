import { useCallback, useEffect, useState } from 'react';
import {
  CardRating,
  ChapterStageKey,
  CustomNote,
  Flashcard,
  FrequentQuestion,
  MistakeCategory,
  MistakeEntry,
  QuestionAttempt,
  StudyStoreState,
  SubjectId,
} from '../types';
import {
  computeNextCardSrs,
  computeNextQuestionSrs,
  getLocalDateIso,
} from '../utils/spacedRepetition';

const STORAGE_KEY = 'sutra_jee_revision_v1';

function todayIso(): string {
  return getLocalDateIso();
}

function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateIso(d);
}

function computeNextStreak(prev: StudyStoreState, today: string): {
  nextStreak: number;
  wasSameDay: boolean;
} {
  const wasSameDay = prev.lastStudyDate === today;
  const wasYesterday = prev.lastStudyDate === yesterdayIso();
  const nextStreak =
    prev.streakDays === 0
      ? 1
      : wasSameDay
        ? prev.streakDays
        : wasYesterday
          ? prev.streakDays + 1
          : 1;
  return { nextStreak, wasSameDay };
}

const DEFAULT_STATE: StudyStoreState = {
  cardRatings: {},
  cardSrs: {},
  solvedFaqs: {},
  questionAttempts: {},
  questionSrs: {},
  questionFlags: {},
  questionNotes: {},
  mistakeEntries: {},
  bookmarkedFormulas: [],
  chapterProgress: {},
  recentChapterIds: [],
  dailyTarget: 15,
  dailyActivity: {},
  bookmarkedCards: [],
  bookmarkedFaqs: [],
  bookmarkedChapters: [],
  customCards: [],
  customNotes: [],
  customPyqs: [],
  reviewedToday: 0,
  lastStudyDate: todayIso(),
  streakDays: 0,
  theme: 'dark',
};

function normalizeState(parsed: Partial<StudyStoreState>): StudyStoreState {
  const today = todayIso();
  const sameDay = parsed.lastStudyDate === today;
  const continuedStreak = parsed.lastStudyDate === yesterdayIso() || sameDay;

  return {
    ...DEFAULT_STATE,
    ...parsed,
    cardRatings: parsed.cardRatings ?? {},
    cardSrs: parsed.cardSrs ?? {},
    solvedFaqs: parsed.solvedFaqs ?? {},
    questionAttempts: parsed.questionAttempts ?? {},
    questionSrs: parsed.questionSrs ?? {},
    questionFlags: parsed.questionFlags ?? {},
    questionNotes: parsed.questionNotes ?? {},
    mistakeEntries:
      parsed.mistakeEntries && typeof parsed.mistakeEntries === 'object'
        ? parsed.mistakeEntries
        : {},
    bookmarkedFormulas: Array.isArray(parsed.bookmarkedFormulas)
      ? parsed.bookmarkedFormulas
      : [],
    chapterProgress:
      parsed.chapterProgress && typeof parsed.chapterProgress === 'object'
        ? parsed.chapterProgress
        : {},
    recentChapterIds: Array.isArray(parsed.recentChapterIds)
      ? parsed.recentChapterIds.slice(0, 6)
      : [],
    dailyTarget:
      typeof parsed.dailyTarget === 'number' && parsed.dailyTarget >= 5 && parsed.dailyTarget <= 100
        ? Math.round(parsed.dailyTarget)
        : 15,
    dailyActivity: parsed.dailyActivity ?? {},
    bookmarkedCards: Array.isArray(parsed.bookmarkedCards) ? parsed.bookmarkedCards : [],
    bookmarkedFaqs: Array.isArray(parsed.bookmarkedFaqs) ? parsed.bookmarkedFaqs : [],
    bookmarkedChapters: Array.isArray(parsed.bookmarkedChapters) ? parsed.bookmarkedChapters : [],
    customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
    customNotes: Array.isArray(parsed.customNotes) ? parsed.customNotes : [],
    customPyqs: Array.isArray(parsed.customPyqs) ? parsed.customPyqs : [],
    reviewedToday: sameDay ? parsed.reviewedToday ?? 0 : 0,
    lastStudyDate: sameDay ? today : parsed.lastStudyDate ?? today,
    streakDays: continuedStreak ? parsed.streakDays ?? 0 : 0,
    theme: parsed.theme === 'light' ? 'light' : 'dark',
  };
}

function loadInitialState(): StudyStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyStoreState>;
    return normalizeState(parsed);
  } catch {
    return DEFAULT_STATE;
  }
}

export function useStudyStore() {
  const [state, setState] = useState<StudyStoreState>(loadInitialState);

  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageError(null);
    } catch {
      setStorageError('Browser storage is full or restricted. Please export a JSON backup.');
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', state.theme === 'dark' ? '#12151a' : '#eee9e0');
    }
  }, [state.theme]);

  const rateCard = useCallback((cardId: string, rating: CardRating) => {
    setState((prev) => {
      const now = new Date();
      const today = getLocalDateIso(now);
      const { nextStreak, wasSameDay } = computeNextStreak(prev, today);
      const prevEntry = prev.dailyActivity[today] ?? {
        date: today,
        questionsAttempted: 0,
        questionsCorrect: 0,
        cardsReviewed: 0,
      };

      return {
        ...prev,
        cardRatings: {
          ...prev.cardRatings,
          [cardId]: rating,
        },
        cardSrs: {
          ...prev.cardSrs,
          [cardId]: computeNextCardSrs(prev.cardSrs[cardId], rating, now),
        },
        dailyActivity: {
          ...prev.dailyActivity,
          [today]: {
            ...prevEntry,
            cardsReviewed: prevEntry.cardsReviewed + 1,
          },
        },
        reviewedToday: wasSameDay ? prev.reviewedToday + 1 : 1,
        lastStudyDate: today,
        streakDays: nextStreak,
      };
    });
  }, []);

  const clearCardRating = useCallback((cardId: string) => {
    setState((prev) => {
      const next = { ...prev.cardRatings };
      const nextSrs = { ...prev.cardSrs };
      delete next[cardId];
      delete nextSrs[cardId];
      return { ...prev, cardRatings: next, cardSrs: nextSrs };
    });
  }, []);

  const toggleFaqSolved = useCallback((faqId: string, solved?: boolean) => {
    setState((prev) => {
      const nextSolvedVal = solved !== undefined ? solved : !prev.solvedFaqs[faqId];
      const now = new Date();
      const today = getLocalDateIso(now);
      const nextSrs = { ...prev.questionSrs };
      if (nextSolvedVal && !prev.questionSrs[faqId]) {
        nextSrs[faqId] = computeNextQuestionSrs(undefined, true, now);
      }
      return {
        ...prev,
        solvedFaqs: {
          ...prev.solvedFaqs,
          [faqId]: nextSolvedVal,
        },
        questionSrs: nextSrs,
        lastStudyDate: nextSolvedVal ? today : prev.lastStudyDate,
      };
    });
  }, []);

  const recordQuestionAttempt = useCallback((faq: FrequentQuestion, selectedOptionIndex: number) => {
    const isCorrect =
      faq.correctOptionIndex !== undefined && selectedOptionIndex === faq.correctOptionIndex;
    const now = new Date();
    const nowIso = now.toISOString();
    const today = getLocalDateIso(now);

    setState((prev) => {
      const existing = prev.questionAttempts[faq.id];
      const { nextStreak, wasSameDay } = computeNextStreak(prev, today);
      const nextAttempt: QuestionAttempt = {
        questionId: faq.id,
        chapterId: faq.chapterId,
        subject: faq.subject,
        topic: faq.topic,
        selectedOptionIndex,
        isCorrect,
        attemptsCount: (existing?.attemptsCount ?? 0) + 1,
        wrongCount: (existing?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
        lastAttemptAt: nowIso,
        resolved: isCorrect,
      };

      const prevEntry = prev.dailyActivity[today] ?? {
        date: today,
        questionsAttempted: 0,
        questionsCorrect: 0,
        cardsReviewed: 0,
      };

      const nextSolved = isCorrect
        ? { ...prev.solvedFaqs, [faq.id]: true }
        : prev.solvedFaqs;

      return {
        ...prev,
        questionAttempts: {
          ...prev.questionAttempts,
          [faq.id]: nextAttempt,
        },
        questionSrs: {
          ...prev.questionSrs,
          [faq.id]: computeNextQuestionSrs(prev.questionSrs[faq.id], isCorrect, now),
        },
        dailyActivity: {
          ...prev.dailyActivity,
          [today]: {
            ...prevEntry,
            questionsAttempted: prevEntry.questionsAttempted + 1,
            questionsCorrect: prevEntry.questionsCorrect + (isCorrect ? 1 : 0),
          },
        },
        reviewedToday: wasSameDay ? prev.reviewedToday + 1 : 1,
        lastStudyDate: today,
        streakDays: nextStreak,
        solvedFaqs: nextSolved,
      };
    });
  }, []);

  const clearQuestionAttempt = useCallback((questionId: string) => {
    setState((prev) => {
      const next = { ...prev.questionAttempts };
      const nextSrs = { ...prev.questionSrs };
      delete next[questionId];
      delete nextSrs[questionId];
      return { ...prev, questionAttempts: next, questionSrs: nextSrs };
    });
  }, []);

  const toggleQuestionFlag = useCallback((faqId: string, flag: 'difficult' | 'important') => {
    setState((prev) => {
      const current = prev.questionFlags[faqId] ?? {};
      const nextFlags = {
        ...current,
        [flag]: !current[flag],
      };
      const updatedMap = { ...prev.questionFlags };
      if (!nextFlags.difficult && !nextFlags.important) {
        delete updatedMap[faqId];
      } else {
        updatedMap[faqId] = nextFlags;
      }
      return {
        ...prev,
        questionFlags: updatedMap,
      };
    });
  }, []);

  const saveQuestionNote = useCallback((faqId: string, note: string) => {
    setState((prev) => {
      const trimmed = note.trim();
      const nextNotes = { ...prev.questionNotes };
      if (!trimmed) {
        delete nextNotes[faqId];
      } else {
        nextNotes[faqId] = note;
      }
      return {
        ...prev,
        questionNotes: nextNotes,
      };
    });
  }, []);

  const saveMistakeEntry = useCallback(
    (payload: {
      questionId: string;
      chapterId: string;
      subject: SubjectId;
      topic: string;
      category: MistakeCategory;
      whyWrong: string;
      correctApproach: string;
      resolved?: boolean;
    }) => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const existing = prev.mistakeEntries[payload.questionId];
        const entry: MistakeEntry = {
          questionId: payload.questionId,
          chapterId: payload.chapterId,
          subject: payload.subject,
          topic: payload.topic,
          category: payload.category,
          whyWrong: payload.whyWrong.trim(),
          correctApproach: payload.correctApproach.trim(),
          resolved: payload.resolved ?? existing?.resolved ?? false,
          savedAt: existing?.savedAt ?? nowIso,
          updatedAt: nowIso,
          lastRevisedAt: existing?.lastRevisedAt,
          revisionCount: existing?.revisionCount ?? 0,
        };
        return {
          ...prev,
          mistakeEntries: {
            ...prev.mistakeEntries,
            [payload.questionId]: entry,
          },
        };
      });
    },
    []
  );

  const toggleMistakeResolved = useCallback((questionId: string, resolved?: boolean) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const existing = prev.mistakeEntries[questionId];
      if (!existing) return prev;
      const nextResolved = resolved !== undefined ? resolved : !existing.resolved;
      return {
        ...prev,
        mistakeEntries: {
          ...prev.mistakeEntries,
          [questionId]: {
            ...existing,
            resolved: nextResolved,
            updatedAt: nowIso,
            lastRevisedAt: nextResolved ? nowIso : existing.lastRevisedAt,
          },
        },
      };
    });
  }, []);

  const markMistakeRevised = useCallback((questionId: string, markResolved = false) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const existing = prev.mistakeEntries[questionId];
      if (!existing) return prev;
      return {
        ...prev,
        mistakeEntries: {
          ...prev.mistakeEntries,
          [questionId]: {
            ...existing,
            resolved: markResolved ? true : existing.resolved,
            lastRevisedAt: nowIso,
            updatedAt: nowIso,
            revisionCount: (existing.revisionCount ?? 0) + 1,
          },
        },
      };
    });
  }, []);

  const deleteMistakeEntry = useCallback((questionId: string) => {
    setState((prev) => {
      const next = { ...prev.mistakeEntries };
      delete next[questionId];
      return {
        ...prev,
        mistakeEntries: next,
      };
    });
  }, []);

  const toggleBookmarkFormula = useCallback((formulaId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedFormulas.includes(formulaId);
      return {
        ...prev,
        bookmarkedFormulas: exists
          ? prev.bookmarkedFormulas.filter((id) => id !== formulaId)
          : [...prev.bookmarkedFormulas, formulaId],
      };
    });
  }, []);

  const toggleChapterStage = useCallback((chapterId: string, stage: ChapterStageKey) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const existing = prev.chapterProgress[chapterId] ?? { stages: {}, updatedAt: nowIso };
      const nextVal = !existing.stages[stage];
      const nextStages = {
        ...existing.stages,
        [stage]: nextVal,
      };
      // If a stage is unchecked, remove confirmed completion (never auto-mark complete!)
      const nextConfirmed = nextVal ? existing.confirmedComplete : false;
      return {
        ...prev,
        chapterProgress: {
          ...prev.chapterProgress,
          [chapterId]: {
            ...existing,
            stages: nextStages,
            confirmedComplete: nextConfirmed,
            confirmedAt: nextConfirmed ? existing.confirmedAt : undefined,
            updatedAt: nowIso,
          },
        },
      };
    });
  }, []);

  const setChapterConfirmedComplete = useCallback((chapterId: string, confirmed: boolean) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const existing = prev.chapterProgress[chapterId] ?? { stages: {}, updatedAt: nowIso };
      return {
        ...prev,
        chapterProgress: {
          ...prev.chapterProgress,
          [chapterId]: {
            ...existing,
            confirmedComplete: confirmed,
            confirmedAt: confirmed ? nowIso : undefined,
            updatedAt: nowIso,
          },
        },
      };
    });
  }, []);

  const resetChapterProgress = useCallback((chapterId: string) => {
    setState((prev) => {
      const next = { ...prev.chapterProgress };
      delete next[chapterId];
      return {
        ...prev,
        chapterProgress: next,
      };
    });
  }, []);

  const recordRecentChapter = useCallback((chapterId: string) => {
    setState((prev) => {
      const deduped = [chapterId, ...prev.recentChapterIds.filter((id) => id !== chapterId)].slice(
        0,
        6
      );
      if (
        prev.recentChapterIds.length === deduped.length &&
        prev.recentChapterIds.every((id, idx) => id === deduped[idx])
      ) {
        return prev;
      }
      return {
        ...prev,
        recentChapterIds: deduped,
      };
    });
  }, []);

  const setDailyTarget = useCallback((target: number) => {
    const safe = Math.max(5, Math.min(100, Math.round(target)));
    setState((prev) => ({ ...prev, dailyTarget: safe }));
  }, []);

  const toggleBookmarkCard = useCallback((cardId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedCards.includes(cardId);
      return {
        ...prev,
        bookmarkedCards: exists
          ? prev.bookmarkedCards.filter((id) => id !== cardId)
          : [...prev.bookmarkedCards, cardId],
      };
    });
  }, []);

  const toggleBookmarkFaq = useCallback((faqId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedFaqs.includes(faqId);
      return {
        ...prev,
        bookmarkedFaqs: exists
          ? prev.bookmarkedFaqs.filter((id) => id !== faqId)
          : [...prev.bookmarkedFaqs, faqId],
      };
    });
  }, []);

  const toggleBookmarkChapter = useCallback((chapterId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedChapters.includes(chapterId);
      return {
        ...prev,
        bookmarkedChapters: exists
          ? prev.bookmarkedChapters.filter((id) => id !== chapterId)
          : [...prev.bookmarkedChapters, chapterId],
      };
    });
  }, []);

  const addCustomCard = useCallback(
    (payload: {
      chapterId: string;
      subject: SubjectId;
      topic: string;
      front: string;
      formula?: string;
      back: string;
      hint?: string;
      tag?: Flashcard['tag'];
    }) => {
      const newCard: Flashcard = {
        id: `custom-fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        chapterId: payload.chapterId,
        subject: payload.subject,
        topic: payload.topic.trim() || 'Personal Note',
        front: payload.front.trim(),
        formula: payload.formula?.trim() || undefined,
        back: payload.back.trim(),
        hint: payload.hint?.trim() || undefined,
        tag: payload.tag || 'Concept',
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        customCards: [newCard, ...prev.customCards],
      }));
      return newCard;
    },
    []
  );

  const deleteCustomCard = useCallback((cardId: string) => {
    setState((prev) => {
      const nextRatings = { ...prev.cardRatings };
      const nextSrs = { ...prev.cardSrs };
      delete nextRatings[cardId];
      delete nextSrs[cardId];
      return {
        ...prev,
        customCards: prev.customCards.filter((c) => c.id !== cardId),
        bookmarkedCards: prev.bookmarkedCards.filter((id) => id !== cardId),
        cardRatings: nextRatings,
        cardSrs: nextSrs,
      };
    });
  }, []);

  const saveCustomNote = useCallback(
    (payload: {
      id?: string;
      chapterId: string;
      subject: SubjectId;
      title: string;
      content: string;
    }) => {
      const now = new Date().toISOString();
      setState((prev) => {
        if (payload.id) {
          return {
            ...prev,
            customNotes: prev.customNotes.map((n) =>
              n.id === payload.id
                ? { ...n, title: payload.title.trim(), content: payload.content.trim(), updatedAt: now }
                : n
            ),
          };
        }
        const created: CustomNote = {
          id: `custom-note-${Date.now()}`,
          chapterId: payload.chapterId,
          subject: payload.subject,
          title: payload.title.trim() || 'Quick Note',
          content: payload.content.trim(),
          updatedAt: now,
        };
        return {
          ...prev,
          customNotes: [created, ...prev.customNotes],
        };
      });
    },
    []
  );

  const deleteCustomNote = useCallback((noteId: string) => {
    setState((prev) => ({
      ...prev,
      customNotes: prev.customNotes.filter((n) => n.id !== noteId),
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const addCustomPyq = useCallback(
    (payload: Omit<FrequentQuestion, 'id' | 'isCustom' | 'isPyq'>) => {
      const track = payload.examTrack ?? 'main';
      const fallbackBand = track === 'advanced' ? 'Classic' : '2024–2026';
      const created: FrequentQuestion = {
        ...payload,
        id: `custom-pyq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        examTrack: track,
        yearBand: payload.yearBand ?? fallbackBand,
        yearLabel: payload.yearLabel?.trim() || (track === 'advanced' ? 'Adv Archive' : 'Custom'),
        topic: payload.topic.trim() || 'PYQ',
        question: payload.question.trim(),
        answer: payload.answer.trim(),
        hint: payload.hint?.trim() || 'Break the problem into known chapter identities.',
        solution:
          payload.solution && payload.solution.length > 0
            ? payload.solution
            : [`Final answer: ${payload.answer.trim()}`],
        commonTrap:
          payload.commonTrap?.trim() || 'Double-check units, signs, and boundary conditions.',
        isPyq: true,
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        customPyqs: [created, ...prev.customPyqs],
      }));
      return created;
    },
    []
  );

  const deleteCustomPyq = useCallback((pyqId: string) => {
    setState((prev) => {
      const nextAttempts = { ...prev.questionAttempts };
      const nextSrs = { ...prev.questionSrs };
      const nextFlags = { ...prev.questionFlags };
      const nextNotes = { ...prev.questionNotes };
      const nextMistakes = { ...prev.mistakeEntries };
      delete nextAttempts[pyqId];
      delete nextSrs[pyqId];
      delete nextFlags[pyqId];
      delete nextNotes[pyqId];
      delete nextMistakes[pyqId];
      return {
        ...prev,
        customPyqs: prev.customPyqs.filter((q) => q.id !== pyqId),
        bookmarkedFaqs: prev.bookmarkedFaqs.filter((id) => id !== pyqId),
        questionAttempts: nextAttempts,
        questionSrs: nextSrs,
        questionFlags: nextFlags,
        questionNotes: nextNotes,
        mistakeEntries: nextMistakes,
      };
    });
  }, []);

  const exportStudyData = useCallback((): string => {
    return JSON.stringify(
      {
        app: 'Sutra — Fast JEE Revision',
        version: 3,
        exportedAt: new Date().toISOString(),
        data: state,
      },
      null,
      2
    );
  }, [state]);

  const importStudyData = useCallback((rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson);
      const payload = (parsed && typeof parsed === 'object' && 'data' in parsed ? parsed.data : parsed) as Partial<StudyStoreState>;
      if (!payload || typeof payload !== 'object') {
        return { ok: false, error: 'Invalid backup file format.' };
      }
      setState(normalizeState(payload));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not read JSON backup file.' };
    }
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      customCards: prev.customCards,
      customNotes: prev.customNotes,
      customPyqs: prev.customPyqs,
      dailyTarget: prev.dailyTarget,
      theme: prev.theme,
    }));
  }, []);

  return {
    state,
    storageError,
    rateCard,
    clearCardRating,
    toggleFaqSolved,
    recordQuestionAttempt,
    clearQuestionAttempt,
    toggleQuestionFlag,
    saveQuestionNote,
    saveMistakeEntry,
    toggleMistakeResolved,
    markMistakeRevised,
    deleteMistakeEntry,
    toggleBookmarkFormula,
    toggleChapterStage,
    setChapterConfirmedComplete,
    resetChapterProgress,
    recordRecentChapter,
    setDailyTarget,
    toggleBookmarkCard,
    toggleBookmarkFaq,
    toggleBookmarkChapter,
    addCustomCard,
    deleteCustomCard,
    saveCustomNote,
    deleteCustomNote,
    addCustomPyq,
    deleteCustomPyq,
    exportStudyData,
    importStudyData,
    toggleTheme,
    resetProgress,
  };
}
