'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Timer,
  Flag,
  ChevronLeft,
  ChevronRight,
  Trash2,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { SEED_QUESTIONS } from '@/data/questions';
import { useAppState } from '@/hooks/useAppState';
import { SUBJECT_META } from '@/lib/utils';
import { Card, Badge, Button, PageHeader, ProgressBar } from '@/components/ui/primitives';
import type { ExamCategory, MockTestResult, Question, SubjectId } from '@/types';

type ExamPreset = {
  id: string;
  title: string;
  durationMinutes: number;
  questionCount: number;
  markingCorrect: number;
  markingWrong: number;
  examCategory: ExamCategory;
  description: string;
};

const PRESETS: ExamPreset[] = [
  {
    id: 'sec-30',
    title: '30-Minute Sectional Drill',
    durationMinutes: 30,
    questionCount: 20,
    markingCorrect: 1,
    markingWrong: -0.25,
    examCategory: 'IMU_CET',
    description: 'Rapid speed & accuracy test focusing on selected subjects.',
  },
  {
    id: 'prac-60',
    title: '60-Minute Balanced Practice',
    durationMinutes: 60,
    questionCount: 40,
    markingCorrect: 1,
    markingWrong: -0.25,
    examCategory: 'SYNERGY_DNS',
    description: 'Synergy DNS-style mixed Math, Physics, English, GK & Maritime set.',
  },
  {
    id: 'full-180',
    title: '180-Minute Full CBT Simulation',
    durationMinutes: 180,
    questionCount: 100,
    markingCorrect: 1,
    markingWrong: -0.25,
    examCategory: 'IMU_CET',
    description: 'Full-length distraction-free CBT simulation using seeded + AI questions.',
  },
];

