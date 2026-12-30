import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type {
  AppState,
  SubjectId,
  TopicMasteryStatus,
  QuestionSource,
} from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SUBJECT_META: Record<
  SubjectId,
  { label: string; shortLabel: string; color: string; bgClass: string }
> = {
  mathematics: {
    label: 'Mathematics',
    shortLabel: 'Math',
    color: '#38bdf8',
    bgClass: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  },
  physics: {
    label: 'Physics',
    shortLabel: 'Physics',
    color: '#818cf8',
    bgClass: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  },
  chemistry: {
    label: 'Chemistry',
    shortLabel: 'Chem',
    color: '#34d399',
    bgClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  english: {
    label: 'English',
    shortLabel: 'English',
    color: '#fbbf24',
    bgClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  gk_reasoning: {
    label: 'GK & Reasoning',
    shortLabel: 'GK/Reason',
    color: '#f472b6',
    bgClass: 'bg-pink-500/15 text-pink-400 border-pink-500/30',
  },
  maritime: {
    label: 'Maritime Awareness',
    shortLabel: 'Maritime',
    color: '#22d3ee',
    bgClass: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  },
};

export const SOURCE_META: Record<
  QuestionSource,
  { label: string; badgeClass: string; description: string }
> = {
  verified_pyq: {
    label: 'Verified PYQ',
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    description: 'Verified from official past examination papers',
  },
  memory_based_pyq: {
    label: 'Memory-Based PYQ',
    badgeClass: 'bg-teal-500/15 text-teal-400 border-teal-500/30',
    description: 'Recalled from candidate reports of previous exams',
  },
  official_sample: {
    label: 'Official Sample',
    badgeClass: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    description: 'Published in official IMU / company sample booklets',
  },
  exam_pattern_practice: {
    label: 'Exam-Pattern Practice',
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    description: 'Original practice question modeled on IMU CET / DNS patterns',
  },
  ai_generated: {
    label: 'AI-Generated',
    badgeClass: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    description: 'Freshly synthesized by Gemini AI — never labeled as PYQ',
  },
};

export function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getPreparationDay(startDateISO: string): number {
  const start = new Date(startDateISO);
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  const day = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, Math.min(120, day));
}

export function getDaysRemaining(targetExamDateISO: string): number {
  const target = new Date(targetExamDateISO);
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function calculateStreak(studyMinutesByDate: Record<string, number>): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 120; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if ((studyMinutesByDate[key] ?? 0) > 0) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

export function calculateSubjectAccuracy(
  attempts: AppState['attempts']
): Record<SubjectId, { attempted: number; correct: number; accuracy: number }> {
  const result: Record<
    SubjectId,
    { attempted: number; correct: number; accuracy: number }
  > = {
    mathematics: { attempted: 0, correct: 0, accuracy: 0 },
    physics: { attempted: 0, correct: 0, accuracy: 0 },
    chemistry: { attempted: 0, correct: 0, accuracy: 0 },
    english: { attempted: 0, correct: 0, accuracy: 0 },
    gk_reasoning: { attempted: 0, correct: 0, accuracy: 0 },
    maritime: { attempted: 0, correct: 0, accuracy: 0 },
  };

  for (const a of attempts) {
    if (!result[a.subject]) continue;
    result[a.subject].attempted += 1;
    if (a.isCorrect) result[a.subject].correct += 1;
  }

  (Object.keys(result) as SubjectId[]).forEach((sub) => {
    const { attempted, correct } = result[sub];
    result[sub].accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  });

  return result;
}

export function getWeakestTopics(
  attempts: AppState['attempts'],
  limit = 5
): { subject: SubjectId; topic: string; attempted: number; accuracy: number }[] {
  const map = new Map<
    string,
    { subject: SubjectId; topic: string; attempted: number; correct: number }
  >();

  for (const a of attempts) {
    const key = `${a.subject}::${a.topic}`;
    const curr = map.get(key) ?? {
      subject: a.subject,
      topic: a.topic,
      attempted: 0,
      correct: 0,
    };
    curr.attempted += 1;
    if (a.isCorrect) curr.correct += 1;
    map.set(key, curr);
  }

  return Array.from(map.values())
    .map((item) => ({
      subject: item.subject,
      topic: item.topic,
      attempted: item.attempted,
      accuracy: Math.round((item.correct / item.attempted) * 100),
    }))
    .filter((item) => item.attempted >= 1)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted)
    .slice(0, limit);
}

/**
 * Distinct from website completion percentage:
 * Exam Readiness Score (0-100) weights topic mastery (35%), mock performance (35%),
 * overall accuracy (20%), and study consistency (10%).
 */
export function calculateExamReadiness(state: AppState): {
  readinessScore: number;
  completionPercentage: number;
  tier: 'Early Stage' | 'Building Momentum' | 'Exam Competitive' | 'Selection Ready';
} {
  const masteryValues = Object.values(state.topicMastery);
  const masteredCount = masteryValues.filter((m) => m === 'mastered').length;
  const practisingCount = masteryValues.filter(
    (m) => m === 'practising' || m === 'learning'
  ).length;
  const totalTopicsBaseline = 50;
  const masteryScore = Math.min(
    100,
    Math.round(((masteredCount + practisingCount * 0.4) / totalTopicsBaseline) * 100)
  );

  const avgMock =
    state.mockResults.length > 0
      ? Math.round(
          state.mockResults.reduce((acc, m) => acc + m.accuracy, 0) /
            state.mockResults.length
        )
      : 0;

  const totalAttempts = state.attempts.length;
  const correctAttempts = state.attempts.filter((a) => a.isCorrect).length;
  const overallAccuracy =
    totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  const streak = calculateStreak(state.studyMinutesByDate);
  const consistencyScore = Math.min(100, Math.round((streak / 14) * 100));

  const readinessScore = Math.round(
    masteryScore * 0.35 +
      avgMock * 0.35 +
      overallAccuracy * 0.2 +
      consistencyScore * 0.1
  );

  // Website / Roadmap completion percentage
  const completedTasks = Object.values(state.roadmapProgress).reduce(
    (sum, dayMap) => sum + Object.values(dayMap).filter(Boolean).length,
    0
  );
  const completionPercentage = Math.min(100, Math.round((completedTasks / 360) * 100));

  let tier: 'Early Stage' | 'Building Momentum' | 'Exam Competitive' | 'Selection Ready' =
    'Early Stage';
  if (readinessScore >= 78) tier = 'Selection Ready';
  else if (readinessScore >= 55) tier = 'Exam Competitive';
  else if (readinessScore >= 30) tier = 'Building Momentum';

  return { readinessScore, completionPercentage, tier };
}

export function getNextSpacedInterval(currentStage: 1 | 3 | 7 | 14 | 30): 1 | 3 | 7 | 14 | 30 {
  if (currentStage === 1) return 3;
  if (currentStage === 3) return 7;
  if (currentStage === 7) return 14;
  return 30;
}

export function addDaysISO(dateISO: string, days: number): string {
  const d = new Date(dateISO);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function masteryLabel(status: TopicMasteryStatus): string {
  switch (status) {
    case 'not_started':
      return 'Not Started';
    case 'learning':
      return 'Learning';
    case 'practising':
      return 'Practising';
    case 'needs_revision':
      return 'Needs Revision';
    case 'mastered':
      return 'Mastered';
  }
}
