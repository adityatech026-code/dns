import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateJSON, isGeminiConfigured } from '@/lib/gemini/client';
import type { InterviewEvaluation } from '@/types';

const InterviewSchema = z.object({
  company: z.string().min(2),
  category: z.string().min(2),
  question: z.string().min(5),
  userAnswer: z.string().min(2),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = InterviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid interview input.' }, { status: 400 });
    }

    const { company, category, question, userAnswer } = parsed.data;

    if (isGeminiConfigured()) {
      const prompt = `You are a strict, realistic Merchant Navy DNS Sponsorship interview panelist for ${company}.
Category: ${category}
Question asked: "${question}"
Candidate's answer: "${userAnswer}"

Evaluate honestly on a 1–10 scale. Never blindly praise weak answers.
Return ONLY valid JSON with these exact keys:
{
  "score": number (1-10),
  "confidenceScore": number (1-10),
  "clarityScore": number (1-10),
  "relevanceScore": number (1-10),
  "structureScore": number (1-10),
  "strengths": string[] (2 concise items),
  "mistakes": string[] (2 honest constructive critiques),
  "improvedAnswer": string (concise, natural model response),
  "followUpQuestion": string (logical next panel question)
}`;

      const result = await generateJSON<InterviewEvaluation>(
        prompt,
        'Be constructive, direct, and maritime-accurate. Return strictly valid JSON.'
      );

      if (result && typeof result.score === 'number') {
        return NextResponse.json({ evaluation: result, source: 'gemini' });
      }
    }

    // Honest deterministic heuristic fallback when Gemini key is absent
    const wordCount = userAnswer.trim().split(/\s+/).length;
    const isShort = wordCount < 18;
    const hasMaritimeTerms = /(ship|deck|sea|safety|imo|solas|marpol|captain|officer|navigation|discipline|team|cargo|synergy|dns|imu)/i.test(
      userAnswer
    );

    const score = Math.min(9, Math.max(3, (isShort ? 4 : 6) + (hasMaritimeTerms ? 2 : 0)));
    const evaluation: InterviewEvaluation = {
      score,
      confidenceScore: isShort ? 5 : 7,
      clarityScore: isShort ? 5 : 7,
      relevanceScore: hasMaritimeTerms ? 8 : 5,
      structureScore: wordCount >= 35 ? 7 : 5,
      strengths: [
        hasMaritimeTerms
          ? 'Included relevant maritime / officer vocabulary.'
          : 'Attempted a direct response to the panel prompt.',
        wordCount >= 20
          ? 'Provided sufficient detail to evaluate thought process.'
          : 'Kept the response brief and to the point.',
      ],
      mistakes: [
        isShort
          ? 'Answer is too brief for a sponsorship panel — aim for 45–75 seconds with a concrete example.'
          : 'Add a sharper personal example or measurable detail to make your answer memorable.',
        !hasMaritimeTerms
          ? 'Connect your answer directly to Deck Officer duties, safety culture, or shipboard life.'
          : 'Configure GEMINI_API_KEY in .env.local for deep line-by-line AI panel critique.',
      ],
      improvedAnswer:
        'Lead with a clear direct statement, support it with one real-life example (academics, sports, or discipline), and close by linking the trait to safe, reliable watchkeeping as a Deck Cadet.',
      followUpQuestion:
        'Good — now explain a real situation where you stayed calm under pressure or worked effectively in a team.',
    };

    return NextResponse.json({ evaluation, source: 'fallback' });
  } catch (err) {
    console.error('interview API error:', err);
    return NextResponse.json({ error: 'Evaluation failed.' }, { status: 500 });
  }
}
