'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Bookmark,
  CheckCircle2,
  XCircle,
  Info,
} from 'lucide-react';
import { SEED_QUESTIONS } from '@/data/questions';
import { useAppState } from '@/hooks/useAppState';
import { SOURCE_META, SUBJECT_META } from '@/lib/utils';
import { Card, Badge, PageHeader } from '@/components/ui/primitives';
import type { Difficulty, QuestionSource, SubjectId } from '@/types';

export default function PYQPage() {
  const { state, aiQuestions, recordAttempt, toggleBookmark } = useAppState();
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState<SubjectId | 'all'>('all');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [source, setSource] = useState<QuestionSource | 'all'>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const allQuestions = useMemo(
    () => [...SEED_QUESTIONS, ...aiQuestions],
    [aiQuestions]
  );

  const filtered = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return allQuestions.filter((q) => {
      if (subject !== 'all' && q.subject !== subject) return false;
      if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
      if (source !== 'all' && q.source !== source) return false;
      if (onlyBookmarked && !state.bookmarks.includes(q.id)) return false;
      if (
        qLower &&
        !q.question.toLowerCase().includes(qLower) &&
        !q.topic.toLowerCase().includes(qLower)
      ) {
        return false;
      }
      return true;
    });
  }, [allQuestions, search, subject, difficulty, source, onlyBookmarked, state.bookmarks]);

  const handleSelect = (qId: string, optIdx: number) => {
    if (selectedAnswers[qId] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }));
    const q = allQuestions.find((item) => item.id === qId);
    if (q) recordAttempt(q, optIdx, 40, 'pyq');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Previous Year Questions & Question Bank"
        subtitle={`Explore ${allQuestions.length} categorised questions across IMU CET, Synergy DNS & company sponsorship patterns.`}
      />

      {/* Authenticity Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-sky-500/25 bg-sky-500/10 p-3.5 text-xs text-sky-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-sky-400" />
        <span>
          <strong>Strict Authenticity Guarantee:</strong> Seeded questions are transparently labeled as{' '}
          <em>Exam-Pattern Practice</em>, and Gemini creations are labeled <em>AI-Generated</em>.
          No AI-generated question is ever misrepresented as a verified Previous Year Question (PYQ).
        </span>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question text or topic…"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] focus:border-sky-500 focus:outline-none"
            />
          </div>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value as SubjectId | 'all')}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Subjects</option>
            {(Object.keys(SUBJECT_META) as SubjectId[]).map((s) => (
              <option key={s} value={s}>
                {SUBJECT_META[s].label}
              </option>
            ))}
          </select>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty | 'all')}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="moderate">Moderate</option>
            <option value="difficult">Difficult</option>
          </select>
          <select
            value={source}
            onChange={(e) => setSource(e.target.value as QuestionSource | 'all')}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Sources</option>
            {(Object.keys(SOURCE_META) as QuestionSource[]).map((src) => (
              <option key={src} value={src}>
                {SOURCE_META[src].label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Showing {filtered.length} question(s)</span>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyBookmarked}
              onChange={(e) => setOnlyBookmarked(e.target.checked)}
              className="accent-sky-500"
            />
            Bookmarked only ({state.bookmarks.length})
          </label>
        </div>
      </Card>

      {/* Questions List */}
      <div className="space-y-4">
        {filtered.slice(0, 40).map((q, idx) => {
          const chosen = selectedAnswers[q.id];
          const answered = chosen !== undefined;
          const bookmarked = state.bookmarks.includes(q.id);
          const src = SOURCE_META[q.source];

          return (
            <Card key={q.id} className="p-5">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">#{idx + 1}</Badge>
                  <Badge variant="accent">{SUBJECT_META[q.subject].shortLabel}</Badge>
                  <Badge variant="outline">{q.topic}</Badge>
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
                >
                  <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
                </button>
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
                      onClick={() => handleSelect(q.id, optIdx)}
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
        {filtered.length === 0 && (
          <Card className="p-8 text-center text-sm text-[var(--text-muted)]">
            No questions match your current filters.
          </Card>
        )}
      </div>
    </div>
  );
}
