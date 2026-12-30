'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Flame,
  Target,
  Clock,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Calendar,
  Newspaper,
  RotateCcw,
  Award,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useAppState } from '@/hooks/useAppState';
import {
  SUBJECT_META,
  calculateExamReadiness,
  calculateStreak,
  calculateSubjectAccuracy,
  getDaysRemaining,
  getPreparationDay,
  getTodayISO,
  getWeakestTopics,
} from '@/lib/utils';
import { SEED_MARITIME_UPDATES } from '@/data/maritime/knowledge';
import { Card, Badge, Button, ProgressBar } from '@/components/ui/primitives';
import { buildAdaptiveDailyMission } from '@/lib/ai/adaptive';
import type { SubjectId } from '@/types';

export default function CommandDashboardPage() {
  const { state, toggleMissionItem, setDailyMission } = useAppState();
  const [regenerating, setRegenerating] = useState(false);

  const today = getTodayISO();
  const prepDay = getPreparationDay(state.preferences.startDate);
  const daysLeft = getDaysRemaining(state.preferences.targetExamDate);
  const streak = calculateStreak(state.studyMinutesByDate);
  const todayMinutes = state.studyMinutesByDate[today] ?? 0;
  const targetMinutes = state.preferences.dailyStudyHours * 60;
  const subjectAccuracy = calculateSubjectAccuracy(state.attempts);
  const weakestTopics = getWeakestTopics(state.attempts, 3);
  const { readinessScore, completionPercentage, tier } = calculateExamReadiness(state);
  const dueRevisions = state.revisionItems.filter((r) => !r.completed && r.dueDate <= today);
  const unresolvedMistakes = state.mistakes.filter((m) => !m.resolved);

  const totalAttempts = state.attempts.length;
  const totalCorrect = state.attempts.filter((a) => a.isCorrect).length;
  const overallAccuracy =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  const mission = state.dailyMission ?? buildAdaptiveDailyMission(state);
  const missionDoneCount = mission.items.filter((i) => i.completed).length;

  const handleRegenerateMission = async () => {
    setRegenerating(true);
    try {
      const res = await fetch('/api/daily-mission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prepDay,
          dailyStudyHours: state.preferences.dailyStudyHours,
          weakTopics: weakestTopics,
          dueRevisionsCount: dueRevisions.length,
          unresolvedMistakesCount: unresolvedMistakes.length,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.mission) {
          setDailyMission(data.mission);
          setRegenerating(false);
          return;
        }
      }
    } catch {
      // Fallback to local adaptive engine
    }
    setDailyMission(buildAdaptiveDailyMission(state));
    setRegenerating(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Command Banner */}
      <div className="rounded-2xl border border-sky-500/25 bg-[var(--bg-card)] p-5 md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge variant="accent">Day {prepDay} of 120</Badge>
              <Badge variant="success">{tier}</Badge>
              <Badge variant="outline">{daysLeft} days to target</Badge>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {state.preferences.candidateName}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Prepare with Discipline. Perform with Confidence. Sail with Purpose.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/mock-tests">
              <Button variant="primary" size="md">
                <Target className="h-4 w-4" />
                Start Mock Test
              </Button>
            </Link>
            <Link href="/interview">
              <Button variant="secondary" size="md">
                Practice Interview
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Key Telemetry KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Exam Readiness</span>
            <Award className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              {readinessScore}%
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              ({completionPercentage}% syllabus)
            </span>
          </div>
          <ProgressBar value={readinessScore} className="mt-2.5" />
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Study Today</span>
            <Clock className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              {(todayMinutes / 60).toFixed(1)}h
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              / {state.preferences.dailyStudyHours}h goal
            </span>
          </div>
          <ProgressBar
            value={todayMinutes}
            max={targetMinutes}
            colorClass="bg-indigo-400"
            className="mt-2.5"
          />
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Current Streak</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              {streak} days
            </span>
            <span className="text-[11px] text-emerald-400">Active</span>
          </div>
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">
            Consistency weighs 10% of readiness
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Questions & Accuracy</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              {totalAttempts}
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              {totalAttempts > 0 ? `${overallAccuracy}% accurate` : 'Start practising'}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">
            {unresolvedMistakes.length} unresolved mistake(s)
          </p>
        </Card>
      </div>

      {/* Main Grid: Mission Today + Right Side Intelligence */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* YOUR MISSION TODAY */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-sky-400" />
                <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                  YOUR MISSION TODAY
                </h2>
                <Badge variant="outline">
                  {missionDoneCount}/{mission.items.length} done
                </Badge>
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {mission.rationale}
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleRegenerateMission}
              disabled={regenerating}
            >
              {regenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Adapt Plan
            </Button>
          </div>

          <ProgressBar
            value={missionDoneCount}
            max={mission.items.length}
            colorClass="bg-emerald-400"
            className="mb-4"
          />

          <div className="space-y-2.5">
            {mission.items.map((item) => (
              <div
                key={item.id}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  item.completed
                    ? 'border-emerald-500/25 bg-emerald-500/5 opacity-80'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 hover:border-sky-500/35'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    onClick={() => toggleMissionItem(item.id)}
                    className="mt-0.5 shrink-0 cursor-pointer"
                    aria-label={item.completed ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {item.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5 text-[var(--text-muted)] hover:text-sky-400" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium ${
                        item.completed
                          ? 'line-through text-[var(--text-muted)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {item.targetDescription}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="outline">{item.estimatedMinutes}m</Badge>
                  <Link
                    href={item.href}
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-sky-400"
                    title="Open module"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Right Column: Weaknesses, Pending Revision, Upcoming Mock */}
        <div className="space-y-4">
          {/* Weakest Topics */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Weakest Topics
                </h3>
              </div>
              <Link
                href="/ai-generator"
                className="text-[11px] font-medium text-sky-400 hover:underline"
              >
                Challenge
              </Link>
            </div>
            {weakestTopics.length > 0 ? (
              <div className="space-y-2.5">
                {weakestTopics.map((w) => (
                  <div key={`${w.subject}-${w.topic}`} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {w.topic}
                      </span>
                      <span className="font-mono text-amber-400">{w.accuracy}%</span>
                    </div>
                    <ProgressBar value={w.accuracy} colorClass="bg-amber-400" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">
                Attempt questions in the Study Arena or Mock Tests to detect weak topics automatically.
              </p>
            )}
          </Card>

          {/* Pending Revision */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Pending Revision
                </h3>
              </div>
              <Badge variant="accent">{dueRevisions.length} due</Badge>
            </div>
            <div className="space-y-2">
              {dueRevisions.slice(0, 3).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-lg bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-[var(--text-primary)]">
                    {r.title}
                  </span>
                  <Badge variant="warning">Day {r.stageDay}</Badge>
                </div>
              ))}
              {dueRevisions.length === 0 && (
                <p className="text-xs text-emerald-400">All revisions caught up for today.</p>
              )}
            </div>
            <Link
              href="/revision"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:underline"
            >
              Open Revision Centre <ArrowRight className="h-3 w-3" />
            </Link>
          </Card>

          {/* Upcoming Mock */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-indigo-400" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Upcoming Mock Test
              </h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Next scheduled milestone: <strong>Day {Math.ceil(prepDay / 7) * 7}</strong>{' '}
              ({prepDay <= 60 ? '60-min Sectional' : '180-min Full CBT'}).
            </p>
            <div className="mt-3 flex gap-2">
              <Link href="/mock-tests" className="w-full">
                <Button variant="secondary" size="sm" className="w-full">
                  Launch CBT Simulator
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>

      {/* Subject Performance + Latest Maritime Updates */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Subject-wise Accuracy
            </h2>
            <Link href="/analytics" className="text-xs text-sky-400 hover:underline">
              Full Analytics
            </Link>
          </div>
          <div className="space-y-3.5">
            {(Object.keys(SUBJECT_META) as SubjectId[]).map((sub) => {
              const meta = SUBJECT_META[sub];
              const stat = subjectAccuracy[sub];
              return (
                <div key={sub} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">
                      {meta.label}
                    </span>
                    <span className="font-mono text-[var(--text-muted)]">
                      {stat.attempted > 0
                        ? `${stat.accuracy}% (${stat.correct}/${stat.attempted})`
                        : 'No attempts'}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${stat.accuracy}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Newspaper className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Latest Maritime Updates
              </h2>
            </div>
            <Link href="/updates" className="text-xs text-sky-400 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {SEED_MARITIME_UPDATES.slice(0, 3).map((u) => (
              <a
                key={u.id}
                href={u.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 p-3 hover:border-sky-500/35 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <Badge
                    variant={
                      u.label === 'Action Required'
                        ? 'danger'
                        : u.label === 'Important'
                        ? 'warning'
                        : 'default'
                    }
                  >
                    {u.label}
                  </Badge>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {u.publishedAt}
                  </span>
                </div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  {u.headline}
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                  {u.whyItMatters}
                </p>
              </a>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
