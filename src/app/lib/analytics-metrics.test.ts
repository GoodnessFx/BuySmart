import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDateRange,
  buildDailySeries,
  dayKey,
  filterEventsInRange,
  formatDuration,
  relativeTime,
  summarize,
  topBy,
  whoIsOnlineNow,
  type AnalyticsEvent,
  type PresenceRow,
} from './analytics-metrics.ts';

const ev = (over: Partial<AnalyticsEvent>): AnalyticsEvent => ({
  id: Math.random().toString(36),
  visitor_id: 'visitor-aaaaaaaa',
  session_id: 'session-aaaaaaaa',
  path: '/',
  title: 'Home',
  referrer: null,
  device: 'Mobile',
  browser: 'Chrome',
  country: 'Nigeria',
  city: 'Lagos',
  view_duration_seconds: 10,
  created_at: '2027-01-01T10:00:00.000Z',
  ...over,
});

test('dayKey buckets in Lagos time (UTC+1)', () => {
  assert.equal(dayKey('2027-01-01T22:30:00.000Z'), '2027-01-01');
  assert.equal(dayKey('2027-01-01T23:30:00.000Z'), '2027-01-02');
});

test('presets build correct ranges in Lagos time', () => {
  const now = new Date('2027-01-01T12:00:00.000Z');
  const today = buildDateRange('today', now);
  assert.equal(dayKey(today.start), '2027-01-01');
  assert.equal(dayKey(today.end), '2027-01-02');

  const yesterday = buildDateRange('yesterday', now);
  assert.equal(dayKey(yesterday.start), '2026-12-31');
  assert.equal(dayKey(yesterday.end), '2027-01-01');

  const last7 = buildDateRange('last7', now);
  assert.equal(dayKey(last7.start), '2026-12-26');
  assert.equal(dayKey(last7.end), '2027-01-02');

  const custom = buildDateRange('custom', now, { start: '2026-12-20', end: '2026-12-22' });
  assert.equal(dayKey(custom.start), '2026-12-20');
  assert.equal(dayKey(new Date(custom.end.getTime() - 1)), '2026-12-22');
});

test('filterEventsInRange uses half-open [start, end)', () => {
  const range = buildDateRange('today', new Date('2027-01-01T12:00:00.000Z'));
  const events = [
    ev({ created_at: '2027-01-01T00:00:00.000Z' }), // 01:00 Lagos -> today
    ev({ created_at: '2026-12-31T23:00:00.000Z' }), // 00:00 Lagos today -> boundary, included
    ev({ created_at: '2026-12-31T22:59:59.000Z' }), // yesterday
    ev({ created_at: '2027-01-02T00:00:00.000Z' }), // tomorrow 01:00 Lagos -> excluded
  ];
  assert.equal(filterEventsInRange(events, range).length, 2);
});

test('buildDailySeries counts unique visitors and page views per Lagos day', () => {
  const range = buildDateRange('last7', new Date('2027-01-01T12:00:00.000Z'));
  const events = [
    ev({ created_at: '2027-01-01T09:00:00.000Z', visitor_id: 'v1', path: '/' }),
    ev({ created_at: '2027-01-01T09:05:00.000Z', visitor_id: 'v1', path: '/about-us' }),
    ev({ created_at: '2027-01-01T09:06:00.000Z', visitor_id: 'v2', path: '/' }),
    ev({ created_at: '2026-12-31T09:00:00.000Z', visitor_id: 'v3', path: '/' }),
    ev({ created_at: '2026-01-01T09:00:00.000Z', visitor_id: 'v9', path: '/' }), // outside last7
  ];
  const series = buildDailySeries(events, range);
  assert.equal(series.length, 7);
  assert.equal(series[series.length - 1].date, '2027-01-01');
  assert.deepEqual(series[series.length - 1], { date: '2027-01-01', visitors: 2, pageViews: 3, sessions: 1 });
  assert.deepEqual(series[series.length - 2], { date: '2026-12-31', visitors: 1, pageViews: 1, sessions: 1 });
});

