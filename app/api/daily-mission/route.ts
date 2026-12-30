import { NextRequest, NextResponse } from 'next/server';
import { generateJSON, isGeminiConfigured } from '@/lib/gemini/client';
import { getTodayISO } from '@/lib/utils';
import type { DailyMission } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      prepDay = 1,
      dailyStudyHours = 4,
      weakTopics = [],
      dueRevisionsCount = 0,
      unresolvedMistakesCount = 0,
    } = body ?? {};

    const today = getTodayISO();

    if (isGeminiConfigured()) {
      const prompt = `Create a realistic daily study mission for Day ${prepDay} of 120 for an IMU CET + DNS Sponsorship aspirant.
Available study hours: ${dailyStudyHours}h (${dailyStudyHours * 60} minutes total).
Weak topics: ${JSON.stringify(weakTopics)}
Spaced revisions due: ${dueRevisionsCount}
Unresolved mistakes: ${unresolvedMistakesCount}

Return ONLY valid JSON matching:
{
  "date": "${today}",
  "generatedBy": "gemini",
  "rationale": "1 concise sentence explaining why this plan fits today",
  "items": [
    {
      "id": "unique-string",
      "title": "short task title",
      "subject": "Mathematics|Physics|Chemistry|English|GK|Maritime|Interview|Revision",
      "targetDescription": "concrete measurable target",
      "estimatedMinutes": number,
      "completed": false,
      "href": "/study-arena|/pyq|/flashcards|/interview|/revision|/mock-tests"
    }
  ]
}
Include 6-7 realistic items summing close to ${dailyStudyHours * 60} minutes.`;

      const mission = await generateJSON<DailyMission>(
        prompt,
        'You are an adaptive study planner for IMU CET and DNS sponsorship preparation. Return strictly JSON.'
      );
      if (mission && Array.isArray(mission.items) && mission.items.length >= 3) {
        return NextResponse.json({ mission, source: 'gemini' });
      }
    }

    return NextResponse.json({ mission: null, source: 'fallback' });
  } catch (err) {
    console.error('daily-mission error:', err);
    return NextResponse.json({ error: 'Could not adapt daily mission.' }, { status: 500 });
  }
}
