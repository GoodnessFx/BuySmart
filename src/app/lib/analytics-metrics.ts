/**
 * Pure analytics helpers for the BuySmart admin analytics desk.
 * No browser or network access here so every rule is unit-testable.
 */

export type AnalyticsEvent = {
  id: string;
  visitor_id: string;
  session_id: string;
  path: string;
  title: string | null;
  referrer: string | null;
  device: 'Desktop' | 'Mobile' | 'Tablet' | string;
  browser: string | null;
  country: string | null;
  city: string | null;
  view_duration_seconds: number;
  created_at: string;
};

export type PresenceRow = {
  id: string;
  visitor_id: string;
  path: string | null;
  title: string | null;
  device: string | null;
  country: string | null;
  city: string | null;
  signed_in_role: string | null;
  signed_in_name: string | null;
  last_seen: string;
  started_at: string | null;
};

export type DatePreset =
  | 'today'
  | 'yesterday'
  | 'last7'
  | 'last30'
  | 'last90'
  | 'all'
  | 'custom';

export type DateRange = { start: Date; end: Date; label: string; preset: DatePreset };

export const ONLINE_WINDOW_MS = 90_000; // a visitor counts as "online now" if seen in the last 90 seconds
export const SESSION_GAP_MS = 30 * 60_000; // a new visit starts after 30 quiet minutes

export const ANALYTICS_TIME_ZONE = 'Africa/Lagos';

