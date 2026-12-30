import type { AppState, DocumentItem, Question, RevisionItem } from '@/types';
import { addDaysISO, getTodayISO } from '@/lib/utils';

export const APP_STATE_KEY = 'dns_command_centre_state_v1';
export const AI_QUESTIONS_KEY = 'dns_command_centre_ai_questions_v1';

export const DEFAULT_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-10th',
    name: 'Class 10 Marksheet & Passing Certificate',
    category: 'academic',
    required: true,
    status: 'available',
    notes: 'Verify name & DOB match Passport and Aadhaar exactly.',
  },
  {
    id: 'doc-12th',
    name: 'Class 12 Marksheet (PCM ≥ 60%, English ≥ 50%)',
    category: 'academic',
    required: true,
    status: 'available',
    notes: 'Verify latest IMU & company-specific PCM aggregate criteria.',
  },
  {
    id: 'doc-passport',
    name: 'Valid Indian Passport',
    category: 'identity',
    required: true,
    status: 'pending',
    notes: 'Mandatory for CDC, visas, and joining ships. Apply early if not held.',
  },
  {
    id: 'doc-aadhaar',
    name: 'Aadhaar Card (where required)',
    category: 'identity',
    required: true,
    status: 'available',
    notes: 'Keep updated mobile number linked for e-KYC.',
  },
  {
    id: 'doc-photo',
    name: 'Passport-size Photographs (White Background)',
    category: 'identity',
    required: true,
    status: 'available',
    notes: 'Digital copy + 10 physical prints.',
  },
  {
    id: 'doc-sign',
    name: 'Scanned Signature',
    category: 'identity',
    required: true,
    status: 'available',
    notes: 'Black ink on plain white paper, clear resolution.',
  },
  {
    id: 'doc-imucet',
    name: 'IMU CET Admit Card & Scorecard',
    category: 'exam_sponsorship',
    required: true,
    status: 'pending',
    notes: 'Required for IMU counselling & sponsorship verification.',
  },
  {
    id: 'doc-sponsor',
    name: 'Company Sponsorship Letter / Offer',
    category: 'exam_sponsorship',
    required: true,
    status: 'pending',
    notes: 'Issued upon clearing Synergy Marine / sponsoring company selection.',
  },
  {
    id: 'doc-medical',
    name: 'DG Shipping Approved Medical Certificate (Form / ILO)',
    category: 'medical',
    required: true,
    status: 'pending',
    notes: 'Must be issued strictly by a DG Shipping-approved medical examiner.',
  },
  {
    id: 'doc-vision',
    name: 'Ophthalmologist Vision & Colour Vision Report (Ishihara)',
    category: 'medical',
    required: true,
    status: 'pending',
    notes: 'Pre-check unaided visual acuity & colour perception before official exam.',
  },
  {
    id: 'doc-indos',
    name: 'INDoS Number (post-admission)',
    category: 'exam_sponsorship',
    required: false,
    status: 'not_applicable',
    notes: 'Generated through your training institute upon DNS admission.',
  },
  {
    id: 'doc-category',
    name: 'Category / EWS Certificate (if applicable)',
    category: 'identity',
    required: false,
    status: 'not_applicable',
    notes: 'Check current official IMU brochure for validity format.',
  },
];

