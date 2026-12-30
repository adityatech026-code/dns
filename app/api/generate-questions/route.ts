import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateJSON, isGeminiConfigured } from '@/lib/gemini/client';
import { SEED_QUESTIONS } from '@/data/questions';
import type { Question } from '@/types';

const RequestSchema = z.object({
  subject: z.enum(['mathematics', 'physics', 'chemistry', 'english', 'gk_reasoning', 'maritime']),
  topic: z.string().min(2).max(80),
  difficulty: z.enum(['easy', 'moderate', 'difficult']),
  count: z.number().int().min(1).max(10),
  examCategory: z.enum(['IMU_CET', 'SYNERGY_DNS', 'COMPANY_SPONSORSHIP', 'GENERAL_APTITUDE']),
  mode: z.string().optional(),
});

const GeneratedItemSchema = z.object({
  question: z.string().min(8),
  options: z.tuple([z.string(), z.string(), z.string(), z.string()]),
  correctAnswer: z.number().int().min(0).max(3),
  explanation: z.string().min(8),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request parameters.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { subject, topic, difficulty, count, examCategory, mode } = parsed.data;

    if (isGeminiConfigured()) {
      const prompt = `Generate ${count} original, high-quality multiple-choice questions for the ${examCategory} maritime entrance exam.
Subject: ${subject}
Topic: ${topic}
Difficulty: ${difficulty}
Mode: ${mode === 'challenge_weakness' ? 'Targeted weakness-recovery questions testing common conceptual traps' : 'Standard exam-relevant practice'}

Rules:
- Return ONLY a JSON array of objects.
- Each object MUST have: "question" (string), "options" (array of exactly 4 concise strings), "correctAnswer" (integer 0 to 3), and "explanation" (clear concise step-by-step string).
- Never claim a question is a past-year exam question.
- Ensure mathematical/scientific accuracy.`;

      const raw = await generateJSON<unknown[]>(
        prompt,
        'You are an expert IMU CET and DNS sponsorship examination question setter. Respond strictly with valid JSON.'
      );

      if (Array.isArray(raw)) {
        const validated: Question[] = [];
        for (const item of raw) {
          const check = GeneratedItemSchema.safeParse(item);
          if (check.success) {
            validated.push({
              id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              ...check.data,
              subject,
              topic,
              difficulty,
              source: 'ai_generated',
              examCategory,
              createdAt: new Date().toISOString(),
            });
          }
        }
        if (validated.length > 0) {
          return NextResponse.json({ questions: validated, source: 'gemini' });
        }
      }
    }

    // Graceful fallback when GEMINI_API_KEY is not configured or rate-limited
    const subjectPool = SEED_QUESTIONS.filter((q) => q.subject === subject);
    const chosen = subjectPool
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(count, subjectPool.length))
      .map((q) => ({
        ...q,
        id: `ai-fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        source: 'exam_pattern_practice' as const,
        createdAt: new Date().toISOString(),
      }));

    return NextResponse.json({ questions: chosen, source: 'fallback' });
  } catch (err) {
    console.error('generate-questions error:', err);
    return NextResponse.json({ error: 'Server error generating questions.' }, { status: 500 });
  }
}
