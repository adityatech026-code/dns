import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateText, isGeminiConfigured } from '@/lib/gemini/client';

const MentorSchema = z.object({
  message: z.string().min(1).max(1500),
  context: z
    .object({
      candidateName: z.string().optional(),
      prepDay: z.number().optional(),
      dailyStudyHours: z.number().optional(),
      weakTopics: z.array(z.string()).optional(),
      totalAttempts: z.number().optional(),
      mockCount: z.number().optional(),
      unresolvedMistakes: z.number().optional(),
    })
    .optional(),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() }))
    .optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = MentorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid mentor request.' }, { status: 400 });
    }

    const { message, context, history } = parsed.data;

    if (isGeminiConfigured()) {
      const ctxLines = [
        `Candidate: ${context?.candidateName ?? 'Cadet Aspirant'}`,
        `Preparation Day: ${context?.prepDay ?? 1} of 120`,
        `Daily study target: ${context?.dailyStudyHours ?? 4}h`,
        `Weak topics: ${(context?.weakTopics ?? []).join(', ') || 'None detected yet'}`,
        `Total MCQ attempts: ${context?.totalAttempts ?? 0}`,
        `Mock tests taken: ${context?.mockCount ?? 0}`,
        `Unresolved mistakes: ${context?.unresolvedMistakes ?? 0}`,
      ].join('\n');

      const recentHistory = (history ?? [])
        .map((m) => `${m.role === 'user' ? 'Student' : 'Mentor'}: ${m.content}`)
        .join('\n');

      const prompt = `Student Progress Context:\n${ctxLines}\n\nRecent Conversation:\n${recentHistory}\n\nStudent Question: ${message}`;
      const reply = await generateText(
        prompt,
        'You are the DNS Command Centre AI Mentor — an experienced Merchant Navy officer and IMU CET / DNS sponsorship coach. Explain simply first, then deepen with exam tips. Keep answers structured, concise, honest, and practical. Never invent official exam dates.'
      );

      if (reply) {
        return NextResponse.json({ reply, source: 'gemini' });
      }
    }

    // Helpful offline fallback
    const weakNote =
      context?.weakTopics && context.weakTopics.length > 0
        ? `Based on your local data, focus first on: ${context.weakTopics.join(', ')}.`
        : 'Start attempting questions in the Study Arena so I can pinpoint your weakest topics.';

    return NextResponse.json({
      source: 'fallback',
      reply: `I received your question: "${message}"\n\n${weakNote}\n\nTip: To unlock full live Google Gemini tutoring responses, add your GEMINI_API_KEY to .env.local (never prefixed with NEXT_PUBLIC_). Meanwhile, you can use all 130 seeded MCQs, 100 flashcards, Study Arena formulas, and 120-day roadmap offline.`,
    });
  } catch (err) {
    console.error('mentor API error:', err);
    return NextResponse.json({ error: 'Mentor endpoint error.' }, { status: 500 });
  }
}