export function createInitialAppState(): AppState {
  const today = getTodayISO();
  const targetDate = addDaysISO(today, 120);

  const initialRevisions: RevisionItem[] = [
    {
      id: 'rev-1',
      title: 'Laws of Motion & Friction',
      subject: 'physics',
      topic: 'Laws of Motion',
      stageDay: 1,
      dueDate: today,
      completed: false,
      notes: 'Review free-body diagrams & inclined plane components.',
    },
    {
      id: 'rev-2',
      title: 'Quadratic Equations & Roots',
      subject: 'mathematics',
      topic: 'Quadratic Equations',
      stageDay: 3,
      dueDate: today,
      completed: false,
      notes: 'Discriminant conditions and Vieta formulas.',
    },
    {
      id: 'rev-3',
      title: 'IMO, SOLAS & MARPOL Conventions',
      subject: 'maritime',
      topic: 'International Maritime Organisations',
      stageDay: 1,
      dueDate: addDaysISO(today, 1),
      completed: false,
      notes: 'Memorise key MARPOL Annexes I–VI.',
    },
  ];

  // Seed a realistic 5-day streak for immediate dashboard clarity
  const studyMinutesByDate: Record<string, number> = {
    [addDaysISO(today, -4)]: 180,
    [addDaysISO(today, -3)]: 210,
    [addDaysISO(today, -2)]: 195,
    [addDaysISO(today, -1)]: 240,
    [today]: 95,
  };

  return {
    preferences: {
      candidateName: 'Cadet Aspirant',
      targetExamDate: targetDate,
      startDate: addDaysISO(today, -4),
      dailyStudyHours: 4,
      theme: 'dark',
      targetCompanies: ['Synergy Marine Group', 'Anglo-Eastern', 'Great Eastern'],
      notificationsEnabled: false,
    },
    attempts: [],
    mistakes: [],
    bookmarks: [],
    topicMastery: {
      'mathematics:Algebra': 'practising',
      'mathematics:Trigonometry': 'learning',
      'physics:Units and Measurements': 'mastered',
      'physics:Laws of Motion': 'needs_revision',
      'chemistry:Atomic Structure': 'learning',
      'english:Grammar': 'practising',
      'maritime:Basic Shipping Knowledge': 'learning',
      'maritime:Maritime Geography': 'practising',
    },
    mockResults: [],
    roadmapProgress: {
      1: { 'd1-t1': true, 'd1-t2': true, 'd1-t3': true },
      2: { 'd2-t1': true, 'd2-t2': true },
      3: { 'd3-t1': true },
    },
    roadmapCustomTasks: {},
    dailyMission: null,
    flashcardProgress: {},
    revisionItems: initialRevisions,
    interviewSessions: [],
    documents: DEFAULT_DOCUMENTS,
    medical: {
      heightCm: 174,
      weightKg: 66,
      rightEyeVision: '6/6',
      leftEyeVision: '6/6',
      ishiharaPracticeScore: null,
      ishiharaTotalPlates: 8,
    },
    mentorHistory: [
      {
        id: 'mentor-welcome',
        role: 'assistant',
        content:
          'Welcome to **DNS Command Centre**. I am your personal IMU CET & DNS Sponsorship mentor. Ask me to explain a concept from zero, quiz you on a weak topic, build a revision plan, or evaluate a mock interview answer.',
        createdAt: new Date().toISOString(),
      },
    ],
    studyMinutesByDate,
    lastSyncedAt: null,
  };
}

export function loadLocalAppState(): AppState {
  if (typeof window === 'undefined') return createInitialAppState();
  try {
    const raw = window.localStorage.getItem(APP_STATE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const initial = createInitialAppState();
    return {
      ...initial,
      ...parsed,
      preferences: { ...initial.preferences, ...(parsed.preferences ?? {}) },
      medical: { ...initial.medical, ...(parsed.medical ?? {}) },
      documents:
        Array.isArray(parsed.documents) && parsed.documents.length > 0
          ? parsed.documents
          : initial.documents,
      revisionItems:
        Array.isArray(parsed.revisionItems) && parsed.revisionItems.length > 0
          ? parsed.revisionItems
          : initial.revisionItems,
      mentorHistory:
        Array.isArray(parsed.mentorHistory) && parsed.mentorHistory.length > 0
          ? parsed.mentorHistory
          : initial.mentorHistory,
    };
  } catch {
    return createInitialAppState();
  }
}

export function saveLocalAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Could not persist app state locally:', e);
  }
}

export function loadStoredAIQuestions(): Question[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(AI_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredAIQuestions(questions: Question[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AI_QUESTIONS_KEY, JSON.stringify(questions));
  } catch (e) {
    console.warn('Could not save AI questions locally:', e);
  }
}
