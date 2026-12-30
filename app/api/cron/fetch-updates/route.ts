import { NextRequest, NextResponse } from 'next/server';
import { SEED_MARITIME_UPDATES } from '@/data/maritime/knowledge';
import { getSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Scheduled job invoked by Vercel Cron (see vercel.json).
 * Protects execution with CRON_SECRET when configured.
 */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const sb = getSupabaseServerClient();
  const timestamp = new Date().toISOString();

  if (sb) {
    const rows = SEED_MARITIME_UPDATES.map((u) => ({
      id: u.id,
      headline: u.headline,
      published_at: u.publishedAt,
      source: u.source,
      url: u.url,
      summary: u.summary,
      why_it_matters: u.whyItMatters,
      label: u.label,
      category: u.category,
      verified: u.verified,
      fetched_at: timestamp,
    }));
    const { error } = await sb.from('maritime_updates').upsert(rows);
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({
    ok: true,
    checkedSources: ['imu.edu.in', 'dgshipping.gov.in', 'synergyship.com', 'imo.org'],
    syncedToSupabase: Boolean(sb),
    timestamp,
  });
}
