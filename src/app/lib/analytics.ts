/**
 * BuySmart site analytics tracker.
 * Runs on the public site and the client portal (never on admin/staff/studio pages).
 * Records page views into Supabase `analytics_events` and keeps a heartbeat row in
 * `site_presence` so the admin desk can see who is on the site right now.
 */
import { requireSupabase, supabaseConfigured } from './supabase';
import { getAuthUser } from './auth';
import { addRemoteViewDuration } from './supabase-analytics';

const VISITOR_KEY = 'buysmart_analytics_visitor_id';
const SESSION_KEY = 'buysmart_analytics_session_id';
const SESSION_STARTED_KEY = 'buysmart_analytics_session_started';
const SESSION_GEO_KEY = 'buysmart_analytics_geo';
const HEARTBEAT_MS = 20_000;
const FLUSH_EVERY_MS = 30_000;
const PAGEVIEW_EVENT = 'buysmart:analytics-pageview';

type GeoInfo = { country: string | null; city: string | null };

let started = false;
let currentPath = '';
let currentRowId: string | null = null;
let currentViewStart = 0;
let lastFlushAt = 0;
let unsentSeconds = 0;

function randomId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return 'bs-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function storageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage blocked — session-only tracking */
  }
}

function getVisitorId(): string {
  const existing = storageGet(VISITOR_KEY);
  if (existing) return existing;
  const next = randomId();
  storageSet(VISITOR_KEY, next);
  return next;
}

function getSessionId(): string {
  const existing = storageGet(SESSION_KEY);
  const startedAt = Number(storageGet(SESSION_STARTED_KEY) || 0);
  if (existing && Date.now() - startedAt < 12 * 60 * 60 * 1000) return existing;
  const next = randomId();
  storageSet(SESSION_KEY, next);
  storageSet(SESSION_STARTED_KEY, String(Date.now()));
  return next;
}

