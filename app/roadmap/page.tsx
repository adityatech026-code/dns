'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Flag,
  Target,
  Clock,
  Sparkles,
} from 'lucide-react';
import { ROADMAP_120_DAYS } from '@/data/roadmap';
import { useAppState } from '@/hooks/useAppState';
import { getPreparationDay, SUBJECT_META } from '@/lib/utils';
import { Card, Badge, Button, PageHeader, ProgressBar } from '@/components/ui/primitives';
import type { RoadmapPhase, RoadmapTask, SubjectId } from '@/types';

export default function RoadmapPage() {
  const { state, toggleRoadmapTask, addCustomRoadmapTask } = useAppState();
  const prepDay = getPreparationDay(state.preferences.startDate);
  const [phaseFilter, setPhaseFilter] = useState<RoadmapPhase | 0>(0);
  const [selectedDayNum, setSelectedDayNum] = useState<number>(prepDay);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskMinutes, setNewTaskMinutes] = useState(30);

  const visibleDays =
    phaseFilter === 0
      ? ROADMAP_120_DAYS
      : ROADMAP_120_DAYS.filter((d) => d.phase === phaseFilter);

  const selectedDay =
    ROADMAP_120_DAYS.find((d) => d.day === selectedDayNum) ?? ROADMAP_120_DAYS[0];
  const dayProgress = state.roadmapProgress[selectedDay.day] ?? {};
  const customTasks = state.roadmapCustomTasks[selectedDay.day] ?? [];
  const allTasks = [...selectedDay.tasks, ...customTasks];
  const completedCount = allTasks.filter((t) => dayProgress[t.id]).length;

  const totalTasksCompleted = Object.values(state.roadmapProgress).reduce(
    (sum, dm) => sum + Object.values(dm).filter(Boolean).length,
    0
  );

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const task: RoadmapTask = {
      id: `custom-d${selectedDay.day}-${Date.now()}`,
      title: newTaskTitle.trim(),
      subject: 'revision',
      durationMinutes: Number(newTaskMinutes) || 30,
      completed: false,
      type: 'study',
    };
    addCustomRoadmapTask(selectedDay.day, task);
    setNewTaskTitle('');
  };

  const phases: { value: RoadmapPhase | 0; label: string }[] = [
    { value: 0, label: 'All 120 Days' },
    { value: 1, label: 'Phase 1 · Days 1–30' },
    { value: 2, label: 'Phase 2 · Days 31–60' },
    { value: 3, label: 'Phase 3 · Days 61–90' },
    { value: 4, label: 'Phase 4 · Days 91–120' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="120-Day Preparation Roadmap"
        subtitle="16-week structured programme across Foundation, Concept Building, Exam Intensive & Final Selection."
        actions={
          <Badge variant="accent" className="text-xs px-3 py-1">
            {totalTasksCompleted} Tasks Completed
          </Badge>
        }
      />

      {/* Phase filter bar */}
      <div className="flex flex-wrap gap-2">
        {phases.map((p) => (
          <Button
            key={p.value}
            size="sm"
            variant={phaseFilter === p.value ? 'primary' : 'secondary'}
            onClick={() => setPhaseFilter(p.value)}
          >
            {p.label}
          </Button>
        ))}
      </div>

      {/* Adaptive insight */}
      {state.mistakes.filter((m) => !m.resolved).length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <Sparkles className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
          <div>
            <strong>Adaptive Recommendation:</strong> You have{' '}
            {state.mistakes.filter((m) => !m.resolved).length} unresolved mistake(s) in your
            notebook. Prioritise retrying those before moving ahead to the next phase milestone.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 120-Day Calendar Grid */}
        <Card className="lg:col-span-2 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Calendar Grid (Click any day to view & edit tasks)
            </h2>
            <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400" /> Done
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-indigo-400" /> Mock
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-sky-400" /> Today
              </span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 sm:grid-cols-7 md:grid-cols-10">
            {visibleDays.map((d) => {
              const dm = state.roadmapProgress[d.day] ?? {};
              const tasks = [...d.tasks, ...(state.roadmapCustomTasks[d.day] ?? [])];
              const done = tasks.filter((t) => dm[t.id]).length;
              const isAllDone = tasks.length > 0 && done === tasks.length;
              const isSelected = d.day === selectedDay.day;
              const isToday = d.day === prepDay;

              return (
                <button
                  key={d.day}
                  onClick={() => setSelectedDayNum(d.day)}
                  className={`relative flex flex-col items-center justify-center rounded-lg border p-2 text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'border-sky-400 bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/50'
                      : isAllDone
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                      : d.isMockDay
                      ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 text-[var(--text-secondary)] hover:border-sky-500/35'
                  }`}
                >
                  {isToday && (
                    <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-sky-400" />
                  )}
                  <span className="font-mono font-semibold">D{d.day}</span>
                  <span className="text-[10px] opacity-75">
                    {done}/{tasks.length}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Selected Day Detail Editor */}
        <Card className="p-5 flex flex-col">
          <div className="mb-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <Badge variant="accent">
                Day {selectedDay.day} · Week {selectedDay.week}
              </Badge>
              {selectedDay.isMockDay && <Badge variant="warning">Mock Day</Badge>}
              {selectedDay.isRevisionDay && <Badge variant="success">Revision Day</Badge>}
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              {selectedDay.title}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {selectedDay.phaseName}
            </p>
          </div>

          {selectedDay.milestone && (
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              <Flag className="h-3.5 w-3.5 shrink-0" />
              {selectedDay.milestone}
            </div>
          )}

          <div className="mb-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Target: {selectedDay.studyHoursTarget}h
            </span>
            <span className="flex items-center gap-1">
              <Target className="h-3.5 w-3.5" /> {completedCount}/{allTasks.length} completed
            </span>
          </div>
          <ProgressBar
            value={completedCount}
            max={allTasks.length}
            colorClass="bg-emerald-400"
            className="mb-4"
          />

          <div className="flex-1 space-y-2 mb-4">
            {allTasks.map((t) => {
              const checked = Boolean(dayProgress[t.id]);
              return (
                <button
                  key={t.id}
                  onClick={() => toggleRoadmapTask(selectedDay.day, t.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    checked
                      ? 'border-emerald-500/25 bg-emerald-500/5'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 hover:border-sky-500/30'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 mt-0.5 text-[var(--text-muted)]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-medium ${
                        checked
                          ? 'line-through text-[var(--text-muted)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {t.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                      <span>{t.durationMinutes} min</span>
                      <span>·</span>
                      <span className="capitalize">
                        {t.subject in SUBJECT_META
                          ? SUBJECT_META[t.subject as SubjectId].shortLabel
                          : t.subject}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Add Custom Task */}
          <form onSubmit={handleAddTask} className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Add custom task to Day {selectedDay.day}
            </div>
            <div className="flex gap-2">
              <input
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="e.g., Revise Optics derivations"
                className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-sky-500 focus:outline-none"
              />
              <input
                type="number"
                min={10}
                max={240}
                value={newTaskMinutes}
                onChange={(e) => setNewTaskMinutes(Number(e.target.value))}
                className="w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:border-sky-500 focus:outline-none"
                title="Minutes"
              />
              <Button type="submit" size="sm" variant="primary">
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
