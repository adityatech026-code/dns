'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, Trash2, Loader2 } from 'lucide-react';
import { useAppState } from '@/hooks/useAppState';
import { getWeakestTopics, getPreparationDay } from '@/lib/utils';

export function MentorDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state, addMentorMessage, clearMentorHistory } = useAppState();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.mentorHistory, open]);

  const sendMessage = async (text?: string) => {
    const prompt = (text ?? input).trim();
    if (!prompt || loading) return;
    setInput('');
    addMentorMessage('user', prompt);
    setLoading(true);

    try {
      const weak = getWeakestTopics(state.attempts, 3);
      const res = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          context: {
            candidateName: state.preferences.candidateName,
            prepDay: getPreparationDay(state.preferences.startDate),
            dailyStudyHours: state.preferences.dailyStudyHours,
            weakTopics: weak.map((w) => `${w.topic} (${w.accuracy}%)`),
            totalAttempts: state.attempts.length,
            mockCount: state.mockResults.length,
            unresolvedMistakes: state.mistakes.filter((m) => !m.resolved).length,
          },
          history: state.mentorHistory.slice(-6),
        }),
      });
      const data = await res.json();
      addMentorMessage(
        'assistant',
        data.reply || 'Unable to generate a response right now. Please try again.'
      );
    } catch {
      addMentorMessage(
        'assistant',
        'Network issue reaching the AI Mentor endpoint. Check your connection or try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  const quickPrompts = [
    'Explain Archimedes’ Principle & ship draft simply',
    'Give me a quick 3-hour revision plan for today',
    'Ask me 1 tough Synergy DNS interview question',
    'Summarize IMO, SOLAS, MARPOL & STCW',
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-sidebar)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                AI Personal Mentor
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Context-aware · Day {getPreparationDay(state.preferences.startDate)} of 120
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={clearMentorHistory}
              title="Reset conversation"
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              title="Close mentor"
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {state.mentorHistory.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-sky-500 text-slate-950 font-medium rounded-br-sm'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-bl-sm'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] px-1">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
              Analysing your progress & drafting response…
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Quick prompts */}
        <div className="border-t border-[var(--border-subtle)] px-4 pt-3 pb-1 flex gap-1.5 overflow-x-auto">
          {quickPrompts.map((p) => (
            <button
              key={p}
              onClick={() => sendMessage(p)}
              className="shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-sky-500/40 hover:text-[var(--text-primary)] cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-2 p-4 pt-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask concepts, study plans, or interview tips…"
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-sky-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 text-slate-950 hover:bg-sky-400 disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
