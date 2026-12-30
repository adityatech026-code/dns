'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { useAppState } from '@/hooks/useAppState';
import { SUBJECT_META, getWeakestTopics } from '@/lib/utils';
import { Card, Badge, Button, PageHeader } from '@/components/ui/primitives';
import type { Difficulty, ExamCategory, Question, SubjectId } from '@/types';

export default function AIGeneratorPage() {
  const { state, aiQuestions, addAIQuestions, recordAttempt } = useAppState();
  const [subject, setSubject] = useState<SubjectId>('physics');
  const [topic, setTopic] = useState('Laws of Motion');
  const [difficulty, setDifficulty] = useState<Difficulty>('moderate');
  const [count, setCount] = useState(5);
  const [examType, setExamType] = useState<ExamCategory>('IMU_CET');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const weakest = getWeakestTopics(state.attempts, 3);

  const generate = async (override?: { subject: SubjectId; topic: string; mode: string }) => {
    setLoading(true);
    setNotice(null);
    try {
      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: override?.subject ?? subject,
          topic: override?.topic ?? topic,
          difficulty,
          count,
          examCategory: examType,
          mode: override?.mode ?? 'standard',
          existingCount: aiQuestions.length,
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        addAIQuestions(data.questions as Question[]);
        setNotice(
          data.source === 'gemini'
            ? `Generated ${data.questions.length} fresh Gemini AI questions and saved persistently.`
            : `Gemini API key not configured — added ${data.questions.length} curated practice questions from the adaptive fallback bank.`
        );
      } else {
        setNotice(data.error || 'Could not generate questions right now.');
      }
    } catch {
      setNotice('Request failed. Check server connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChallengeWeakness = () => {
    if (weakest.length > 0) {
      generate({
        subject: weakest[0].subject,
        topic: weakest[0].topic,
        mode: 'challenge_weakness',
      });
    } else {
      generate({
        subject: 'mathematics',
        topic: 'Trigonometry',
        mode: 'challenge_weakness',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Personal Question Generator"
        subtitle="Generate original IMU CET & DNS sponsorship questions powered by Google Gemini. Saved persistently & clearly tagged AI-Generated."
      />

      {/* Challenge My Weakness Banner */}
      <Card className="border-violet-500/35 bg-violet-500/10 p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-violet-300 font-semibold text-sm">
            <Zap className="h-4 w-4 text-violet-400" />
            CHALLENGE MY WEAKNESS
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {weakest.length > 0
              ? `Detected weak topic: ${weakest.map((w) => `${w.topic} (${w.accuracy}%)`).join(', ')}. Generate a targeted drill.`
              : 'No weak topics logged yet. Run a quick diagnostic challenge drill on Trigonometry & Physics fundamentals.'}
          </p>
        </div>
        <Button
          onClick={handleChallengeWeakness}
          disabled={loading}
          className="bg-violet-500 hover:bg-violet-400 text-slate-950 font-semibold shrink-0"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
          Launch Weakness Drill
        </Button>
      </Card>

      {/* Configuration Form */}
      <Card className="p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Subject</label>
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
            <label className="block text-xs text-[var(--text-muted)] mb-1">Topic</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Optics, Probability"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="easy">Easy</option>
              <option value="moderate">Moderate</option>
              <option value="difficult">Difficult</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Count</label>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value={3}>3 Questions</option>
              <option value={5}>5 Questions</option>
              <option value={8}>8 Questions</option>
              <option value={10}>10 Questions</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Exam Type</label>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value as ExamCategory)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="IMU_CET">IMU CET</option>
              <option value="SYNERGY_DNS">Synergy DNS</option>
              <option value="COMPANY_SPONSORSHIP">Company Sponsorship</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {notice ? (
            <div className="flex items-center gap-2 text-xs text-sky-300">
              <AlertCircle className="h-4 w-4 text-sky-400" />
              {notice}
            </div>
          ) : (
            <span className="text-xs text-[var(--text-muted)]">
              Saved AI question bank: <strong>{aiQuestions.length}</strong> question(s).
            </span>
          )}
          <Button onClick={() => generate()} disabled={loading} variant="primary">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Generate Questions
          </Button>
        </div>
      </Card>

      {/* Generated Question Feed */}
      <div className="space-y-4">
        {aiQuestions.map((q, idx) => {
          const chosen = selectedAnswers[q.id];
          const answered = chosen !== undefined;
          return (
            <Card key={q.id} className="p-5">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <Badge variant="outline">AI #{idx + 1}</Badge>
                <Badge variant="accent">{SUBJECT_META[q.subject]?.shortLabel ?? q.subject}</Badge>
                <Badge variant="outline">{q.topic}</Badge>
                <Badge variant="default" className="bg-violet-500/15 text-violet-300 border-violet-500/30">
                  AI-Generated
                </Badge>
                <Badge variant="outline" className="capitalize">{q.difficulty}</Badge>
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)] mb-3">
                {q.question}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isSel = chosen === optIdx;
                  const isRight = q.correctAnswer === optIdx;
                  let cls =
                    'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 hover:border-sky-500/40 text-[var(--text-primary)]';
                  if (answered) {
                    if (isRight) cls = 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300';
                    else if (isSel) cls = 'border-rose-500/50 bg-rose-500/15 text-rose-300';
                    else cls = 'border-[var(--border-subtle)] opacity-60 text-[var(--text-muted)]';
                  }
                  return (
                    <button
                      key={optIdx}
                      onClick={() => {
                        if (answered) return;
                        setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                        recordAttempt(q, optIdx, 45, 'ai_challenge');
                      }}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-xs cursor-pointer ${cls}`}
                    >
                      <span>
                        <strong className="font-mono mr-1.5">
                          {String.fromCharCode(65 + optIdx)}.
                        </strong>
                        {opt}
                      </span>
                      {answered && isRight && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                      {answered && isSel && !isRight && <XCircle className="h-4 w-4 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {answered && (
                <div className="mt-3 rounded-xl border border-sky-500/25 bg-sky-500/10 p-3 text-xs text-[var(--text-primary)]">
                  <strong className="text-sky-400">Explanation:</strong> {q.explanation}
                </div>
              )}
            </Card>
          );
        })}
        {aiQuestions.length === 0 && (
          <Card className="p-8 text-center text-sm text-[var(--text-muted)]">
            No AI-generated questions yet. Configure a topic above and click <strong>Generate Questions</strong>.
          </Card>
        )}
      </div>
    </div>
  );
}
