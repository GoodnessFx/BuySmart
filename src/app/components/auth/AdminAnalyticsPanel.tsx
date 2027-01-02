import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Clock,
  Eye,
  Globe2,
  MapPin,
  Monitor,
  MousePointerClick,
  RefreshCcw,
  Smartphone,
  Tablet,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ANALYTICS_TIME_ZONE,
  ONLINE_WINDOW_MS,
  buildDateRange,
  buildDailySeries,
  filterEventsInRange,
  formatDuration,
  friendlyDayLabel,
  relativeTime,
  reachFunnel,
  summarize,
  topBy,
  whoIsOnlineNow,
  type AnalyticsEvent,
  type DatePreset,
  type PresenceRow,
} from '../../lib/analytics-metrics';
import { loadSiteAnalytics, loadSiteAnalyticsEvents, loadSitePresence } from '../../lib/supabase-analytics';
import { subscribeToSupabaseTables, supabaseConfigured } from '../../lib/supabase';

type Props = {
  clients: Array<{ id: string; name: string; authUserId?: string; signedInVia?: string }>;
};

const PRESETS: Array<{ id: DatePreset; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'last7', label: 'Last 7 days' },
  { id: 'last30', label: 'Last 30 days' },
  { id: 'last90', label: 'Last 90 days' },
  { id: 'all', label: 'All time' },
];

const PAGE_LABELS: Array<[string, string]> = [
  ['/', 'Home'],
  ['/services', 'Services'],
  ['/shipping-information', 'Shipping Information'],
  ['/shipment-cost-estimator', 'Shipment Cost Estimator'],
  ['/request-quote', 'Request a Quote'],
  ['/request-centre', 'Request Centre'],
  ['/track', 'Track Shipment'],
  ['/projects', 'Projects'],
  ['/recent-projects', 'Recent Projects'],
  ['/about-us', 'About Us'],
  ['/why-choose-us', 'Why Choose Us'],
  ['/how-it-works', 'How It Works'],
  ['/testimonials', 'Testimonials'],
  ['/review', 'Leave a Review'],
  ['/blog', 'Blog'],
  ['/faq', 'FAQ'],
  ['/contact', 'Contact'],
  ['/installment-plan', 'Installment Plan'],
  ['/training', 'Training'],
  ['/company-profile', 'Company Profile'],
  ['/verified-lagos', 'Verified Lagos'],
  ['/login', 'Login'],
  ['/client', 'Client Portal'],
  ['/invoice', 'Invoice / Receipt View'],
];

function prettyPath(path: string): string {
  const [pathname] = path.split('?');
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/blog/')) return 'Blog article';
  const hit = PAGE_LABELS.find(([p]) => p === clean);
  return hit ? hit[1] : clean;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-NG').format(Math.round(value || 0));
}

function deviceIcon(device: string | null | undefined) {
  if (device === 'Mobile') return Smartphone;
  if (device === 'Tablet') return Tablet;
  return Monitor;
}

function flagFor(country: string | null | undefined): string {
  if (!country) return '🌍';
  const map: Record<string, string> = {
    Nigeria: '🇳🇬',
    'United States': '🇺🇸',
    'United Kingdom': '🇬🇧',
    Canada: '🇨🇦',
    'South Africa': '🇿🇦',
    Ghana: '🇬🇭',
    Kenya: '🇰🇪',
    Germany: '🇩🇪',
    France: '🇫🇷',
    China: '🇨🇳',
    'United Arab Emirates': '🇦🇪',
    India: '🇮🇳',
  };
  return map[country] || '🌍';
}

function Card({
  label,
  value,
  hint,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm ${accent ? 'border-[#C9A227]/40 bg-gradient-to-br from-[#111111] to-[#222222] text-white' : 'border-[#ECE8DF] bg-white'
        }`}
    >
      <div className="flex items-center justify-between">
        <span className={`text-[11px] font-bold uppercase tracking-wider ${accent ? 'text-[#C9A227]' : 'text-[#8A8175]'}`}>
          {label}
        </span>
        <span
          className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${accent ? 'bg-white/10 text-[#C9A227]' : 'bg-[#FAF7EE] text-[#C9A227]'
            }`}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className={`mt-3 text-2xl font-extrabold ${accent ? 'text-white' : 'text-[#111111]'}`}
      >
        {value}
      </div>
      {hint && <div className={`mt-1 text-xs ${accent ? 'text-white/60' : 'text-[#8A8175]'}`}>{hint}</div>}
    </div>
  );
}

