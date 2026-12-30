'use client';

import React, { useState } from 'react';
import {
  RotateCcw,
  Plus,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { useAppState } from '@/hooks/useAppState';
import { SUBJECT_META, getTodayISO } from '@/lib/utils';
import { Card, Badge, Button, PageHeader } from '@/components/ui/primitives';
import type { SubjectId } from '@/types';

export default function RevisionCentrePage() {
  const {
    state,
    addRevisionItem,
    completeRevisionItem,
    deleteRevisionItem,
    recordAttempt,
    resolveMistake,
  } = useAppState();

  const [tab, setTab] = useState<'spaced' | 'mistakes'>('spaced');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectId>('physics');
  const [notes, setNotes] = useState('');
  const [retryAnswers, setRetryAnswers] = useState<Record<string, number>>({});

  const today = getTodayISO();
  const activeRevisions = state.revisionItems.filter((r) => !r.completed);
  const completedRevisions = state.revisionItems.filter((r) => r.completed);
  const unresolvedMistakes = state.mistakes.filter((m) => !m.resolved);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addRevisionItem({
      title: title.trim(),
      subject,
      topic: title.trim(),
      stageDay: 1,
      dueDate: today,
      notes: notes.trim() || undefined,
    });
    setTitle('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Revision Centre & Mistake Notebook"
        subtitle="Spaced repetition reminders (Day 1 → 3 → 7 → 14 → 30) plus a retakeable notebook of every incorrect answer."
      />

      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={tab === 'spaced' ? 'primary' : 'secondary'}
          onClick={() => setTab('spaced')}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Spaced Repetition ({activeRevisions.length})
        </Button>
        <Button
          size="sm"
          variant={tab === 'mistakes' ? 'primary' : 'secondary'}
          onClick={() => setTab('mistakes')}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          My Mistake Notebook ({unresolvedMistakes.length})
        </Button>
      </div>

      {tab === 'spaced' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Add revision item */}
          <Card className="p-5 h-fit space-y-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Schedule Topic Revision
            </h2>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  Topic / Formula Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Snell’s Law & TIR"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  Subject
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as SubjectId)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
                >
                  {(Object.keys(SUBJECT_META) as SubjectId[]).map((s) => (
                    <option key={s} value={s}>
                      {SUBJECT_META[s].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  Revision Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Key trap or formula to recall…"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-sky-500 focus:outline-none"
                />
              </div>
              <Button type="submit" variant="primary" size="sm" className="w-full">
                <Plus className="h-3.5 w-3.5" /> Add Day-1 Reminder
              </Button>
            </form>
          </Card>

          {/* Active & completed queue */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Active Revision Queue
              </h3>
              <div className="space-y-2.5">
                {activeRevisions.map((r) => {
                  const isDue = r.dueDate <= today;
                  return (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-3.5"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={isDue ? 'warning' : 'outline'}>
                            Day {r.stageDay} {isDue ? '· Due Now' : `· Due ${r.dueDate}`}
                          </Badge>
                          <Badge variant="accent">
                            {SUBJECT_META[r.subject]?.shortLabel ?? r.subject}
                          </Badge>
                        </div>
                        <div className="text-sm font-medium text-[var(--text-primary)]">
                          {r.title}
                        </div>
                        {r.notes && (
                          <div className="text-xs text-[var(--text-secondary)]">
                            {r.notes}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => completeRevisionItem(r.id)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Done
                        </Button>
                        <button
                          onClick={() => deleteRevisionItem(r.id)}
                          className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {activeRevisions.length === 0 && (
                  <p className="text-xs text-emerald-400">
                    No pending revisions! Add topics on the left to build your spaced-repetition schedule.
                  </p>
                )}
              </div>
            </Card>

            {completedRevisions.length > 0 && (
              <Card className="p-4">
                <div className="text-xs font-medium text-[var(--text-muted)] mb-2">
                  Recently Completed ({completedRevisions.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {completedRevisions.slice(0, 8).map((c) => (
                    <Badge key={c.id} variant="success">
                      ✓ {c.title} (D{c.stageDay})
                    </Badge>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {state.mistakes.map((m) => {
            const q = m.question;
            const retryChoice = retryAnswers[q.id];
            const retried = retryChoice !== undefined;
            return (
              <Card
                key={m.id}
                className={`p-5 ${m.resolved ? 'opacity-70 border-emerald-500/25' : ''}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={m.resolved ? 'success' : 'danger'}>
                      {m.resolved ? 'Resolved' : 'Needs Retry'}
                    </Badge>
                    <Badge variant="accent">{SUBJECT_META[q.subject].shortLabel}</Badge>
                    <Badge variant="outline">{q.topic}</Badge>
                  </div>
                  {!m.resolved && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => resolveMistake(q.id)}
                    >
                      Mark Resolved
                    </Button>
                  )}
                </div>

                <p className="text-sm font-medium text-[var(--text-primary)] mb-3">
                  {q.question}
                </p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 mb-3">
                  {q.options.map((opt, idx) => {
                    const isRight = idx === q.correctAnswer;
                    const isRetrySel = retryChoice === idx;
                    let cls =
                      'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 hover:border-sky-500/40 text-[var(--text-primary)]';
                    if (retried) {
                      if (isRight) cls = 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300';
                      else if (isRetrySel) cls = 'border-rose-500/50 bg-rose-500/15 text-rose-300';
                    }
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          setRetryAnswers((prev) => ({ ...prev, [q.id]: idx }));
                          recordAttempt(q, idx, 35, 'revision');
                        }}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-left text-xs cursor-pointer ${cls}`}
                      >
                        <span>
                          <strong className="font-mono mr-1.5">
                            {String.fromCharCode(65 + idx)}.
                          </strong>
                          {opt}
                        </span>
                        {retried && isRight && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                        {retried && isRetrySel && !isRight && <XCircle className="h-4 w-4 text-rose-400" />}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-lg bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-secondary)]">
                  Previous wrong pick:{' '}
                  <strong className="text-rose-400">
                    {String.fromCharCode(65 + m.selectedAnswer)}
                  </strong>{' '}
                  · Correct:{' '}
                  <strong className="text-emerald-400">
                    {String.fromCharCode(65 + q.correctAnswer)}
                  </strong>
                  . {q.explanation}
                </div>
              </Card>
            );
          })}
          {state.mistakes.length === 0 && (
            <Card className="p-8 text-center text-sm text-[var(--text-muted)]">
              Your Mistake Notebook is empty! Incorrect answers from Practice, PYQ, or Mock Tests automatically appear here.
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