/** YYYY-MM-DD for a date in Lagos time, used as the "day" bucket. */
export function dayKey(value: string | Date): string {
  try {
    const date = typeof value === 'string' ? new Date(value) : value;
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: ANALYTICS_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

/** Start of the calendar day (in Lagos time) for a given date. */
export function startOfLagosDay(date: Date): Date {
  const key = dayKey(date);
  return new Date(`${key}T00:00:00+01:00`);
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

export function buildDateRange(
  preset: DatePreset,
  now: Date = new Date(),
  custom?: { start: string; end: string },
): DateRange {
  const todayStart = startOfLagosDay(now);
  const tomorrowStart = addDays(todayStart, 1);
  const dayMs = 24 * 60 * 60 * 1000;

  switch (preset) {
    case 'today':
      return { preset, label: 'Today', start: todayStart, end: tomorrowStart };
    case 'yesterday':
      return { preset, label: 'Yesterday', start: addDays(todayStart, -1), end: todayStart };
    case 'last7':
      return { preset, label: 'Last 7 days', start: addDays(todayStart, -6), end: tomorrowStart };
    case 'last30':
      return { preset, label: 'Last 30 days', start: addDays(todayStart, -29), end: tomorrowStart };
    case 'last90':
      return { preset, label: 'Last 90 days', start: addDays(todayStart, -89), end: tomorrowStart };
    case 'all':
      return { preset, label: 'All time', start: new Date(0), end: tomorrowStart };
    case 'custom': {
      const start = custom?.start ? new Date(`${custom.start}T00:00:00+01:00`) : addDays(todayStart, -6);
      const endBase = custom?.end ? new Date(`${custom.end}T00:00:00+01:00`) : todayStart;
      const end = addDays(endBase, 1);
      const safeStart = start.getTime() <= end.getTime() ? start : addDays(end, -1);
      return {
        preset,
        label: `${dayKey(safeStart)} to ${dayKey(addDays(end, -1))}`,
        start: safeStart,
        end,
      };
    }
    default:
      return { preset: 'last7', label: 'Last 7 days', start: addDays(todayStart, -6), end: tomorrowStart };
  }
}

export function filterEventsInRange(events: AnalyticsEvent[], range: DateRange): AnalyticsEvent[] {
  const startMs = range.start.getTime();
  const endMs = range.end.getTime();
  return events.filter((event) => {
    const t = new Date(event.created_at).getTime();
    return Number.isFinite(t) && t >= startMs && t < endMs;
  });
}

export type DaySeriesPoint = { date: string; visitors: number; pageViews: number; sessions: number };

/** Daily visitors / page views / sessions between start and end (Lagos days). */
export function buildDailySeries(events: AnalyticsEvent[], range: DateRange): DaySeriesPoint[] {
  const days: string[] = [];
  const cursor = new Date(range.start.getTime());
  const end = range.end;
  let first = events.reduce<string>((acc, e) => {
    const k = dayKey(e.created_at);
    return k && (acc === '' || k < acc) ? k : acc;
  }, '');
  if (range.preset === 'all' && first && first < dayKey(cursor)) {
    cursor.setTime(new Date(`${first}T00:00:00+01:00`).getTime());
  }
  let guard = 0;
  while (cursor.getTime() < end.getTime() && guard < 400) {
    days.push(dayKey(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    guard += 1;
  }
  if (days.length === 0) days.push(dayKey(range.end ? addDays(range.end, -1) : new Date()));

  const byDay = new Map<string, { visitors: Set<string>; pages: number; sessions: Set<string> }>();
  for (const d of days) byDay.set(d, { visitors: new Set(), pages: 0, sessions: new Set() });

  for (const event of filterEventsInRange(events, range)) {
    const key = dayKey(event.created_at);
    const bucket = byDay.get(key);
    if (!bucket) continue;
    bucket.pages += 1;
    bucket.visitors.add(event.visitor_id);
    bucket.sessions.add(event.session_id);
  }

  return days.map((date) => {
    const bucket = byDay.get(date)!;
    return { date, visitors: bucket.visitors.size, pageViews: bucket.pages, sessions: bucket.sessions.size };
  });
}

export type TopRow = { name: string; hits: number; visitors: number };

export function topBy(events: AnalyticsEvent[], key: (event: AnalyticsEvent) => string | null | undefined, limit = 8): TopRow[] {
  const map = new Map<string, { hits: number; visitors: Set<string> }>();
  for (const event of events) {
    const name = (key(event) || '').trim() || 'Unknown';
    const entry = map.get(name) || { hits: 0, visitors: new Set<string>() };
    entry.hits += 1;
    entry.visitors.add(event.visitor_id);
    map.set(name, entry);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, hits: value.hits, visitors: value.visitors.size }))
    .sort((a, b) => b.hits - a.hits || b.visitors - a.visitors || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export type Summary = {
  visitors: number;
  pageViews: number;
  sessions: number;
  avgPagesPerVisitor: number;
  avgTimeSeconds: number;
  newVisitors: number;
  returningVisitors: number;
  bounceRate: number; // sessions with exactly 1 page view
};

/** Whether a visitor was already seen before this range (used for new vs returning). */
export function summarize(events: AnalyticsEvent[], range: DateRange, allEvents: AnalyticsEvent[] = events): Summary {
  const inRange = filterEventsInRange(events, range);
  const visitors = new Set(inRange.map((e) => e.visitor_id));
  const sessions = new Set(inRange.map((e) => e.session_id));
  const startMs = range.start.getTime();

  const seenBefore = new Set<string>();
  for (const event of allEvents) {
    if (new Date(event.created_at).getTime() < startMs) seenBefore.add(event.visitor_id);
  }

  const pagesPerSession = new Map<string, number>();
  for (const event of inRange) {
    pagesPerSession.set(event.session_id, (pagesPerSession.get(event.session_id) || 0) + 1);
  }
  const bounces = [...pagesPerSession.values()].filter((count) => count === 1).length;
  const totalDuration = inRange.reduce((sum, e) => sum + (Number(e.view_duration_seconds) || 0), 0);
  const durationSamples = inRange.filter((e) => Number(e.view_duration_seconds) > 0).length || inRange.length || 1;

  const returning = [...visitors].filter((id) => seenBefore.has(id)).length;
  const fresh = visitors.size - returning;

  return {
    visitors: visitors.size,
    pageViews: inRange.length,
    sessions: sessions.size,
    avgPagesPerVisitor: visitors.size ? Number((inRange.length / visitors.size).toFixed(2)) : 0,
    avgTimeSeconds: inRange.length ? Math.round(totalDuration / durationSamples) : 0,
    newVisitors: fresh,
    returningVisitors: returning,
    bounceRate: sessions.size ? Math.round((bounces / sessions.size) * 100) : 0,
  };
}

/** Visitors active in the last ONLINE_WINDOW_MS, newest first, one row per live session. */
export function whoIsOnlineNow(presence: PresenceRow[], now: Date = new Date()): PresenceRow[] {
  const cutoff = now.getTime() - ONLINE_WINDOW_MS;
  const latest = new Map<string, PresenceRow>();
  for (const row of presence) {
    const t = new Date(row.last_seen).getTime();
    if (!Number.isFinite(t) || t < cutoff) continue;
    const existing = latest.get(row.id);
    if (!existing || new Date(existing.last_seen).getTime() < t) latest.set(row.id, row);
  }
  return [...latest.values()].sort((a, b) => new Date(b.last_seen).getTime() - new Date(a.last_seen).getTime());
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return rem ? `${m}m ${rem}s` : `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

/** Pretty day label for a YYYY-MM-DD Lagos key, e.g. "Mon, 29 Dec". */
export function friendlyDayLabel(key: string): string {
  try {
    const date = new Date(`${key}T12:00:00+01:00`);
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: ANALYTICS_TIME_ZONE,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(date);
  } catch {
    return key;
  }
}

export function relativeTime(iso: string, now: Date = new Date()): string {
  const diff = Math.max(0, now.getTime() - new Date(iso).getTime());
  const sec = Math.round(diff / 1000);
  if (sec < 5) return 'just now';
  if (sec < 60) return `${sec}s ago`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  return `${hr}h ago`;
}

/** Funnel: visitors -> reached an order/quote page -> became signed-in clients. */
export function reachFunnel(events: AnalyticsEvent[], range: DateRange, signedInClients: number) {
  const inRange = filterEventsInRange(events, range);
  const visitors = new Set(inRange.map((e) => e.visitor_id)).size;
  const engaged = new Set(
    inRange
      .filter((e) => /\/(request-quote|request-centre|shipment-cost-estimator|track|client|invoice|quote)/.test(e.path))
      .map((e) => e.visitor_id),
  ).size;
  const checkout = new Set(
    inRange.filter((e) => /\/(client|invoice)/.test(e.path)).map((e) => e.visitor_id),
  ).size;
  return [
    { label: 'Visited the site', value: visitors },
    { label: 'Opened quote / estimator / tracker', value: engaged },
    { label: 'Entered portal / invoice area', value: checkout },
    { label: 'Signed-in clients (all time)', value: signedInClients },
  ];
}