export default function MockTestsPage() {
  const { state, aiQuestions, recordAttempt, addMockResult } = useAppState();
  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup');
  const [selectedPreset, setSelectedPreset] = useState<ExamPreset>(PRESETS[0]);
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [markingWrong, setMarkingWrong] = useState(-0.25);
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [result, setResult] = useState<MockTestResult | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const pool = useMemo(() => [...SEED_QUESTIONS, ...aiQuestions], [aiQuestions]);

  const startExam = () => {
    const filtered =
      subjectFilter === 'all'
        ? pool
        : pool.filter((q) => q.subject === subjectFilter);
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, Math.min(selectedPreset.questionCount, shuffled.length));

    setExamQuestions(chosen);
    setCurrentIndex(0);
    setAnswers({});
    setMarked({});
    setSecondsLeft(selectedPreset.durationMinutes * 60);
    setElapsedSec(0);
    setConfirmSubmit(false);
    setResult(null);
    setPhase('running');
  };

  const finishExam = useCallback(() => {
    const total = examQuestions.length;
    let correct = 0;
    let incorrect = 0;
    const subjectBreakdown: MockTestResult['subjectBreakdown'] = {
      mathematics: { total: 0, correct: 0, incorrect: 0, accuracy: 0 },
      physics: { total: 0, correct: 0, incorrect: 0, accuracy: 0 },
      chemistry: { total: 0, correct: 0, incorrect: 0, accuracy: 0 },
      english: { total: 0, correct: 0, incorrect: 0, accuracy: 0 },
      gk_reasoning: { total: 0, correct: 0, incorrect: 0, accuracy: 0 },
      maritime: { total: 0, correct: 0, incorrect: 0, accuracy: 0 },
    };

    const topicWrongCount = new Map<string, number>();

    for (const q of examQuestions) {
      subjectBreakdown[q.subject].total += 1;
      const ans = answers[q.id];
      if (ans !== undefined) {
        const isCorrect = ans === q.correctAnswer;
        recordAttempt(q, ans, Math.max(5, Math.round(elapsedSec / Math.max(1, total))), 'mock');
        if (isCorrect) {
          correct += 1;
          subjectBreakdown[q.subject].correct += 1;
        } else {
          incorrect += 1;
          subjectBreakdown[q.subject].incorrect += 1;
          topicWrongCount.set(q.topic, (topicWrongCount.get(q.topic) ?? 0) + 1);
        }
      }
    }

    (Object.keys(subjectBreakdown) as SubjectId[]).forEach((s) => {
      const b = subjectBreakdown[s];
      const att = b.correct + b.incorrect;
      b.accuracy = att > 0 ? Math.round((b.correct / att) * 100) : 0;
    });

    const attempted = correct + incorrect;
    const unattempted = total - attempted;
    const score = Number(
      (correct * selectedPreset.markingCorrect + incorrect * markingWrong).toFixed(2)
    );
    const maxScore = total * selectedPreset.markingCorrect;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const weakTopics = Array.from(topicWrongCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([t]) => t);

    const mockResult: MockTestResult = {
      id: `mock-${Date.now()}`,
      title:
        subjectFilter === 'all'
          ? selectedPreset.title
          : `${selectedPreset.title} (${SUBJECT_META[subjectFilter].shortLabel})`,
      examCategory: selectedPreset.examCategory,
      durationMinutes: selectedPreset.durationMinutes,
      totalQuestions: total,
      attempted,
      correct,
      incorrect,
      unattempted,
      score,
      maxScore,
      accuracy,
      avgTimePerQuestionSec: Math.round(elapsedSec / Math.max(1, attempted || 1)),
      subjectBreakdown,
      weakTopics,
      recommendations: [
        accuracy < 60
          ? 'Accuracy is below 60%. Pause negative-marking guesswork and drill core formulas first.'
          : 'Solid accuracy! Gradually push attempt rate while protecting precision.',
        weakTopics.length > 0
          ? `Immediate revision needed: ${weakTopics.join(', ')}.`
          : 'No repeated topic weaknesses detected in this mock.',
        'All incorrect questions have been saved automatically to your Mistake Notebook.',
      ],
      completedAt: new Date().toISOString(),
    };

    addMockResult(mockResult);
    setResult(mockResult);
    setPhase('result');
  }, [
    examQuestions,
    answers,
    elapsedSec,
    markingWrong,
    selectedPreset,
    subjectFilter,
    recordAttempt,
    addMockResult,
  ]);

  // Live countdown timer
  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setElapsedSec((e) => e + 1);
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          finishExam();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, finishExam]);

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h > 0 ? `${String(h).padStart(2, '0')}:` : ''}${String(m).padStart(
      2,
      '0'
    )}:${String(s).padStart(2, '0')}`;
  };

  if (phase === 'setup') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Full-Length CBT Mock Test Engine"
          subtitle="Realistic computer-based test environment with live timer, question palette, mark-for-review & instant analytics."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PRESETS.map((p) => {
            const active = selectedPreset.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPreset(p)}
                className={`rounded-xl border p-5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-sky-400 bg-sky-500/10 ring-1 ring-sky-400/40'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-sky-500/35'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={active ? 'accent' : 'outline'}>
                    {p.durationMinutes} min
                  </Badge>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {p.questionCount} Qs
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  {p.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {p.description}
                </p>
              </button>
            );
          })}
        </div>

        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Configure Examination Rules
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                Subject Scope
              </label>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value as SubjectId | 'all')}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="all">All Subjects Mixed (Full Pattern)</option>
                {(Object.keys(SUBJECT_META) as SubjectId[]).map((sub) => (
                  <option key={sub} value={sub}>
                    {SUBJECT_META[sub].label} Only
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                Negative Marking Scheme
              </label>
              <select
                value={markingWrong}
                onChange={(e) => setMarkingWrong(Number(e.target.value))}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value={-0.25}>IMU CET Standard (+1 / −0.25)</option>
                <option value={0}>No Negative Marking (+1 / 0)</option>
                <option value={-0.5}>Strict Drill (+1 / −0.50)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-[var(--text-muted)]">
              Question pool available: <strong>{pool.length}</strong> questions ({aiQuestions.length} AI-generated).
            </span>
            <Button onClick={startExam} size="lg" variant="primary">
              <Play className="h-4 w-4" />
              Launch CBT Examination
            </Button>
          </div>
        </Card>

        {state.mockResults.length > 0 && (
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
              Previous Mock Attempts ({state.mockResults.length})
            </h3>
            <div className="space-y-2">
              {state.mockResults.slice(0, 5).map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-medium text-[var(--text-primary)]">{r.title}</div>
                    <div className="text-[var(--text-muted)]">
                      {new Date(r.completedAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-sky-400">
                      {r.score}/{r.maxScore}
                    </span>
                    <Badge variant={r.accuracy >= 65 ? 'success' : 'warning'}>
                      {r.accuracy}% acc
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  if (phase === 'running') {
    const q = examQuestions[currentIndex];
    const answeredCount = Object.keys(answers).length;
    const markedCount = Object.values(marked).filter(Boolean).length;

    return (
      <div className="space-y-4">
        {/* Distraction-free exam bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-500/30 bg-[var(--bg-card)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Badge variant="accent">CBT EXAM MODE</Badge>
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              {selectedPreset.title}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-bold ${
                secondsLeft < 300
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'bg-[var(--bg-elevated)] text-sky-400'
              }`}
            >
              <Timer className="h-4 w-4" />
              {formatTime(secondsLeft)}
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmSubmit(true)}
            >
              Submit Exam
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
          {/* Question Card */}
          <Card className="lg:col-span-3 p-6 flex flex-col justify-between min-h-[420px]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    Question {currentIndex + 1} of {examQuestions.length}
                  </Badge>
                  <Badge variant="accent">{SUBJECT_META[q.subject].label}</Badge>
                  <Badge variant="outline" className="capitalize">
                    {q.difficulty}
                  </Badge>
                </div>
                <button
                  onClick={() =>
                    setMarked((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
                    marked[q.id]
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-400'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {marked[q.id] ? 'Marked' : 'Mark for Review'}
                </button>
              </div>

              <h2 className="text-base md:text-lg font-medium text-[var(--text-primary)] leading-relaxed mb-5">
                {q.question}
              </h2>

              <div className="space-y-2.5">
                {q.options.map((opt, idx) => {
                  const selected = answers[q.id] === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: idx }))
                      }
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                        selected
                          ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 text-[var(--text-primary)] hover:border-sky-500/40'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                          selected
                            ? 'bg-sky-500 text-slate-950'
                            : 'bg-[var(--bg-card)] text-[var(--text-muted)]'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setAnswers((prev) => {
                    const next = { ...prev };
                    delete next[q.id];
                    return next;
                  })
                }
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Response
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    setCurrentIndex((i) =>
                      Math.min(examQuestions.length - 1, i + 1)
                    )
                  }
                  disabled={currentIndex === examQuestions.length - 1}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Question Palette */}
          <Card className="p-4 h-fit">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              Question Palette
            </h3>
            <div className="grid grid-cols-5 gap-1.5 mb-4 max-h-72 overflow-y-auto">
              {examQuestions.map((item, idx) => {
                const isCurr = idx === currentIndex;
                const isAns = answers[item.id] !== undefined;
                const isMark = Boolean(marked[item.id]);
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-8 rounded-lg font-mono text-xs font-semibold border transition-colors cursor-pointer ${
                      isCurr
                        ? 'border-sky-400 ring-1 ring-sky-400'
                        : 'border-transparent'
                    } ${
                      isMark
                        ? 'bg-amber-500/25 text-amber-300'
                        : isAns
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="space-y-1.5 text-[11px] text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-3">
              <div className="flex justify-between">
                <span>Answered</span>
                <span className="font-mono text-emerald-400">{answeredCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Marked for Review</span>
                <span className="font-mono text-amber-400">{markedCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Unattempted</span>
                <span className="font-mono">
                  {examQuestions.length - answeredCount}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Submit Confirmation Modal */}
        {confirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <Card className="w-full max-w-md p-6 space-y-4">
              <div className="flex items-center gap-2 text-amber-400">
                <ShieldAlert className="h-5 w-5" />
                <h3 className="text-base font-semibold">Confirm Exam Submission</h3>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                You have answered <strong>{answeredCount}</strong> of{' '}
                <strong>{examQuestions.length}</strong> questions. Unanswered questions
                score 0. Are you ready to evaluate your exam?
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmSubmit(false)}
                >
                  Return to Exam
                </Button>
                <Button variant="primary" size="sm" onClick={finishExam}>
                  Yes, Submit & Evaluate
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    );
  }

  // RESULT VIEW
  return (
    <div className="space-y-6">
      <PageHeader
        title="Mock Examination Report"
        subtitle={result?.title}
        actions={
          <Button variant="primary" size="sm" onClick={() => setPhase('setup')}>
            <RotateCcw className="h-4 w-4" />
            Take Another Mock
          </Button>
        }
      />

      {result && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Card className="p-4">
              <div className="text-xs text-[var(--text-muted)]">Total Score</div>
              <div className="mt-1 text-2xl font-bold font-mono text-sky-400">
                {result.score} / {result.maxScore}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-xs text-[var(--text-muted)]">Accuracy</div>
              <div className="mt-1 text-2xl font-bold font-mono text-emerald-400">
                {result.accuracy}%
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-xs text-[var(--text-muted)]">Correct</div>
              <div className="mt-1 text-2xl font-bold font-mono text-emerald-400">
                {result.correct}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-xs text-[var(--text-muted)]">Incorrect</div>
              <div className="mt-1 text-2xl font-bold font-mono text-rose-400">
                {result.incorrect}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-xs text-[var(--text-muted)]">Avg Time / Q</div>
              <div className="mt-1 text-2xl font-bold font-mono text-[var(--text-primary)]">
                {result.avgTimePerQuestionSec}s
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
                Subject-wise Breakdown
              </h3>
              <div className="space-y-3">
                {(Object.keys(SUBJECT_META) as SubjectId[]).map((sub) => {
                  const b = result.subjectBreakdown[sub];
                  if (b.total === 0) return null;
                  return (
                    <div key={sub} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[var(--text-primary)]">
                          {SUBJECT_META[sub].label}
                        </span>
                        <span className="font-mono text-[var(--text-secondary)]">
                          {b.correct}/{b.total} ({b.accuracy}%)
                        </span>
                      </div>
                      <ProgressBar value={b.accuracy} />
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Improvement Recommendations
              </h3>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-sky-400" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
