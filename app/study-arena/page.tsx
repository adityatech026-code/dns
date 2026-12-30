'use client';

import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  XCircle,
  Bookmark,
  Lightbulb,
  FlaskConical,
} from 'lucide-react';
import { getTopicsBySubject } from '@/data/syllabus';
import { SEED_QUESTIONS } from '@/data/questions';
import { useAppState } from '@/hooks/useAppState';
import { SUBJECT_META, masteryLabel, SOURCE_META } from '@/lib/utils';
import { Card, Badge, Button, PageHeader } from '@/components/ui/primitives';
import type { SubjectId, TopicMasteryStatus } from '@/types';

const MASTERY_OPTIONS: TopicMasteryStatus[] = [
  'not_started',
  'learning',
  'practising',
  'needs_revision',
  'mastered',
];

export default function StudyArenaPage() {
  const { state, aiQuestions, recordAttempt, toggleBookmark, setTopicMastery } =
    useAppState();
  const [subject, setSubject] = useState<SubjectId>('mathematics');
  const topics = useMemo(() => getTopicsBySubject(subject), [subject]);
  const [selectedTopicName, setSelectedTopicName] = useState<string>(
    topics[0]?.name ?? ''
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [tab, setTab] = useState<'learn' | 'practice'>('learn');

  const activeTopic =
    topics.find((t) => t.name === selectedTopicName) ?? topics[0];

  const allQuestions = useMemo(
    () => [...SEED_QUESTIONS, ...aiQuestions],
    [aiQuestions]
  );

  const topicQuestions = useMemo(() => {
    const exact = allQuestions.filter(
      (q) => q.subject === subject && q.topic === activeTopic?.name
    );
    return exact.length > 0
      ? exact
      : allQuestions.filter((q) => q.subject === subject).slice(0, 8);
  }, [allQuestions, subject, activeTopic]);

  const handleSubjectChange = (sub: SubjectId) => {
    setSubject(sub);
    const first = getTopicsBySubject(sub)[0];
    setSelectedTopicName(first?.name ?? '');
    setTab('learn');
  };

  const handleAnswer = (qId: string, optionIdx: number) => {
    if (selectedAnswers[qId] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
    const q = topicQuestions.find((item) => item.id === qId);
    if (q) {
      recordAttempt(q, optionIdx, 45, 'practice');
    }
  };

  const masteryKey = activeTopic ? `${subject}:${activeTopic.name}` : '';
  const currentMastery: TopicMasteryStatus =
    state.topicMastery[masteryKey] ?? 'not_started';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Study Arena"
        subtitle="Master concepts, formulas, solved examples, and topic-wise practice drills across all IMU CET & DNS subjects."
      />

      {/* Subject Tabs */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(SUBJECT_META) as SubjectId[]).map((sub) => (
          <Button
            key={sub}
            size="sm"
            variant={subject === sub ? 'primary' : 'secondary'}
            onClick={() => handleSubjectChange(sub)}
          >
            {SUBJECT_META[sub].label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Topic Sidebar */}
        <Card className="p-3 lg:col-span-1 h-fit">
          <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {SUBJECT_META[subject].label} Topics ({topics.length})
          </div>
          <div className="space-y-1">
            {topics.map((t) => {
              const m = state.topicMastery[`${subject}:${t.name}`] ?? 'not_started';
              const active = activeTopic?.id === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelectedTopicName(t.name);
                    setTab('learn');
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30 font-medium'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] border border-transparent'
                  }`}
                >
                  <span className="truncate">{t.name}</span>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      m === 'mastered'
                        ? 'bg-emerald-400'
                        : m === 'needs_revision'
                        ? 'bg-amber-400'
                        : m === 'practising' || m === 'learning'
                        ? 'bg-sky-400'
                        : 'bg-slate-600'
                    }`}
                    title={masteryLabel(m)}
                  />
                </button>
              );
            })}
          </div>
        </Card>

        {/* Active Topic Workspace */}
        {activeTopic && (
          <div className="lg:col-span-3 space-y-5">
            <Card className="p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge variant="accent">{SUBJECT_META[subject].label}</Badge>
                    <Badge variant="outline">~{activeTopic.estimatedMinutes} min</Badge>
                  </div>
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">
                    {activeTopic.name}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {activeTopic.description}
                  </p>
                </div>

                {/* Mastery selector */}
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-medium text-[var(--text-muted)]">
                    Topic Mastery
                  </label>
                  <select
                    value={currentMastery}
                    onChange={(e) =>
                      setTopicMastery(
                        subject,
                        activeTopic.name,
                        e.target.value as TopicMasteryStatus
                      )
                    }
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-sky-500 focus:outline-none"
                  >
                    {MASTERY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {masteryLabel(opt)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Mode toggle */}
              <div className="mt-4 flex gap-2 border-t border-[var(--border-subtle)] pt-4">
                <Button
                  size="sm"
                  variant={tab === 'learn' ? 'primary' : 'secondary'}
                  onClick={() => setTab('learn')}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Concepts, Formulas & Examples
                </Button>
                <Button
                  size="sm"
                  variant={tab === 'practice' ? 'primary' : 'secondary'}
                  onClick={() => setTab('practice')}
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Practice MCQs ({topicQuestions.length})
                </Button>
              </div>
            </Card>

            {tab === 'learn' ? (
              <div className="space-y-4">
                {/* Key Concepts */}
                <Card className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="h-4 w-4 text-amber-400" />
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Key Concepts
                    </h3>
                  </div>
                  <ul className="space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-5">
                    {activeTopic.keyConcepts.map((c, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {c}
                      </li>
                    ))}
                  </ul>
                </Card>

                {/* Formulas */}
                {activeTopic.formulas.length > 0 && (
                  <Card className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Calculator className="h-4 w-4 text-sky-400" />
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        Important Formulas
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {activeTopic.formulas.map((f, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
                        >
                          <div className="text-[11px] font-medium uppercase tracking-wider text-sky-400">
                            {f.title}
                          </div>
                          <div className="mt-1 font-mono text-sm font-semibold text-[var(--text-primary)]">
                            {f.expression}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Solved Examples */}
                <Card className="p-5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
                    Solved Examples
                  </h3>
                  <div className="space-y-3">
                    {activeTopic.solvedExamples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4 space-y-2"
                      >
                        <div className="text-sm font-medium text-[var(--text-primary)]">
                          Example {idx + 1}: {ex.problem}
                        </div>
                        <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                          {ex.solution}
                        </div>
                        <Badge variant="success">Answer: {ex.answer}</Badge>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            ) : (
              <div className="space-y-4">
                {topicQuestions.map((q, idx) => {
                  const chosen = selectedAnswers[q.id];
                  const answered = chosen !== undefined;
                  const bookmarked = state.bookmarks.includes(q.id);
                  const src = SOURCE_META[q.source];

                  return (
                    <Card key={q.id} className="p-5">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline">Q{idx + 1}</Badge>
                          <Badge variant="default" className={src.badgeClass}>
                            {src.label}
                          </Badge>
                          <Badge variant="outline" className="capitalize">
                            {q.difficulty}
                          </Badge>
                        </div>
                        <button
                          onClick={() => toggleBookmark(q.id)}
                          className={`rounded-lg p-1.5 cursor-pointer ${
                            bookmarked
                              ? 'text-amber-400 bg-amber-500/10'
                              : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]'
                          }`}
                          title="Bookmark question"
                        >
                          <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <p className="text-sm font-medium text-[var(--text-primary)] mb-3">
                        {q.question}
                      </p>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isRight = q.correctAnswer === optIdx;
                          let cls =
                            'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 hover:border-sky-500/40 text-[var(--text-primary)]';
                          if (answered) {
                            if (isRight) {
                              cls =
                                'border-emerald-500/50 bg-emerald-500/15 text-emerald-300';
                            } else if (isSelected && !isRight) {
                              cls =
                                'border-rose-500/50 bg-rose-500/15 text-rose-300';
                            } else {
                              cls =
                                'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/30 text-[var(--text-muted)]';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleAnswer(q.id, optIdx)}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${cls}`}
                            >
                              <span>
                                <strong className="mr-1.5 font-mono">
                                  {String.fromCharCode(65 + optIdx)}.
                                </strong>
                                {opt}
                              </span>
                              {answered && isRight && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                              )}
                              {answered && isSelected && !isRight && (
                                <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {answered && (
                        <div className="mt-3 rounded-xl border border-sky-500/25 bg-sky-500/10 p-3 text-xs text-[var(--text-primary)] leading-relaxed">
                          <strong className="text-sky-400">Explanation:</strong>{' '}
                          {q.explanation}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