function deviceType(): 'Mobile' | 'Tablet' | 'Desktop' {
  const ua = navigator.userAgent || '';
  if (/ipad|tablet|playbook|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) return 'Tablet';
  if (/mobi|iphone|ipod|android|blackberry|opera mini/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

function browserName(): string {
  const ua = navigator.userAgent || '';
  if (/edg\//i.test(ua)) return 'Edge';
  if (/opr\/|opera/i.test(ua)) return 'Opera';
  if (/firefox\//i.test(ua)) return 'Firefox';
  if (/chrome\//i.test(ua)) return 'Chrome';
  if (/safari\//i.test(ua)) return 'Safari';
  return 'Other';
}

function cleanReferrer(): string | null {
  try {
    const ref = document.referrer;
    if (!ref) return null;
    const host = new URL(ref).hostname.replace(/^www\./, '').toLowerCase();
    const own = window.location.hostname.replace(/^www\./, '').toLowerCase();
    if (host === own) return null;
    return host;
  } catch {
    return null;
  }
}

async function fetchGeo(): Promise<GeoInfo> {
  const cached = storageGet(SESSION_GEO_KEY);
  if (cached) {
    try {
      return JSON.parse(cached) as GeoInfo;
    } catch {
      /* ignore broken cache */
    }
  }
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4000);
    const response = await fetch('https://ipapi.co/json/', { signal: controller.signal });
    window.clearTimeout(timeout);
    if (!response.ok) return { country: null, city: null };
    const data = await response.json();
    const geo: GeoInfo = {
      country: typeof data?.country_name === 'string' ? data.country_name : null,
      city: typeof data?.city === 'string' ? data.city : null,
    };
    storageSet(SESSION_GEO_KEY, JSON.stringify(geo));
    return geo;
  } catch {
    return { country: null, city: null };
  }
}

function roleLabel(): { role: string | null; name: string | null } {
  const user = getAuthUser();
  if (!user) return { role: null, name: null };
  const role = user.role || 'client';
  // Admin/staff activity should not be counted as a customer online
  return { role, name: user.name || user.email || null };
}

function shouldTrackPath(path: string): boolean {
  if (!path) return false;
  if (path.startsWith('/admin') || path.startsWith('/staff') || path.startsWith('/invoice-generator')) return false;
  return true;
}

function isAdminOrStaff(): boolean {
  const role = roleLabel().role;
  return role === 'admin' || role === 'staff';
}

async function writePresence(path: string, title: string) {
  if (!supabaseConfigured) return;
  try {
    const client = requireSupabase();
    const who = roleLabel();
    const geo = await fetchGeo();
    const staff = isAdminOrStaff();
    await client.rpc('touch_site_presence', {
      presence_id: getSessionId(),
      presence_visitor_id: getVisitorId(),
      presence_path: path,
      presence_title: title || null,
      presence_device: deviceType(),
      presence_country: staff ? null : geo.country,
      presence_city: staff ? null : geo.city,
      presence_role: who.role,
      presence_name: who.name,
    });
  } catch {
    /* never break the site for analytics */
  }
}

async function recordPageView(path: string) {
  if (!supabaseConfigured) return;
  try {
    const client = requireSupabase();
    const geo = await fetchGeo();
    const rowId = randomId();
    const { error } = await client.from('analytics_events').insert({
      id: rowId,
      visitor_id: getVisitorId(),
      session_id: getSessionId(),
      path,
      title: document.title || path,
      referrer: cleanReferrer(),
      device: deviceType(),
      browser: browserName(),
      country: geo.country,
      city: geo.city,
      view_duration_seconds: 0,
    });
    if (error) return;
    currentRowId = rowId;
    currentViewStart = Date.now();
    lastFlushAt = currentViewStart;
    unsentSeconds = 0;
  } catch {
    /* ignore */
  }
}

function flushPageDuration() {
  if (!currentRowId || !currentViewStart || !supabaseConfigured) return;
  const now = Date.now();
  const seconds = Math.round((now - currentViewStart) / 1000);
  currentViewStart = now;
  lastFlushAt = now;
  if (seconds <= 0) return;
  unsentSeconds += seconds;
  const toSend = unsentSeconds;
  unsentSeconds = 0;
  const rowId = currentRowId;
  void addRemoteViewDuration(rowId, toSend).catch(() => undefined);
}

export const analyticsHeartbeatMs = HEARTBEAT_MS;

function onRouteChange(nextPath: string) {
  const location = (window.location.pathname || '/') + (window.location.search || '');
  if (location === currentPath && nextPath === currentPath.replace(/\?.*$/, '')) return;
  flushPageDuration();
  currentRowId = null;
  currentViewStart = 0;
  unsentSeconds = 0;
  currentPath = location;
  if (!shouldTrackPath(location)) return;
  void writePresence(location, document.title);
  void recordPageView(location);
}

/** Start tracking. Safe to call multiple times. */
export function startSiteAnalytics() {
  if (started || typeof window === 'undefined' || !supabaseConfigured) return;
  started = true;

  const boot = async () => {
    const path = (window.location.pathname || '/') + (window.location.search || '');
    currentPath = path;
    if (!shouldTrackPath(path)) return;
    await writePresence(path, document.title);
    await recordPageView(path);
  };
  void boot();

  window.setInterval(() => {
    if (document.visibilityState === 'hidden') return;
    if (!shouldTrackPath(currentPath)) return;
    void writePresence(currentPath, document.title);
    if (currentRowId && Date.now() - lastFlushAt >= FLUSH_EVERY_MS) flushPageDuration();
  }, HEARTBEAT_MS);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushPageDuration();
      return;
    }
    if (shouldTrackPath(currentPath)) void writePresence(currentPath, document.title);
  });

  window.addEventListener('beforeunload', () => flushPageDuration());

  window.addEventListener(PAGEVIEW_EVENT, ((event: CustomEvent<{ path: string }>) => {
    onRouteChange(event.detail?.path || window.location.pathname || '/');
  }) as EventListener);
}

/** Call when the SPA route changes so the tracker records the new page. */
export function trackPageView(path: string) {
  if (!started || typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(PAGEVIEW_EVENT, { detail: { path } }));
}