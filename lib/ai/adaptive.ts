import type {
  AppState,
  DailyMission,
  DailyMissionItem,
  SubjectId,
} from '@/types';
import {
  SUBJECT_META,
  getTodayISO,
  getWeakestTopics,
  getPreparationDay,
} from '@/lib/utils';

export function buildAdaptiveDailyMission(state: AppState): DailyMission {
  const today = getTodayISO();
  const prepDay = getPreparationDay(state.preferences.startDate);
  const dailyMinutes = Math.max(60, Math.round(state.preferences.dailyStudyHours * 60));
  const weakTopics = getWeakestTopics(state.attempts, 3);
  const dueRevisions = state.revisionItems.filter(
    (r) => !r.completed && r.dueDate <= today
  );

  // Determine focus subjects based on day phase and weaknesses
  const primaryWeak = weakTopics[0];
  const secondaryWeak = weakTopics[1];

  const items: DailyMissionItem[] = [];

  // 1. Weakest subject / core quantitative
  const mathMinutes = Math.round(dailyMinutes * 0.25);
  items.push({
    id: `mission-math-${today}`,
    title:
      primaryWeak?.subject === 'mathematics'
        ? `Mathematics – ${primaryWeak.topic} Drills`
        : 'Mathematics – Concept & Timed Practice',
    subject: 'Mathematics',
    targetDescription: `${Math.max(15, Math.round(mathMinutes * 0.6))} targeted MCQs focusing on accuracy & speed`,
    estimatedMinutes: mathMinutes,
    completed: false,
    href: '/study-arena?subject=mathematics',
  });

  // 2. Physics / Weakest STEM
  const physicsMinutes = Math.round(dailyMinutes * 0.22);
  items.push({
    id: `mission-phy-${today}`,
    title:
      secondaryWeak?.subject === 'physics'
        ? `Physics – ${secondaryWeak.topic} Recovery`
        : 'Physics – Formula & Numerical Revision',
    subject: 'Physics',
    targetDescription: 'Revise key derivations + solve 15 exam-pattern problems',
    estimatedMinutes: physicsMinutes,
    completed: false,
    href: '/study-arena?subject=physics',
  });

  // 3. English / Verbal
  const engMinutes = Math.max(20, Math.round(dailyMinutes * 0.12));
  items.push({
    id: `mission-eng-${today}`,
    title: 'English – Grammar & Vocabulary Sprint',
    subject: 'English',
    targetDescription: '20 vocabulary / error-detection questions',
    estimatedMinutes: engMinutes,
    completed: false,
    href: '/pyq?subject=english',
  });

  // 4. GK / Reasoning / Chemistry rotation
  const rotSubject: SubjectId =
    prepDay % 3 === 0 ? 'chemistry' : prepDay % 2 === 0 ? 'gk_reasoning' : 'chemistry';
  const rotMinutes = Math.max(20, Math.round(dailyMinutes * 0.13));
  items.push({
    id: `mission-rot-${today}`,
    title: `${SUBJECT_META[rotSubject].label} – Core Drill`,
    subject: SUBJECT_META[rotSubject].label,
    targetDescription: '15 high-yield MCQs with mistake logging',
    estimatedMinutes: rotMinutes,
    completed: false,
    href: `/study-arena?subject=${rotSubject}`,
  });

  // 5. Maritime Awareness
  const marMinutes = Math.max(15, Math.round(dailyMinutes * 0.1));
  items.push({
    id: `mission-mar-${today}`,
    title: 'Maritime Awareness – Shipping & IMO',
    subject: 'Maritime',
    targetDescription: '15 flashcards (straits, ports & conventions) + daily quiz',
    estimatedMinutes: marMinutes,
    completed: false,
    href: '/flashcards',
  });

  // 6. Interview Prep
  const intMinutes = Math.max(15, Math.round(dailyMinutes * 0.08));
  items.push({
    id: `mission-int-${today}`,
    title: 'Interview Academy – Spoken Drill',
    subject: 'Interview',
    targetDescription: 'Answer 1 DNS sponsorship prompt aloud & review feedback',
    estimatedMinutes: intMinutes,
    completed: false,
    href: '/interview',
  });

  // 7. Spaced Revision / Mistake Notebook
  const revMinutes = Math.max(15, dailyMinutes - items.reduce((s, i) => s + i.estimatedMinutes, 0));
  items.push({
    id: `mission-rev-${today}`,
    title:
      dueRevisions.length > 0
        ? `Spaced Revision – ${dueRevisions.length} Due Topic${dueRevisions.length > 1 ? 's' : ''}`
        : 'Revision Centre – Mistake Notebook',
    subject: 'Revision',
    targetDescription:
      state.mistakes.filter((m) => !m.resolved).length > 0
        ? `Retry ${Math.min(10, state.mistakes.filter((m) => !m.resolved).length)} unresolved wrong questions`
        : 'Review formulas & key takeaways from yesterday',
    estimatedMinutes: revMinutes,
    completed: false,
    href: '/revision',
  });

  const rationaleParts: string[] = [];
  if (weakTopics.length > 0) {
    rationaleParts.push(
      `Prioritising weak areas (${weakTopics.map((w) => w.topic).join(', ')})`
    );
  } else {
    rationaleParts.push(`Balanced Day ${prepDay} foundation workload`);
  }
  if (dueRevisions.length > 0) {
    rationaleParts.push(`${dueRevisions.length} spaced-repetition item(s) due today`);
  }
  rationaleParts.push(
    `scaled cleanly to your ${state.preferences.dailyStudyHours}h daily target.`
  );

  return {
    date: today,
    generatedBy: 'adaptive_engine',
    rationale: rationaleParts.join(' · '),
    items,
  };
}
