export type SubjectId =
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'english'
  | 'gk_reasoning'
  | 'maritime';

export type Difficulty = 'easy' | 'moderate' | 'difficult';

export type QuestionSource =
  | 'verified_pyq'
  | 'memory_based_pyq'
  | 'official_sample'
  | 'exam_pattern_practice'
  | 'ai_generated';

export type ExamCategory =
  | 'IMU_CET'
  | 'SYNERGY_DNS'
  | 'COMPANY_SPONSORSHIP'
  | 'GENERAL_APTITUDE';

export type TopicMasteryStatus =
  | 'not_started'
  | 'learning'
  | 'practising'
  | 'needs_revision'
  | 'mastered';

export interface Question {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: number; // 0..3
  explanation: string;
  subject: SubjectId;
  topic: string;
  difficulty: Difficulty;
  source: QuestionSource;
  year?: number;
  examCategory: ExamCategory;
  createdAt?: string;
}

export interface QuestionAttempt {
  id: string;
  questionId: string;
  subject: SubjectId;
  topic: string;
  selectedAnswer: number;
  correctAnswer: number;
  isCorrect: boolean;
  timeSpentSec: number;
  attemptedAt: string;
  mode: 'practice' | 'mock' | 'pyq' | 'revision' | 'ai_challenge';
}

export interface MistakeEntry {
  id: string;
  question: Question;
  selectedAnswer: number;
  attemptedAt: string;
  retriedCount: number;
  resolved: boolean;
}

export interface TopicContent {
  id: string;
  subject: SubjectId;
  name: string;
  description: string;
  keyConcepts: string[];
  formulas: { title: string; expression: string; note?: string }[];
  solvedExamples: {
    problem: string;
    solution: string;
    answer: string;
  }[];
  estimatedMinutes: number;
}

export interface MockTestResult {
  id: string;
  title: string;
  examCategory: ExamCategory;
  durationMinutes: number;
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  score: number;
  maxScore: number;
  accuracy: number;
  avgTimePerQuestionSec: number;
  subjectBreakdown: Record<
    SubjectId,
    { total: number; correct: number; incorrect: number; accuracy: number }
  >;
  weakTopics: string[];
  recommendations: string[];
  completedAt: string;
}

export interface Flashcard {
  id: string;
  deck: 'maritime_geography' | 'shipping_terminology' | 'formulas' | 'vocabulary';
  front: string;
  back: string;
  category: string;
  regionOrTag?: string;
  difficulty: Difficulty;
}

export interface FlashcardProgress {
  cardId: string;
  repetitions: number;
  intervalDays: number;
  nextReviewDate: string; // ISO date
  lastReviewedAt: string;
  easeFactor: number;
}

export type RoadmapPhase = 1 | 2 | 3 | 4;

export interface RoadmapTask {
  id: string;
  title: string;
  subject: SubjectId | 'interview' | 'medical' | 'revision' | 'mock';
  durationMinutes: number;
  completed: boolean;
  type: 'study' | 'practice' | 'mock' | 'revision' | 'interview' | 'maritime';
}

export interface RoadmapDay {
  day: number; // 1..120
  week: number; // 1..16
  phase: RoadmapPhase;
  phaseName: string;
  title: string;
  focusSubjects: SubjectId[];
  tasks: RoadmapTask[];
  isMockDay?: boolean;
  isRevisionDay?: boolean;
  milestone?: string;
  studyHoursTarget: number;
}

export interface DailyMissionItem {
  id: string;
  title: string;
  subject: string;
  targetDescription: string;
  estimatedMinutes: number;
  completed: boolean;
  href: string;
}

export interface DailyMission {
  date: string; // YYYY-MM-DD
  generatedBy: 'gemini' | 'adaptive_engine';
  rationale: string;
  items: DailyMissionItem[];
}

export type InterviewCategory =
  | 'personal'
  | 'technical'
  | 'situational'
  | 'company';

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  question: string;
  keyPoints: string[];
  sampleFramework: string;
  companyFocus?: string;
  difficulty: Difficulty;
}

export interface CompanyProfile {
  id: string;
  name: string;
  shortName: string;
  headquarters: string;
  founded: string;
  fleetSize: string;
  vesselTypes: string[];
  operations: string;
  values: string[];
  sponsorshipProcess: string;
  officialWebsite: string;
  interviewTips: string[];
}

export interface InterviewEvaluation {
  score: number; // 1..10
  confidenceScore: number;
  clarityScore: number;
  relevanceScore: number;
  structureScore: number;
  strengths: string[];
  mistakes: string[];
  improvedAnswer: string;
  followUpQuestion: string;
}

export interface InterviewSessionRecord {
  id: string;
  company: string;
  category: InterviewCategory | 'mixed';
  startedAt: string;
  averageScore: number;
  turns: {
    question: string;
    userAnswer: string;
    evaluation: InterviewEvaluation;
  }[];
}

export type UpdateLabel = 'Important' | 'Informational' | 'Action Required';

export interface MaritimeUpdate {
  id: string;
  headline: string;
  publishedAt: string; // ISO date
  source: string;
  url: string;
  summary: string;
  whyItMatters: string;
  label: UpdateLabel;
  category:
    | 'IMU_CET'
    | 'DG_SHIPPING'
    | 'SYNERGY_SPONSORSHIP'
    | 'MARITIME_INDUSTRY';
  verified: boolean;
}

export interface RevisionItem {
  id: string;
  title: string;
  subject: SubjectId;
  topic: string;
  stageDay: 1 | 3 | 7 | 14 | 30;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  notes?: string;
}

export type DocumentStatus = 'available' | 'pending' | 'not_applicable';

export interface DocumentItem {
  id: string;
  name: string;
  category: 'academic' | 'identity' | 'medical' | 'exam_sponsorship';
  required: boolean;
  status: DocumentStatus;
  notes: string;
}

export interface MedicalProfile {
  heightCm: number;
  weightKg: number;
  rightEyeVision: string;
  leftEyeVision: string;
  ishiharaPracticeScore: number | null;
  ishiharaTotalPlates: number;
  lastCheckedAt?: string;
}

export interface UserPreferences {
  candidateName: string;
  targetExamDate: string; // ISO date
  startDate: string; // ISO date (Day 1)
  dailyStudyHours: number;
  theme: 'dark' | 'light';
  targetCompanies: string[];
  notificationsEnabled: boolean;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface AppState {
  preferences: UserPreferences;
  attempts: QuestionAttempt[];
  mistakes: MistakeEntry[];
  bookmarks: string[]; // question IDs
  topicMastery: Record<string, TopicMasteryStatus>; // key: `${subject}:${topic}`
  mockResults: MockTestResult[];
  roadmapProgress: Record<number, Record<string, boolean>>; // day -> taskId -> completed
  roadmapCustomTasks: Record<number, RoadmapTask[]>; // day -> custom tasks
  dailyMission: DailyMission | null;
  flashcardProgress: Record<string, FlashcardProgress>;
  revisionItems: RevisionItem[];
  interviewSessions: InterviewSessionRecord[];
  documents: DocumentItem[];
  medical: MedicalProfile;
  mentorHistory: MentorMessage[];
  studyMinutesByDate: Record<string, number>; // YYYY-MM-DD -> minutes
  lastSyncedAt: string | null;
}
