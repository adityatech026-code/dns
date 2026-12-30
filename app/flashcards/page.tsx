'use client';

import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CheckCircle2,
  Shuffle,
} from 'lucide-react';
import { SEED_FLASHCARDS } from '@/data/maritime/flashcards';
import { useAppState } from '@/hooks/useAppState';
import { Card, Badge, Button, PageHeader, ProgressBar } from '@/components/ui/primitives';

export default function FlashcardsPage() {
  const { state, reviewFlashcard } = useAppState();
  const [deck, setDeck] = useState<'all' | 'maritime_geography' | 'shipping_terminology'>('maritime_geography');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffled, setShuffled] = useState(false);

  const cards = useMemo(() => {
    const base =
      deck === 'all'
        ? SEED_FLASHCARDS
        : SEED_FLASHCARDS.filter((c) => c.deck === deck);
    if (!shuffled) return base;
    return [...base].sort((a, b) => a.id.localeCompare(b.id) * -1);
  }, [deck, shuffled]);

  const current = cards[index] ?? cards[0];
  const reviewedCount = cards.filter((c) => state.flashcardProgress[c.id]).length;

  const handleGrade = (quality: 'again' | 'good' | 'easy') => {
    if (!current) return;
    reviewFlashcard(current.id, quality);
    setFlipped(false);
    setIndex((i) => (i + 1) % cards.length);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maritime Flashcards"
        subtitle="Spaced-repetition decks covering 50 maritime geography landmarks and 50 core shipping terms."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setShuffled((s) => !s);
              setIndex(0);
              setFlipped(false);
            }}
          >
            <Shuffle className="h-3.5 w-3.5" />
            {shuffled ? 'Standard Order' : 'Reverse Order'}
          </Button>
        }
      />

      {/* Deck Switcher */}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={deck === 'maritime_geography' ? 'primary' : 'secondary'}
          onClick={() => {
            setDeck('maritime_geography');
            setIndex(0);
            setFlipped(false);
          }}
        >
          Maritime Geography (50)
        </Button>
        <Button
          size="sm"
          variant={deck === 'shipping_terminology' ? 'primary' : 'secondary'}
          onClick={() => {
            setDeck('shipping_terminology');
            setIndex(0);
            setFlipped(false);
          }}
        >
          Shipping Terminology (50)
        </Button>
        <Button
          size="sm"
          variant={deck === 'all' ? 'primary' : 'secondary'}
          onClick={() => {
            setDeck('all');
            setIndex(0);
            setFlipped(false);
          }}
        >
          All Cards (100)
        </Button>
      </div>

      {/* Progress */}
      <div className="max-w-2xl mx-auto space-y-2">
        <div className="flex justify-between text-xs text-[var(--text-muted)]">
          <span>
            Card {index + 1} of {cards.length}
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> {reviewedCount}/{cards.length} reviewed
          </span>
        </div>
        <ProgressBar value={reviewedCount} max={cards.length} colorClass="bg-cyan-400" />
      </div>

      {/* Flip Card */}
      {current && (
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[280px] rounded-2xl border border-sky-500/30 bg-[var(--bg-card)] p-8 text-center shadow-lg transition-all hover:border-sky-400 flex flex-col items-center justify-center gap-4 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Badge variant="accent">{current.category}</Badge>
              <Badge variant="outline" className="capitalize">
                {current.difficulty}
              </Badge>
            </div>

            {!flipped ? (
              <>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                  {current.front}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] mt-2">
                  <RotateCw className="h-3.5 w-3.5" /> Click card to reveal answer
                </span>
              </>
            ) : (
              <>
                <div className="text-xs uppercase tracking-widest text-sky-400 font-semibold">
                  Answer · {current.front}
                </div>
                <p className="text-base md:text-lg text-[var(--text-primary)] leading-relaxed max-w-lg">
                  {current.back}
                </p>
              </>
            )}
          </button>

          {/* Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setFlipped(false);
                setIndex((i) => (i - 1 + cards.length) % cards.length);
              }}
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </Button>

            {flipped ? (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleGrade('again')}
                >
                  Again (1d)
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleGrade('good')}
                >
                  Good (3d+)
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleGrade('easy')}
                >
                  Easy (4d+)
                </Button>
              </div>
            ) : (
              <Button variant="primary" size="sm" onClick={() => setFlipped(true)}>
                Reveal Answer
              </Button>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setFlipped(false);
                setIndex((i) => (i + 1) % cards.length);
              }}
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Quick Deck Summary */}
      <Card className="max-w-2xl mx-auto p-4 text-xs text-[var(--text-secondary)]">
        Tip: Use <strong>Again</strong> for unfamiliar straits or terms so they resurface tomorrow, and{' '}
        <strong>Easy</strong> to push mastered items to longer spaced-repetition intervals.
      </Card>
    </div>
  );
}
