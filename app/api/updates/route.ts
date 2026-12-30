import { NextResponse } from 'next/server';
import { SEED_MARITIME_UPDATES } from '@/data/maritime/knowledge';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { data, error } = await sb
        .from('maritime_updates')
        .select('*')
        .order('published_at', { ascending: false })
        .limit(20);

      if (!error && Array.isArray(data) && data.length > 0) {
        return NextResponse.json({
          updates: data.map((row) => ({
            id: row.id,
            headline: row.headline,
            publishedAt: row.published_at,
            source: row.source,
            url: row.url,
            summary: row.summary,
            whyItMatters: row.why_it_matters,
            label: row.label,
            category: row.category,
            verified: row.verified,
          })),
          fetchedAt: new Date().toISOString(),
          source: 'supabase',
        });
      }
    }

    // Verified reference bookmark fallback (never fabricates news)
    return NextResponse.json({
      updates: SEED_MARITIME_UPDATES,
      fetchedAt: new Date().toISOString(),
      source: 'verified_bookmarks',
    });
  } catch (err) {
    console.error('updates API error:', err);
    return NextResponse.json({
      updates: SEED_MARITIME_UPDATES,
      fetchedAt: new Date().toISOString(),
      source: 'fallback',
    });
  }
}
