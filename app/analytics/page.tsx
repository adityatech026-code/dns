'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { Target, Award, TrendingUp, AlertTriangle } from 'lucide-react';
import { useAppState } from '@/hooks/useAppState';
import {
  SUBJECT_META,
  calculateExamReadiness,
  calculateStreak,
  calculateSubjectAccuracy,
  getWeakestTopics,
  addDaysISO,
  getTodayISO,
} from '@/lib/utils';
import { Card, Badge, PageHeader, ProgressBar } from '@/components/ui/primitives';
import type { SubjectId } from '@/types';

export default function AnalyticsPage() {
  const { state } = useAppState();
  const subjectAcc = calculateSubjectAccuracy(state.attempts);
  const { readinessScore, completionPercentage, tier } = calculateExamReadiness(state);
  const streak = calculateStreak(state.studyMinutesByDate);
  const weakest = getWeakestTopics(state.attempts, 3);

  const subjectChartData = (Object.keys(SUBJECT_META) as SubjectId[]).map((sub) => ({
    subject: SUBJECT_META[sub].shortLabel,
    accuracy: subjectAcc[sub].accuracy,
    attempted: subjectAcc[sub].attempted,
  }));

  const today = getTodayISO();
  const studyTrendData = Array.from({ length: 7 }, (_, i) => {
    const date = addDaysISO(today, -(6 - i));
    return {
      day: date.slice(5),
      hours: Number(((state.studyMinutesByDate[date] ?? 0) / 60).toFixed(1)),
    };
  });

  const avgTimeSec =
    state.attempts.length > 0
      ? Math.round(
          state.attempts.reduce((s, a) => s + a.timeSpentSec, 0) / state.attempts.length
        )
      : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Performance Analytics"
        subtitle="Exam readiness is measured independently from syllabus completion — combining mastery, mock scores, accuracy & consistency."
      />

      {/* Readiness vs Completion */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Exam Readiness Score</span>
            <Award className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-sky-400">
              {readinessScore}%
            </span>
          </div>
          <Badge variant="success" className="mt-2">{tier}</Badge>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Roadmap Completion</span>
            <Target className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono text-[var(--text-primary)]">
            {completionPercentage}%
          </div>
          <ProgressBar value={completionPercentage} colorClass="bg-indigo-400" className="mt-3" />
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Avg Time / Question</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono text-[var(--text-primary)]">
            {avgTimeSec}s
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)]">Target: under 50s / Q</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Study Streak</span>
            <Award className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono text-amber-400">
            {streak}d
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            {state.mockResults.length} mock test(s) completed
          </p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
            Subject-wise Accuracy (%)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0e182a',
                    borderColor: 'rgba(148,163,184,0.2)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="accuracy" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
            7-Day Study Hours Consistency
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={studyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0e182a',
                    borderColor: 'rgba(148,163,184,0.2)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="hours"
                  stroke="#34d399"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#34d399' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Top 3 Priority Areas */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Top 3 Recommended Focus Areas Next
          </h2>
        </div>
        {weakest.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {weakest.map((w, i) => (
              <div
                key={`${w.subject}-${w.topic}`}
                className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 space-y-1"
              >
                <Badge variant="warning">Priority #{i + 1}</Badge>
                <div className="text-sm font-semibold text-[var(--text-primary)] pt-1">
                  {w.topic}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {SUBJECT_META[w.subject].label} · {w.accuracy}% accuracy ({w.attempted} attempts)
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)]">
            Complete a few practice sets or a mock test to unlock AI-prioritised weak-topic insights.
          </p>
        )}
      </Card>
    </div>
  );
}
