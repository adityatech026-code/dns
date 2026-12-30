'use client';

import React, { useState, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Send,
  Loader2,
  BookOpen,
  Award,
  History,
} from 'lucide-react';
import { SEED_INTERVIEW_QUESTIONS } from '@/data/maritime/interviews';
import { COMPANY_PROFILES } from '@/data/maritime/knowledge';
import { useAppState } from '@/hooks/useAppState';
import { Card, Badge, Button, PageHeader, ProgressBar } from '@/components/ui/primitives';
import type { InterviewCategory, InterviewEvaluation } from '@/types';

export default function InterviewAcademyPage() {
  const { state, addInterviewSession } = useAppState();
  const [tab, setTab] = useState<'simulator' | 'bank' | 'history'>('simulator');
  const [company, setCompany] = useState('Synergy Marine Group');
  const [category, setCategory] = useState<InterviewCategory | 'mixed'>('personal');
  const [bankFilter, setBankFilter] = useState<InterviewCategory | 'all'>('all');

  // Simulator state
  const [currentQuestion, setCurrentQuestion] = useState(
    SEED_INTERVIEW_QUESTIONS[0].question
  );
  const [answer, setAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [latestEval, setLatestEval] = useState<InterviewEvaluation | null>(null);
  const [turns, setTurns] = useState<
    { question: string; userAnswer: string; evaluation: InterviewEvaluation }[]
  >([]);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const speakQuestion = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
  };

  const toggleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRec) {
      alert('Speech recognition is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (SpeechRec as any)();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) {
        setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const submitAnswer = async () => {
    if (!answer.trim() || evaluating) return;
    setEvaluating(true);
    try {
      const res = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company,
          category,
          question: currentQuestion,
          userAnswer: answer.trim(),
        }),
      });
      const data = await res.json();
      const ev = data.evaluation as InterviewEvaluation;
      if (ev) {
        setLatestEval(ev);
        setTurns((prev) => [
          ...prev,
          { question: currentQuestion, userAnswer: answer.trim(), evaluation: ev },
        ]);
        setAnswer('');
        if (ev.followUpQuestion) {
          setCurrentQuestion(ev.followUpQuestion);
        }
      }
    } finally {
      setEvaluating(false);
    }
  };

  const saveSession = () => {
    if (turns.length === 0) return;
    const avg = Number(
      (turns.reduce((s, t) => s + t.evaluation.score, 0) / turns.length).toFixed(1)
    );
    addInterviewSession({
      id: `isess-${Date.now()}`,
      company,
      category,
      startedAt: new Date().toISOString(),
      averageScore: avg,
      turns,
    });
    setTurns([]);
    setLatestEval(null);
    setTab('history');
  };

  const pickRandomQuestion = () => {
    const filtered =
      category === 'mixed'
        ? SEED_INTERVIEW_QUESTIONS
        : SEED_INTERVIEW_QUESTIONS.filter((q) => q.category === category);
    const chosen = filtered[Math.floor(Math.random() * filtered.length)];
    if (chosen) {
      setCurrentQuestion(chosen.question);
      setLatestEval(null);
    }
  };

  const bankQuestions =
    bankFilter === 'all'
      ? SEED_INTERVIEW_QUESTIONS
      : SEED_INTERVIEW_QUESTIONS.filter((q) => q.category === bankFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Interview Academy"
        subtitle="Prepare honestly for Synergy Marine & DNS sponsorship interviews with voice input, spoken prompts & 10-point feedback."
      />

      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={tab === 'simulator' ? 'primary' : 'secondary'}
          onClick={() => setTab('simulator')}
        >
          <Mic className="h-3.5 w-3.5" /> AI Mock Interview
        </Button>
        <Button
          size="sm"
          variant={tab === 'bank' ? 'primary' : 'secondary'}
          onClick={() => setTab('bank')}
        >
          <BookOpen className="h-3.5 w-3.5" /> Question Bank (80)
        </Button>
        <Button
          size="sm"
          variant={tab === 'history' ? 'primary' : 'secondary'}
          onClick={() => setTab('history')}
        >
          <History className="h-3.5 w-3.5" /> History ({state.interviewSessions.length})
        </Button>
      </div>

      {tab === 'simulator' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {/* Config */}
            <Card className="p-4 flex flex-wrap items-center gap-3">
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              >
                {COMPANY_PROFILES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
                <option value="General Merchant Navy Panel">
                  General Merchant Navy Panel
                </option>
              </select>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as InterviewCategory | 'mixed')}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="personal">Personal Interview</option>
                <option value="technical">Technical Maritime</option>
                <option value="situational">Situational / Ethics</option>
                <option value="company">Company Awareness</option>
                <option value="mixed">Mixed Panel</option>
              </select>

              <Button size="sm" variant="secondary" onClick={pickRandomQuestion}>
                New Question
              </Button>

              {turns.length > 0 && (
                <Button size="sm" variant="primary" onClick={saveSession} className="ml-auto">
                  Finish & Save Session ({turns.length})
                </Button>
              )}
            </Card>

            {/* Active Question */}
            <Card className="p-6 space-y-4 border-sky-500/30">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Badge variant="accent" className="mb-2">
                    Panel Question · {company}
                  </Badge>
                  <h2 className="text-lg md:text-xl font-semibold text-[var(--text-primary)] leading-snug">
                    {currentQuestion}
                  </h2>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => speakQuestion(currentQuestion)}
                  title="Listen to question"
                >
                  <Volume2 className="h-4 w-4" />
                </Button>
              </div>

              <textarea
                rows={5}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your spoken response clearly, or click the microphone to dictate…"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-sky-500 focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                  variant={listening ? 'danger' : 'secondary'}
                  size="sm"
                  onClick={toggleVoiceInput}
                >
                  {listening ? (
                    <>
                      <MicOff className="h-4 w-4" /> Stop Listening
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" /> Voice Answer
                    </>
                  )}
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={submitAnswer}
                  disabled={evaluating || !answer.trim()}
                >
                  {evaluating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Evaluate Answer
                </Button>
              </div>
            </Card>
          </div>

          {/* Honest Evaluation Panel */}
          <Card className="p-5 space-y-4 h-fit">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Interviewer Evaluation
              </h3>
            </div>

            {latestEval ? (
              <div className="space-y-4 text-xs">
                <div className="flex items-baseline justify-between">
                  <span className="text-[var(--text-secondary)]">Overall Score</span>
                  <span className="text-3xl font-bold font-mono text-sky-400">
                    {latestEval.score}/10
                  </span>
                </div>
                <div className="space-y-2">
                  {[
                    ['Confidence', latestEval.confidenceScore],
                    ['Clarity', latestEval.clarityScore],
                    ['Relevance', latestEval.relevanceScore],
                    ['Structure', latestEval.structureScore],
                  ].map(([label, val]) => (
                    <div key={String(label)} className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-[var(--text-muted)]">{label}</span>
                        <span className="font-mono text-[var(--text-primary)]">{val}/10</span>
                      </div>
                      <ProgressBar value={Number(val) * 10} />
                    </div>
                  ))}
                </div>

                <div>
                  <div className="font-semibold text-emerald-400 mb-1">Strengths</div>
                  <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                    {latestEval.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="font-semibold text-amber-400 mb-1">Critique / Improvements</div>
                  <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                    {latestEval.mistakes.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-sky-500/25 bg-sky-500/10 p-3 space-y-1">
                  <div className="font-semibold text-sky-400">Suggested Improved Answer</div>
                  <p className="text-[var(--text-primary)] leading-relaxed">
                    {latestEval.improvedAnswer}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Submit an answer to receive an honest, constructive critique on confidence,
                clarity, relevance, and structure — plus a tailored follow-up question.
              </p>
            )}
          </Card>
        </div>
      )}

      {tab === 'bank' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', 'personal', 'technical', 'situational', 'company'] as const).map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={bankFilter === cat ? 'primary' : 'secondary'}
                onClick={() => setBankFilter(cat)}
                className="capitalize"
              >
                {cat === 'all' ? 'All (80)' : cat}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {bankQuestions.map((q) => (
              <Card key={q.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="accent" className="capitalize">
                    {q.category}
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setCurrentQuestion(q.question);
                      setLatestEval(null);
                      setTab('simulator');
                    }}
                  >
                    Practice →
                  </Button>
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {q.question}
                </h3>
                <ul className="list-disc pl-4 text-xs text-[var(--text-secondary)] space-y-0.5">
                  {q.keyPoints.map((kp, i) => (
                    <li key={i}>{kp}</li>
                  ))}
                </ul>
                <p className="text-[11px] text-sky-400">Tip: {q.sampleFramework}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-3">
          {state.interviewSessions.map((sess) => (
            <Card key={sess.id} className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {sess.company}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {new Date(sess.startedAt).toLocaleString()} · {sess.turns.length} question(s)
                  </p>
                </div>
                <Badge variant={sess.averageScore >= 7 ? 'success' : 'warning'}>
                  Avg: {sess.averageScore}/10
                </Badge>
              </div>
            </Card>
          ))}
          {state.interviewSessions.length === 0 && (
            <Card className="p-8 text-center text-sm text-[var(--text-muted)]">
              No saved interview sessions yet. Complete a practice round and click &ldquo;Finish &amp; Save Session&rdquo;.
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