function Panel({ title, subtitle, children, right }: { title: string; subtitle?: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#ECE8DF] bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 style={{ fontFamily: "'Sora', sans-serif" }} className="text-sm font-extrabold text-[#111111]">
            {title}
          </h3>
          {subtitle && <p className="text-xs text-[#8A8175]">{subtitle}</p>}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function EmptyNote({ text }: { text: string }) {
  return <div className="rounded-xl border border-dashed border-[#E2DDD2] bg-[#FBFAF7] p-4 text-center text-xs text-[#8A8175]">{text}</div>;
}

export function AdminAnalyticsPanel({ clients }: Props) {
  const [preset, setPreset] = useState<DatePreset>('last7');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [presence, setPresence] = useState<PresenceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [pageFilter, setPageFilter] = useState('ALL');
  const [deviceFilter, setDeviceFilter] = useState('ALL');
  const loadingRef = useRef(false);

  const refresh = useCallback(async () => {
    if (!supabaseConfigured) {
      setLoading(false);
      setError('Supabase is not configured for this build, so analytics cannot be loaded.');
      return;
    }
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    const result = await loadSiteAnalytics(180);
    setEvents(result.events);
    setPresence(result.presence);
    setLastUpdated(new Date());
    setError(result.eventsError || result.presenceError || null);
    loadingRef.current = false;
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
    const clock = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(clock);
  }, [refresh]);

  // Live presence updates: realtime events + a light presence poll every 15s.
  useEffect(() => {
    if (!supabaseConfigured) return;
    const pullPresence = () => {
      void loadSitePresence().then((result) => {
        if (!result.error) setPresence(result.presence);
      });
    };
    const unsubscribe = subscribeToSupabaseTables(['site_presence'], pullPresence);
    let ticks = 0;
    const poll = window.setInterval(() => {
      pullPresence();
      ticks += 1;
      // Gently refresh page-view history every 60 seconds (4 x 15s).
      if (ticks % 4 === 0) {
        void loadSiteAnalyticsEvents(180).then((result) => {
          if (!result.error) setEvents(result.events);
        });
      }
    }, 15_000);
    return () => {
      unsubscribe();
      window.clearInterval(poll);
    };
  }, []);

  const range = useMemo(
    () => buildDateRange(preset, now, { start: customStart, end: customEnd }),
    [preset, now, customStart, customEnd],
  );

  const filteredEvents = useMemo(() => {
    return filterEventsInRange(events, range).filter((event) => {
      if (pageFilter !== 'ALL' && prettyPath(event.path) !== pageFilter) return false;
      if (deviceFilter !== 'ALL' && event.device !== deviceFilter) return false;
      return true;
    });
  }, [events, range, pageFilter, deviceFilter]);

  const summary = useMemo(() => summarize(filteredEvents, range, events), [filteredEvents, range, events]);
  const series = useMemo(() => buildDailySeries(filteredEvents, range), [filteredEvents, range]);
  const previousRange = useMemo(() => {
    const span = range.end.getTime() - range.start.getTime();
    return {
      preset: 'custom' as DatePreset,
      label: 'previous',
      start: new Date(range.start.getTime() - span),
      end: new Date(range.start.getTime()),
    };
  }, [range]);
  const previousSummary = useMemo(() => summarize(events, previousRange, events), [events, previousRange]);
  const visitorsTrend = previousSummary.visitors
    ? Math.round(((summary.visitors - previousSummary.visitors) / previousSummary.visitors) * 100)
    : 0;

  const online = useMemo(() => whoIsOnlineNow(presence, now), [presence, now]);
  const onlineVisitors = useMemo(() => new Set(online.map((row) => row.visitor_id)).size, [online]);
  const onlineSignedIn = online.filter((row) => row.signed_in_role && row.signed_in_role !== 'admin' && row.signed_in_role !== 'staff');
  const onlineGuests = online.filter((row) => !row.signed_in_role);

  const pages = useMemo(() => topBy(filteredEvents, (e) => prettyPath(e.path), 8), [filteredEvents]);
  const referrers = useMemo(
    () => topBy(filteredEvents, (e) => (e.referrer ? e.referrer : 'Direct / none'), 6),
    [filteredEvents],
  );
  const countries = useMemo(() => topBy(filteredEvents, (e) => e.country || 'Unknown', 6), [filteredEvents]);
  const devices = useMemo(() => topBy(filteredEvents, (e) => e.device || 'Desktop', 4), [filteredEvents]);
  const browsers = useMemo(() => topBy(filteredEvents, (e) => e.browser || 'Other', 5), [filteredEvents]);
  const topCities = useMemo(() => topBy(filteredEvents, (e) => e.city || 'Unknown', 5), [filteredEvents]);
  const peakDay = useMemo(() => series.reduce((best, point) => (point.visitors > best.visitors ? point : best), series[0] || { date: '', visitors: 0, pageViews: 0, sessions: 0 }), [series]);
  const weekDays = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const map = new Map<string, number>();
    for (const event of filteredEvents) {
      try {
        const label = new Intl.DateTimeFormat('en-GB', { timeZone: ANALYTICS_TIME_ZONE, weekday: 'short' }).format(new Date(event.created_at));
        map.set(label, (map.get(label) || 0) + 1);
      } catch { /* skip */ }
    }
    return days.map((day) => ({ day, hits: map.get(day) || 0 }));
  }, [filteredEvents]);
  const busiestDay = weekDays.reduce((best, d) => (d.hits > best.hits ? d : best), weekDays[0]);
  const smartWeekday = useMemo(() => {
    const map = new Map<string, number>();
    for (const event of events) {
      try {
        const label = new Intl.DateTimeFormat('en-GB', { timeZone: ANALYTICS_TIME_ZONE, weekday: 'long' }).format(new Date(event.created_at));
        map.set(label, (map.get(label) || 0) + 1);
      } catch { /* skip */ }
    }
    return map;
  }, [events]);

  const signedInClients = useMemo(
    () => clients.filter((client) => Boolean(client.authUserId) || client.signedInVia === 'supabase').length,
    [clients],
  );
  const funnel = useMemo(() => reachFunnel(events, range, signedInClients), [events, range, signedInClients]);
  const funnelTop = Math.max(1, funnel[0]?.value || 1);

  // Recent visitors (most recent 12 page views, deduped by visitor)
  const recentVisitors = useMemo(() => {
    const sorted = [...filteredEvents].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    return sorted.slice(0, 10);
  }, [filteredEvents]);

  const activePresets: Array<{ id: DatePreset; label: string }> = [...PRESETS];
  const pageNames = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => set.add(prettyPath(e.path)));
    return [...set].sort();
  }, [events]);

  const chartData = useMemo(
    () =>
      series.map((point) => ({
        ...point,
        label: preset === 'today' || preset === 'yesterday' ? point.date : friendlyDayLabel(point.date),
      })),
    [series, preset],
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#FAF7EE] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#C9A227]">
            <Activity className="h-3.5 w-3.5" />
            Site Analytics
          </div>
          <h1 style={{ fontFamily: "'Sora', sans-serif" }} className="text-2xl font-extrabold text-[#111111]">
            Who is on BuySmart right now &amp; how the site is performing
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#66615B]">
            Live visitors across the public website and client portal, with daily visitor history, pages people open,
            traffic sources, devices, countries and conversion journeys. Time zone: Lagos (GMT+1).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2 text-xs font-bold text-[#111111] hover:border-[#C9A227] cursor-pointer"
          >
            <RefreshCcw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {lastUpdated && (
            <span className="text-[11px] text-[#8A8175]">Updated {relativeTime(lastUpdated.toISOString(), now)}</span>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
          {error}
          {error.toLowerCase().includes('relation') && (
            <span> — run the new Supabase migration (supabase/migrations/20270101120000_site_analytics.sql) in the SQL Editor to create the analytics tables.</span>
          )}
        </div>
      )}

      {/* Live presence */}
      <Panel
        title="Online right now"
        subtitle={`Live across the site. A visitor stays listed for ${Math.round(ONLINE_WINDOW_MS / 1000)} seconds after their last activity.`}
        right={
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[#111111]">{online.length} active session{online.length === 1 ? '' : 's'}</span>
            <span className="text-[#8A8175]">· {onlineVisitors} visitor{onlineVisitors === 1 ? '' : 's'}</span>
          </div>
        }
      >
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-[#111111] px-4 py-3 text-white">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#C9A227]">Total online now</div>
            <div style={{ fontFamily: "'Sora', sans-serif" }} className="mt-1 text-2xl font-extrabold">{onlineVisitors}</div>
          </div>
          <div className="rounded-xl bg-[#FAF7EE] px-4 py-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A8175]">Signed-in clients</div>
            <div style={{ fontFamily: "'Sora', sans-serif" }} className="mt-1 text-2xl font-extrabold text-[#111111]">{new Set(onlineSignedIn.map((r) => r.visitor_id)).size}</div>
          </div>
          <div className="rounded-xl bg-[#FAF7EE] px-4 py-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A8175]">Guests browsing</div>
            <div style={{ fontFamily: "'Sora', sans-serif" }} className="mt-1 text-2xl font-extrabold text-[#111111]">{new Set(onlineGuests.map((r) => r.visitor_id)).size}</div>
          </div>
          <div className="rounded-xl bg-[#FAF7EE] px-4 py-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A8175]">Pages being viewed</div>
            <div style={{ fontFamily: "'Sora', sans-serif" }} className="mt-1 text-2xl font-extrabold text-[#111111]">{new Set(online.map((r) => r.path || '/')).size}</div>
          </div>
        </div>

        {online.length === 0 ? (
          <EmptyNote text="Nobody is on the site at this moment. The list updates automatically as soon as someone opens a page." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#ECE8DF] text-[10px] uppercase tracking-wider text-[#8A8175]">
                  <th className="pb-2 font-bold">Visitor</th>
                  <th className="pb-2 font-bold">Page</th>
                  <th className="pb-2 font-bold">Device</th>
                  <th className="pb-2 font-bold">Location</th>
                  <th className="pb-2 font-bold">Status</th>
                  <th className="pb-2 font-bold text-right">Last seen</th>
                </tr>
              </thead>
              <tbody>
                {online.slice(0, 12).map((row) => {
                  const DeviceIcon = deviceIcon(row.device);
                  const isStaff = row.signed_in_role === 'admin' || row.signed_in_role === 'staff';
                  return (
                    <tr key={row.id} className="border-b border-[#F4F1EA] last:border-0">
                      <td className="py-2.5 pr-3">
                        {isStaff ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-2.5 py-1 text-[10px] font-bold text-white">
                            <UserCheck className="h-3 w-3 text-[#C9A227]" />
                            {row.signed_in_role === 'admin' ? 'Admin' : 'Staff'}
                          </span>
                        ) : row.signed_in_role === 'client' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                            <UserCheck className="h-3 w-3" />
                            {row.signed_in_name || 'Client'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F1EA] px-2.5 py-1 text-[10px] font-bold text-[#5B554D]">
                            <Users className="h-3 w-3" />
                            Guest
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-bold text-[#111111]">{prettyPath(row.path || '/')}</div>
                        <div className="text-[10px] text-[#8A8175]">{row.path}</div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="inline-flex items-center gap-1.5 text-[#444]">
                          <DeviceIcon className="h-3.5 w-3.5 text-[#C9A227]" />
                          {row.device || 'Desktop'}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-[#444]">
                        {row.country ? (
                          <span>
                            {flagFor(row.country)} {row.city ? `${row.city}, ` : ''}{row.country}
                          </span>
                        ) : (
                          <span className="text-[#8A8175]">—</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Online
                        </span>
                      </td>
                      <td className="py-2.5 text-right text-[#8A8175]">{relativeTime(row.last_seen, now)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {online.length > 12 && (
              <div className="pt-2 text-[11px] text-[#8A8175]">Showing the 12 most recent of {online.length} active sessions.</div>
            )}
          </div>
        )}
      </Panel>

      {/* Filters */}
      <div className="rounded-2xl border border-[#ECE8DF] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-[#8A8175]">Date range</span>
          {activePresets.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPreset(item.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${preset === item.id
                  ? 'bg-[#111111] text-white shadow-sm'
                  : 'bg-[#FAF7EE] text-[#5B554D] hover:bg-[#F1EAD7]'
                }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#8A8175]">Custom from</label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => {
                setCustomStart(e.target.value);
                if (e.target.value) setPreset('custom');
              }}
              className="rounded-xl border border-[#E2DDD2] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] focus:border-[#C9A227] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#8A8175]">Custom to</label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => {
                setCustomEnd(e.target.value);
                if (e.target.value) setPreset('custom');
              }}
              className="rounded-xl border border-[#E2DDD2] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] focus:border-[#C9A227] focus:outline-none"
            />
          </div>
          {preset === 'custom' && (
            <span className="rounded-full bg-[#FAF7EE] px-3 py-1.5 text-[11px] font-bold text-[#5B554D]">
              Showing {range.label}
            </span>
          )}
          <div className="ml-auto flex flex-wrap gap-2">
            <select
              value={pageFilter}
              onChange={(e) => setPageFilter(e.target.value)}
              className="rounded-xl border border-[#E2DDD2] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] focus:border-[#C9A227] focus:outline-none"
            >
              <option value="ALL">All pages</option>
              {pageNames.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            <select
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
              className="rounded-xl border border-[#E2DDD2] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] focus:border-[#C9A227] focus:outline-none"
            >
              <option value="ALL">All devices</option>
              <option value="Mobile">Mobile</option>
              <option value="Tablet">Tablet</option>
              <option value="Desktop">Desktop</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card
          label="Unique visitors"
          value={formatNumber(summary.visitors)}
          hint={
            preset === 'all'
              ? `${summary.newVisitors} new · ${summary.returningVisitors} returning`
              : `${visitorsTrend >= 0 ? '+' : ''}${visitorsTrend}% vs previous period`
          }
          icon={visitorsTrend >= 0 ? TrendingUp : TrendingDown}
          accent
        />
        <Card label="Page views" value={formatNumber(summary.pageViews)} hint={`${summary.sessions} visits (sessions)`} icon={Eye} />
        <Card label="Pages per visitor" value={summary.avgPagesPerVisitor.toFixed(1)} hint={`Bounce rate ${summary.bounceRate}%`} icon={MousePointerClick} />
        <Card label="Avg. time on page" value={formatDuration(summary.avgTimeSeconds)} hint="Measured while the tab is open" icon={Clock} />
      </div>

      {peakDay.visitors > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#C9A227]/30 bg-[#FAF7EE] px-4 py-3 text-xs text-[#5B554D]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#111111]">
            <TrendingUp className="h-3.5 w-3.5 text-[#C9A227]" />
            Peak day
          </span>
          <strong className="text-[#111111]">{friendlyDayLabel(peakDay.date)}</strong> had the most visitors in {range.label.toLowerCase()} —{' '}
          {formatNumber(peakDay.visitors)} visitor{peakDay.visitors === 1 ? '' : 's'} and {formatNumber(peakDay.pageViews)} page views.
          {busiestDay && busiestDay.hits > 0 && (
            <span>Busiest weekday in this range: <strong className="text-[#111111]">{busiestDay.day}</strong>.</span>
          )}
        </div>
      )}

      {/* Daily chart */}
      <Panel
        title="Visitors & page views by day"
        subtitle={`${range.label} · each point is a Lagos calendar day`}
        right={
          <div className="flex items-center gap-4 text-[11px] font-bold text-[#8A8175]">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#C9A227]" /> Visitors</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#111111]" /> Page views</span>
          </div>
        }
      >
        {filteredEvents.length === 0 ? (
          <EmptyNote text={loading ? 'Loading analytics…' : 'No visits recorded for this range yet. Page views appear here in real time once visitors browse the site.'} />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="bsVisitors" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C9A227" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#C9A227" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="bsViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#111111" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#111111" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEBE2" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: '#8A8175' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E2DDD2' }}
                  interval="preserveStartEnd"
                  minTickGap={24}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#8A8175' }} tickLine={false} axisLine={false} width={44} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #ECE8DF', fontSize: 12 }}
                  labelStyle={{ fontWeight: 700, color: '#111111' }}
                />
                <Area type="monotone" dataKey="visitors" name="Visitors" stroke="#C9A227" strokeWidth={2.5} fill="url(#bsVisitors)" />
                <Area type="monotone" dataKey="pageViews" name="Page views" stroke="#111111" strokeWidth={1.5} fill="url(#bsViews)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Panel>

      {/* Breakdown grids */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Most visited pages" subtitle="Where people spend their time">
          {pages.length === 0 ? <EmptyNote text="No page views in this range." /> : (
            <div className="space-y-2">
              {pages.map((row) => {
                const maxHits = pages[0]?.hits || 1;
                return (
                  <div key={row.name}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => setPageFilter(row.name)}
                        className="font-bold text-[#111111] hover:text-[#C9A227] cursor-pointer text-left"
                        title="Filter by this page"
                      >
                        {row.name}
                      </button>
                      <span className="text-[#8A8175]">{formatNumber(row.hits)} views · {row.visitors} visitor{row.visitors === 1 ? '' : 's'}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F4F1EA]">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#C9A227] to-[#E6C86B]" style={{ width: `${Math.max(4, (row.hits / maxHits) * 100)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>

        <Panel title="Traffic sources" subtitle="Where visitors came from before landing">
          {referrers.length === 0 ? <EmptyNote text="No traffic recorded in this range." /> : (
            <div className="space-y-2">
              {referrers.map((row) => (
                <div key={row.name} className="flex items-center justify-between rounded-xl bg-[#FBFAF7] px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-2 font-bold text-[#111111]">
                    <Globe2 className="h-3.5 w-3.5 text-[#C9A227]" />
                    {row.name}
                  </span>
                  <span className="text-[#8A8175]">{formatNumber(row.hits)} views</span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Devices" subtitle="Phone vs tablet vs computer">
          {devices.length === 0 ? <EmptyNote text="No device data yet." /> : (
            <div className="space-y-2">
              {devices.map((row) => {
                const Icon = deviceIcon(row.name);
                const pct = summary.pageViews ? Math.round((row.hits / summary.pageViews) * 100) : 0;
                return (
                  <div key={row.name} className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-[#C9A227]" />
                    <span className="w-16 text-xs font-bold text-[#111111]">{row.name}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F4F1EA]">
                      <div className="h-full rounded-full bg-[#111111]" style={{ width: `${Math.max(3, pct)}%` }} />
                    </div>
                    <span className="w-16 text-right text-xs text-[#8A8175]">{pct}%</span>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>

        <Panel title="Countries" subtitle="Where your visitors are browsing from">
          {countries.length === 0 ? <EmptyNote text="Location data is unavailable for these views." /> : (
            <div className="space-y-2">
              {countries.map((row) => (
                <div key={row.name} className="flex items-center justify-between rounded-xl bg-[#FBFAF7] px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-2 font-bold text-[#111111]">
                    <span>{flagFor(row.name === 'Unknown' ? null : row.name)}</span>
                    {row.name}
                  </span>
                  <span className="text-[#8A8175]">{formatNumber(row.hits)} views</span>
                </div>
              ))}
              {topCities.length > 0 && topCities[0].name !== 'Unknown' && (
                <div className="flex items-center gap-2 pt-1 text-[11px] text-[#8A8175]">
                  <MapPin className="h-3 w-3 text-[#C9A227]" />
                  Top cities: {topCities.filter((c) => c.name !== 'Unknown').map((c) => `${c.name} (${c.hits})`).join(', ')}
                </div>
              )}
            </div>
          )}
        </Panel>

        <Panel title="Browsers" subtitle="Chrome, Safari, Edge and others used by visitors">
          {browsers.length === 0 ? <EmptyNote text="No browser data yet." /> : (
            <div className="space-y-2">
              {browsers.map((row) => (
                <div key={row.name} className="flex items-center justify-between rounded-xl bg-[#FBFAF7] px-3 py-2 text-xs">
                  <span className="font-bold text-[#111111]">{row.name}</span>
                  <span className="text-[#8A8175]">{formatNumber(row.hits)} views</span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      {/* Conversion funnel + busiest days */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Visitor journey" subtitle={`How visitors in ${range.label.toLowerCase()} progress toward becoming clients`}>
          <div className="space-y-3">
            {funnel.map((step, index) => (
              <div key={step.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#111111]">{step.label}</span>
                  <span className="text-[#8A8175]">{formatNumber(step.value)}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4F1EA]">
                  <div
                    className={`h-full rounded-full ${index === 0 ? 'bg-[#C9A227]' : index === funnel.length - 1 ? 'bg-emerald-500' : 'bg-[#111111]'}`}
                    style={{ width: `${Math.max(step.value ? 4 : 0, (step.value / funnelTop) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
            <p className="pt-1 text-[11px] text-[#8A8175]">
              {funnel[0]?.value ? `${Math.round(((funnel[1]?.value || 0) / funnel[0].value) * 100)}%` : '0%'} of visitors open a quote or estimator page, and {funnel[0]?.value ? `${Math.round(((funnel[2]?.value || 0) / funnel[0].value) * 100)}%` : '0%'} reach the portal or invoice area.
            </p>
          </div>
        </Panel>

        <Panel title="Busiest days" subtitle="Which weekdays bring the most traffic (all recorded history)">
          <div className="grid grid-cols-7 items-end gap-1.5">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => {
              const short = day.slice(0, 3);
              const full = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(short)];
              const hits = smartWeekday.get(full) || 0;
              const max = Math.max(1, ...[...smartWeekday.values()]);
              const height = hits ? Math.max(8, Math.round((hits / max) * 100)) : 2;
              return (
                <div key={day} className="flex flex-col items-center gap-1">
                  <div className="flex h-24 w-full items-end rounded-lg bg-[#F4F1EA]">
                    <div className={`w-full rounded-lg ${day === busiestDay?.day ? 'bg-[#C9A227]' : 'bg-[#111111]'}`} style={{ height: `${height}%` }} title={`${full}: ${hits} views`} />
                  </div>
                  <span className="text-[10px] font-bold text-[#8A8175]">{day}</span>
                  <span className="text-[10px] text-[#8A8175]">{hits}</span>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      {/* Recent activity */}
      <Panel title="Recent visits" subtitle={`Latest page views in ${range.label.toLowerCase()}`}>
        {recentVisitors.length === 0 ? <EmptyNote text="No visits recorded in this range." /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#ECE8DF] text-[10px] uppercase tracking-wider text-[#8A8175]">
                  <th className="pb-2 font-bold">When</th>
                  <th className="pb-2 font-bold">Page</th>
                  <th className="pb-2 font-bold">Device</th>
                  <th className="pb-2 font-bold">Source</th>
                  <th className="pb-2 font-bold">Location</th>
                  <th className="pb-2 font-bold text-right">Time on page</th>
                </tr>
              </thead>
              <tbody>
                {recentVisitors.map((event) => {
                  const DeviceIcon = deviceIcon(event.device);
                  return (
                    <tr key={event.id} className="border-b border-[#F4F1EA] last:border-0">
                      <td className="py-2 pr-3 text-[#8A8175]">{relativeTime(event.created_at, now)}</td>
                      <td className="py-2 pr-3 font-bold text-[#111111]">{prettyPath(event.path)}</td>
                      <td className="py-2 pr-3 text-[#444]">
                        <span className="inline-flex items-center gap-1.5"><DeviceIcon className="h-3.5 w-3.5 text-[#C9A227]" />{event.device}</span>
                      </td>
                      <td className="py-2 pr-3 text-[#444]">{event.referrer || 'Direct'}</td>
                      <td className="py-2 pr-3 text-[#444]">{event.country ? `${flagFor(event.country)} ${event.city ? `${event.city}, ` : ''}${event.country}` : '—'}</td>
                      <td className="py-2 text-right text-[#8A8175]">{formatDuration(event.view_duration_seconds)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="rounded-2xl border border-[#ECE8DF] bg-[#FBFAF7] p-4 text-[11px] leading-relaxed text-[#8A8175]">
        <strong className="text-[#111111]">How this works:</strong> every public page and the client portal record an
        anonymous page view and send a heartbeat while the tab is open. Admin, staff and the invoice studio are excluded.
        Visitors are counted by a random browser ID, not by name. Online status times out after{' '}
        {Math.round(ONLINE_WINDOW_MS / 1000)} seconds without activity. History is kept for 180 days; country and city
        come from a lightweight IP lookup when the visitor first loads the site.
      </div>
    </div>
  );
}