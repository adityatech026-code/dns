'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  AppState,
  DailyMission,
  DocumentStatus,
  InterviewSessionRecord,
  MedicalProfile,
  MentorMessage,
  MockTestResult,
  Question,
  QuestionAttempt,
  RevisionItem,
  RoadmapTask,
  SubjectId,
  TopicMasteryStatus,
  UserPreferences,
} from '@/types';
import {
  createInitialAppState,
  loadLocalAppState,
  loadStoredAIQuestions,
  saveLocalAppState,
  saveStoredAIQuestions,
} from '@/lib/storage';
import { addDaysISO, getNextSpacedInterval, getTodayISO } from '@/lib/utils';
import { buildAdaptiveDailyMission } from '@/lib/ai/adaptive';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

interface AppStateContextValue {
  state: AppState;
  aiQuestions: Question[];
  hydrated: boolean;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  toggleTheme: () => void;
  recordAttempt: (
    question: Question,
    selectedAnswer: number,
    timeSpentSec: number,
    mode?: QuestionAttempt['mode']
  ) => void;
  toggleBookmark: (questionId: string) => void;
  resolveMistake: (questionId: string) => void;
  setTopicMastery: (subject: SubjectId, topic: string, status: TopicMasteryStatus) => void;
  addMockResult: (result: MockTestResult) => void;
  toggleRoadmapTask: (day: number, taskId: string) => void;
  addCustomRoadmapTask: (day: number, task: RoadmapTask) => void;
  setDailyMission: (mission: DailyMission) => void;
  toggleMissionItem: (itemId: string) => void;
  reviewFlashcard: (cardId: string, quality: 'again' | 'good' | 'easy') => void;
  addRevisionItem: (item: Omit<RevisionItem, 'id' | 'completed'>) => void;
  completeRevisionItem: (id: string) => void;
  deleteRevisionItem: (id: string) => void;
  addInterviewSession: (session: InterviewSessionRecord) => void;
  updateDocumentStatus: (docId: string, status: DocumentStatus, notes?: string) => void;
  updateMedical: (patch: Partial<MedicalProfile>) => void;
  addMentorMessage: (role: 'user' | 'assistant', content: string) => void;
  clearMentorHistory: () => void;
  addAIQuestions: (questions: Question[]) => void;
  logStudyMinutes: (minutes: number) => void;
  syncWithSupabase: () => Promise<{ ok: boolean; message: string }>;
  resetAllData: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createInitialAppState());
  const [aiQuestions, setAIQuestions] = useState<Question[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const loaded = loadLocalAppState();
    const today = getTodayISO();
    if (!loaded.dailyMission || loaded.dailyMission.date !== today) {
      loaded.dailyMission = buildAdaptiveDailyMission(loaded);
    }
    setState(loaded);
    setAIQuestions(loadStoredAIQuestions());
    setHydrated(true);
  }, []);

  // Apply theme class to document element
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [state.preferences.theme, hydrated]);

  // Persist to localStorage on change
  useEffect(() => {
    if (!hydrated) return;
    saveLocalAppState(state);
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveStoredAIQuestions(aiQuestions);
  }, [aiQuestions, hydrated]);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const recordAttempt = useCallback(
    (
      question: Question,
      selectedAnswer: number,
      timeSpentSec: number,
      mode: QuestionAttempt['mode'] = 'practice'
    ) => {
      const isCorrect = selectedAnswer === question.correctAnswer;
      const now = new Date().toISOString();
      const today = getTodayISO();

      setState((prev) => {
        const attempt: QuestionAttempt = {
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          questionId: question.id,
          subject: question.subject,
          topic: question.topic,
          selectedAnswer,
          correctAnswer: question.correctAnswer,
          isCorrect,
          timeSpentSec,
          attemptedAt: now,
          mode,
        };

        let nextMistakes = [...prev.mistakes];
        if (!isCorrect) {
          const existingIdx = nextMistakes.findIndex(
            (m) => m.question.id === question.id
          );
          if (existingIdx >= 0) {
            nextMistakes[existingIdx] = {
              ...nextMistakes[existingIdx],
              selectedAnswer,
              attemptedAt: now,
              retriedCount: nextMistakes[existingIdx].retriedCount + 1,
              resolved: false,
            };
          } else {
            nextMistakes.unshift({
              id: `mst-${Date.now()}`,
              question,
              selectedAnswer,
              attemptedAt: now,
              retriedCount: 0,
              resolved: false,
            });
          }
        } else {
          // Mark existing mistake as resolved if retried correctly
          nextMistakes = nextMistakes.map((m) =>
            m.question.id === question.id ? { ...m, resolved: true } : m
          );
        }

        const key = `${question.subject}:${question.topic}`;
        const prevMastery = prev.topicMastery[key];
        const nextMastery = { ...prev.topicMastery };
        if (!isCorrect) {
          nextMastery[key] = 'needs_revision';
        } else if (!prevMastery || prevMastery === 'not_started' || prevMastery === 'learning') {
          nextMastery[key] = 'practising';
        }

        const minutesAdded = Math.max(1, Math.round(timeSpentSec / 60));
        return {
          ...prev,
          attempts: [attempt, ...prev.attempts].slice(0, 1000),
          mistakes: nextMistakes,
          topicMastery: nextMastery,
          studyMinutesByDate: {
            ...prev.studyMinutesByDate,
            [today]: (prev.studyMinutesByDate[today] ?? 0) + minutesAdded,
          },
        };
      });
    },
    []
  );

  const toggleBookmark = useCallback((questionId: string) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(questionId);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== questionId)
          : [questionId, ...prev.bookmarks],
      };
    });
  }, []);

  const resolveMistake = useCallback((questionId: string) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) =>
        m.question.id === questionId ? { ...m, resolved: true } : m
      ),
    }));
  }, []);

  const setTopicMastery = useCallback(
    (subject: SubjectId, topic: string, status: TopicMasteryStatus) => {
      setState((prev) => ({
        ...prev,
        topicMastery: {
          ...prev.topicMastery,
          [`${subject}:${topic}`]: status,
        },
      }));
    },
    []
  );

  const addMockResult = useCallback((result: MockTestResult) => {
    const today = getTodayISO();
    setState((prev) => ({
      ...prev,
      mockResults: [result, ...prev.mockResults],
      studyMinutesByDate: {
        ...prev.studyMinutesByDate,
        [today]: (prev.studyMinutesByDate[today] ?? 0) + result.durationMinutes,
      },
    }));
  }, []);

  const toggleRoadmapTask = useCallback((day: number, taskId: string) => {
    setState((prev) => {
      const dayMap = { ...(prev.roadmapProgress[day] ?? {}) };
      dayMap[taskId] = !dayMap[taskId];
      return {
        ...prev,
        roadmapProgress: {
          ...prev.roadmapProgress,
          [day]: dayMap,
        },
      };
    });
  }, []);

  const addCustomRoadmapTask = useCallback((day: number, task: RoadmapTask) => {
    setState((prev) => ({
      ...prev,
      roadmapCustomTasks: {
        ...prev.roadmapCustomTasks,
        [day]: [...(prev.roadmapCustomTasks[day] ?? []), task],
      },
    }));
  }, []);

  const setDailyMission = useCallback((mission: DailyMission) => {
    setState((prev) => ({ ...prev, dailyMission: mission }));
  }, []);

  const toggleMissionItem = useCallback((itemId: string) => {
    const today = getTodayISO();
    setState((prev) => {
      if (!prev.dailyMission) return prev;
      const items = prev.dailyMission.items.map((i) =>
        i.id === itemId ? { ...i, completed: !i.completed } : i
      );
      const toggled = items.find((i) => i.id === itemId);
      const delta = toggled?.completed ? toggled.estimatedMinutes : -(toggled?.estimatedMinutes ?? 0);
      return {
        ...prev,
        dailyMission: { ...prev.dailyMission, items },
        studyMinutesByDate: {
          ...prev.studyMinutesByDate,
          [today]: Math.max(0, (prev.studyMinutesByDate[today] ?? 0) + delta),
        },
      };
    });
  }, []);

  const reviewFlashcard = useCallback(
    (cardId: string, quality: 'again' | 'good' | 'easy') => {
      const today = getTodayISO();
      const now = new Date().toISOString();
      setState((prev) => {
        const curr = prev.flashcardProgress[cardId] ?? {
          cardId,
          repetitions: 0,
          intervalDays: 1,
          nextReviewDate: today,
          lastReviewedAt: now,
          easeFactor: 2.5,
        };
        let nextInterval = 1;
        let nextReps = curr.repetitions;
        let nextEase = curr.easeFactor;

        if (quality === 'again') {
          nextReps = 0;
          nextInterval = 1;
          nextEase = Math.max(1.3, curr.easeFactor - 0.2);
        } else if (quality === 'good') {
          nextReps = curr.repetitions + 1;
          nextInterval = nextReps === 1 ? 1 : nextReps === 2 ? 3 : Math.round(curr.intervalDays * curr.easeFactor);
        } else {
          nextReps = curr.repetitions + 1;
          nextInterval = nextReps === 1 ? 4 : Math.round(curr.intervalDays * curr.easeFactor * 1.3);
          nextEase = Math.min(3.0, curr.easeFactor + 0.15);
        }

        return {
          ...prev,
          flashcardProgress: {
            ...prev.flashcardProgress,
            [cardId]: {
              cardId,
              repetitions: nextReps,
              intervalDays: nextInterval,
              nextReviewDate: addDaysISO(today, nextInterval),
              lastReviewedAt: now,
              easeFactor: nextEase,
            },
          },
        };
      });
    },
    []
  );

  const addRevisionItem = useCallback(
    (item: Omit<RevisionItem, 'id' | 'completed'>) => {
      setState((prev) => ({
        ...prev,
        revisionItems: [
          {
            ...item,
            id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            completed: false,
          },
          ...prev.revisionItems,
        ],
      }));
    },
    []
  );

  const completeRevisionItem = useCallback((id: string) => {
    const today = getTodayISO();
    setState((prev) => {
      const target = prev.revisionItems.find((r) => r.id === id);
      if (!target) return prev;

      const updated = prev.revisionItems.map((r) =>
        r.id === id ? { ...r, completed: true } : r
      );

      // Schedule next spaced repetition stage automatically
      if (target.stageDay < 30) {
        const nextStage = getNextSpacedInterval(target.stageDay);
        updated.unshift({
          id: `rev-${Date.now()}-next`,
          title: target.title,
          subject: target.subject,
          topic: target.topic,
          stageDay: nextStage,
          dueDate: addDaysISO(today, nextStage),
          completed: false,
          notes: target.notes,
        });
      }

      return { ...prev, revisionItems: updated };
    });
  }, []);

  const deleteRevisionItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      revisionItems: prev.revisionItems.filter((r) => r.id !== id),
    }));
  }, []);

  const addInterviewSession = useCallback((session: InterviewSessionRecord) => {
    setState((prev) => ({
      ...prev,
      interviewSessions: [session, ...prev.interviewSessions],
    }));
  }, []);

  const updateDocumentStatus = useCallback(
    (docId: string, status: DocumentStatus, notes?: string) => {
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((d) =>
          d.id === docId ? { ...d, status, notes: notes ?? d.notes } : d
        ),
      }));
    },
    []
  );

  const updateMedical = useCallback((patch: Partial<MedicalProfile>) => {
    setState((prev) => ({
      ...prev,
      medical: { ...prev.medical, ...patch, lastCheckedAt: new Date().toISOString() },
    }));
  }, []);

  const addMentorMessage = useCallback(
    (role: 'user' | 'assistant', content: string) => {
      const msg: MentorMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        role,
        content,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        mentorHistory: [...prev.mentorHistory, msg].slice(-60),
      }));
    },
    []
  );

  const clearMentorHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      mentorHistory: createInitialAppState().mentorHistory,
    }));
  }, []);

  const addAIQuestions = useCallback((questions: Question[]) => {
    setAIQuestions((prev) => {
      const existing = new Set(prev.map((q) => q.question.toLowerCase().trim()));
      const fresh = questions.filter(
        (q) => !existing.has(q.question.toLowerCase().trim())
      );
      return [...fresh, ...prev];
    });
  }, []);

  const logStudyMinutes = useCallback((minutes: number) => {
    const today = getTodayISO();
    setState((prev) => ({
      ...prev,
      studyMinutesByDate: {
        ...prev.studyMinutesByDate,
        [today]: (prev.studyMinutesByDate[today] ?? 0) + minutes,
      },
    }));
  }, []);

  const syncWithSupabase = useCallback(async () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      return {
        ok: false,
        message: 'Supabase keys are not configured. Running in local Guest Mode.',
      };
    }
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) {
      return {
        ok: false,
        message: 'Sign in with Supabase Auth to sync your progress to the cloud.',
      };
    }
    const { error } = await sb.from('user_app_state').upsert({
      user_id: user.id,
      state,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      return { ok: false, message: `Sync failed: ${error.message}` };
    }
    setState((prev) => ({ ...prev, lastSyncedAt: new Date().toISOString() }));
    return { ok: true, message: 'Synced successfully with Supabase.' };
  }, [state]);

  const resetAllData = useCallback(() => {
    const fresh = createInitialAppState();
    fresh.dailyMission = buildAdaptiveDailyMission(fresh);
    setState(fresh);
    setAIQuestions([]);
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        state,
        aiQuestions,
        hydrated,
        updatePreferences,
        toggleTheme,
        recordAttempt,
        toggleBookmark,
        resolveMistake,
        setTopicMastery,
        addMockResult,
        toggleRoadmapTask,
        addCustomRoadmapTask,
        setDailyMission,
        toggleMissionItem,
        reviewFlashcard,
        addRevisionItem,
        completeRevisionItem,
        deleteRevisionItem,
        addInterviewSession,
        updateDocumentStatus,
        updateMedical,
        addMentorMessage,
        clearMentorHistory,
        addAIQuestions,
        logStudyMinutes,
        syncWithSupabase,
        resetAllData,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