test('summarize computes new vs returning and bounce rate', () => {
  const range = buildDateRange('today', new Date('2027-01-01T12:00:00.000Z'));
  const old = ev({ visitor_id: 'old', created_at: '2026-12-20T10:00:00.000Z', session_id: 's-old' });
  const events = [
    old,
    ev({ visitor_id: 'old', session_id: 's1', view_duration_seconds: 30, created_at: '2027-01-01T09:00:00.000Z' }),
    ev({ visitor_id: 'old', session_id: 's1', view_duration_seconds: 30, created_at: '2027-01-01T09:01:00.000Z' }),
    ev({ visitor_id: 'new', session_id: 's2', view_duration_seconds: 10, created_at: '2027-01-01T10:00:00.000Z' }),
  ];
  const s = summarize(events, range, events);
  assert.equal(s.visitors, 2);
  assert.equal(s.pageViews, 3);
  assert.equal(s.sessions, 2);
  assert.equal(s.returningVisitors, 1);
  assert.equal(s.newVisitors, 1);
  assert.equal(s.bounceRate, 50);
  assert.equal(s.avgPagesPerVisitor, 1.5);
  assert.equal(s.avgTimeSeconds, 23);
});

test('topBy ranks hits then unique visitors and falls back to Unknown', () => {
  const events = [
    ev({ path: '/a', visitor_id: 'v1' }),
    ev({ path: '/a', visitor_id: 'v2' }),
    ev({ path: '/b', visitor_id: 'v1' }),
    ev({ path: '/b', visitor_id: 'v1' }),
    ev({ country: null }),
  ];
  const pages = topBy(events, (e) => e.path);
  assert.deepEqual(pages[0], { name: '/a', hits: 2, visitors: 2 });
  assert.deepEqual(pages[1], { name: '/b', hits: 2, visitors: 1 });
  const countries = topBy(events, (e) => e.country);
  assert.equal(countries.find((c) => c.name === 'Unknown')?.hits, 1);
});

test('whoIsOnlineNow returns only fresh sessions within the window, newest first', () => {
  const now = new Date('2027-01-01T12:00:00.000Z');
  const rows: PresenceRow[] = [
    { id: 's1', visitor_id: 'v1', path: '/', title: 'Home', device: 'Mobile', country: 'Nigeria', city: 'Lagos', signed_in_role: null, signed_in_name: null, last_seen: '2027-01-01T11:59:50.000Z', started_at: null },
    { id: 's2', visitor_id: 'v2', path: '/about-us', title: 'About', device: 'Desktop', country: 'Nigeria', city: 'Lagos', signed_in_role: null, signed_in_name: null, last_seen: '2027-01-01T11:59:10.000Z', started_at: null },
    { id: 's3', visitor_id: 'v3', path: '/faq', title: 'FAQ', device: 'Mobile', country: 'Nigeria', city: 'Lagos', signed_in_role: null, signed_in_name: null, last_seen: '2027-01-01T11:50:00.000Z', started_at: null },
  ];
  const online = whoIsOnlineNow(rows, now);
  assert.deepEqual(online.map((r) => r.id), ['s1', 's2']);
});

test('formatDuration and relativeTime are human readable', () => {
  assert.equal(formatDuration(45), '45s');
  assert.equal(formatDuration(125), '2m 5s');
  assert.equal(formatDuration(3600), '1h 0m');
  assert.equal(relativeTime('2027-01-01T11:59:58.000Z', new Date('2027-01-01T12:00:00.000Z')), 'just now');
  assert.equal(relativeTime('2027-01-01T11:50:00.000Z', new Date('2027-01-01T12:00:00.000Z')), '10m ago');
  assert.equal(relativeTime('2027-01-01T11:45:00.000Z', new Date('2027-01-01T12:00:00.000Z')), '15m ago');
  assert.equal(relativeTime('2027-01-01T11:00:00.000Z', new Date('2027-01-01T12:00:00.000Z')), '1h ago');
});