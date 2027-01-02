/**
 * Supabase data access for the BuySmart admin analytics desk.
 * Reads page-view history and live presence; writes only view-duration deltas.
 */
import { requireSupabase, supabaseConfigured } from './supabase';
import type { AnalyticsEvent, PresenceRow } from './analytics-metrics';

export type AnalyticsLoadResult = {
  events: AnalyticsEvent[];
  presence: PresenceRow[];
  eventsError: string | null;
  presenceError: string | null;
};

const PAGE_SIZE = 1000;
const MAX_EVENT_ROWS = 20_000;

export async function loadSiteAnalyticsEvents(daysBack = 180): Promise<{ events: AnalyticsEvent[]; error: string | null }> {
  if (!supabaseConfigured) return { events: [], error: 'Supabase is not configured for this site build.' };
  try {
    const client = requireSupabase();
    const since = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000).toISOString();
    const all: AnalyticsEvent[] = [];
    let from = 0;
    for (let page = 0; page < MAX_EVENT_ROWS / PAGE_SIZE; page += 1) {
      const { data, error } = await client
        .from('analytics_events')
        .select('id, visitor_id, session_id, path, title, referrer, device, browser, country, city, view_duration_seconds, created_at')
        .gte('created_at', since)
        .order('created_at', { ascending: false })
        .range(from, from + PAGE_SIZE - 1);
      if (error) return { events: all, error: error.message };
      const rows = (data || []) as AnalyticsEvent[];
      all.push(...rows);
      if (rows.length < PAGE_SIZE) break;
      from += PAGE_SIZE;
    }
    return { events: all, error: null };
  } catch (error) {
    return { events: [], error: error instanceof Error ? error.message : 'Could not load analytics.' };
  }
}

export async function loadSitePresence(): Promise<{ presence: PresenceRow[]; error: string | null }> {
  if (!supabaseConfigured) return { presence: [], error: 'Supabase is not configured for this site build.' };
  try {
    const client = requireSupabase();
    // Only rows active in the last 10 minutes matter for "online now".
    const cutoff = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data, error } = await client
      .from('site_presence')
      .select('id, visitor_id, path, title, device, country, city, signed_in_role, signed_in_name, last_seen, started_at')
      .gte('last_seen', cutoff)
      .order('last_seen', { ascending: false })
      .limit(500);
    if (error) return { presence: [], error: error.message };
    return { presence: (data || []) as PresenceRow[], error: null };
  } catch (error) {
    return { presence: [], error: error instanceof Error ? error.message : 'Could not load presence.' };
  }
}

export async function loadSiteAnalytics(daysBack = 180): Promise<AnalyticsLoadResult> {
  const [eventsResult, presenceResult] = await Promise.all([
    loadSiteAnalyticsEvents(daysBack),
    loadSitePresence(),
  ]);
  return {
    events: eventsResult.events,
    presence: presenceResult.presence,
    eventsError: eventsResult.error,
    presenceError: presenceResult.error,
  };
}

/**
 * Add extra view-duration seconds to a page-view row.
 * Attempts the atomic DB function first; falls back to read-then-write when not installed.
 */
export async function addRemoteViewDuration(rowId: string, extraSeconds: number) {
  if (!supabaseConfigured || !rowId || extraSeconds <= 0) return;
  const client = requireSupabase();
  const { error: rpcError } = await client.rpc('add_pageview_duration', {
    target_id: rowId,
    extra_seconds: extraSeconds,
  });
  if (!rpcError) return;
  const { data } = await client
    .from('analytics_events')
    .select('view_duration_seconds')
    .eq('id', rowId)
    .maybeSingle();
  if (!data) return;
  await client
    .from('analytics_events')
    .update({ view_duration_seconds: Math.min(3600, Number(data.view_duration_seconds || 0) + extraSeconds) })
    .eq('id', rowId);
}