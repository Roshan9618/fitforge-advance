'use client';
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { call } from './api';

const COLORS = ['#2654ff', '#ff6224', '#14b8a6', '#a855f7', '#eab308', '#ec4899', '#64748b', '#22c55e'];

export function useAnalytics(range: number, demo: boolean) {
  const [d, setD] = useState<any>(null); const [err, setErr] = useState('');
  useEffect(() => { setD(null); call(`/api/admin/analytics?range=${range}&demo=${demo ? 1 : 0}`).then(setD).catch((e) => setErr(e.message)); }, [range, demo]);
  return { d, err };
}
export function Controls({ range, setRange, demo, setDemo, info }: any) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <select className="input max-w-[10rem]" value={range} onChange={(e) => setRange(Number(e.target.value))} aria-label="Date range"><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} />Include demo data</label>
      {info?.demoRecords && (info.demoRecords.analytics > 0 || info.demoRecords.members > 0) && <span className="text-xs text-muted">Database holds {info.demoRecords.analytics} demo analytics events, {info.demoRecords.members} demo members, {info.demoRecords.bookings} demo bookings (seeded). Untick to see real data only.</span>}
    </div>
  );
}

const Card = ({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) => (
  <section className="card p-4"><h3 className="mb-3 text-sm font-semibold">{title}</h3><div className="h-64">{children}</div>{note && <p className="mt-2 text-xs text-muted">{note}</p>}</section>
);
const NoData = () => <p className="flex h-full items-center justify-center text-sm text-muted">No data in this period yet</p>;
const tip = { contentStyle: { background: 'rgb(var(--card))', border: '1px solid rgb(var(--line))', borderRadius: 8, fontSize: 12 } };
const axis = { tick: { fontSize: 11, fill: 'rgb(var(--muted))' }, stroke: 'rgb(var(--line))' };

function Series({ data, keys }: { data: any[]; keys: [string, string][] }) {
  if (!data?.some((x) => keys.some(([k]) => x[k]))) return <NoData />;
  return <ResponsiveContainer><LineChart data={data}><CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 3" /><XAxis dataKey="label" {...axis} minTickGap={24} /><YAxis {...axis} allowDecimals={false} width={32} /><Tooltip {...tip} /><Legend />{keys.map(([k, n], i) => <Line key={k} dataKey={k} name={n} stroke={COLORS[i]} strokeWidth={2} dot={false} />)}</LineChart></ResponsiveContainer>;
}
function Bars({ data, x = 'label', keys = [['count', 'Count']], horizontal = false }: { data: any[]; x?: string; keys?: string[][]; horizontal?: boolean }) {
  if (!data?.length) return <NoData />;
  return <ResponsiveContainer><BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={horizontal ? { left: 24 } : undefined}><CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 3" />
    {horizontal ? <><XAxis type="number" {...axis} allowDecimals={false} /><YAxis type="category" dataKey={x} width={110} {...axis} /></> : <><XAxis dataKey={x} {...axis} /><YAxis {...axis} allowDecimals={false} width={32} /></>}
    <Tooltip {...tip} />{keys.length > 1 && <Legend />}{keys.map(([k, n], i) => <Bar key={k} dataKey={k} name={n} fill={COLORS[i]} radius={[3, 3, 0, 0]} />)}</BarChart></ResponsiveContainer>;
}
function Donut({ data }: { data: any[] }) {
  if (!data?.length) return <NoData />;
  return <ResponsiveContainer><PieChart><Pie data={data} dataKey="count" nameKey="label" innerRadius={50} outerRadius={85} paddingAngle={2}>{data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip {...tip} /><Legend /></PieChart></ResponsiveContainer>;
}

export default function AnalyticsView() {
  const [range, setRange] = useState(30); const [demo, setDemo] = useState(true);
  const { d, err } = useAnalytics(range, demo);
  return (
    <div>
      <h1 className="h-display mb-4 text-4xl">Analytics</h1>
      <Controls {...{ range, setRange, demo, setDemo, info: d }} />
      {err && <p role="alert" className="text-red-600">{err}</p>}
      {!d && !err && <p className="text-muted">Loading…</p>}
      {d && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title={`Daily visitors and page views (last ${range} days)`}><Series data={d.daily} keys={[['visitors', 'Visitors'], ['views', 'Page views']]} /></Card>
          <Card title="Weekly visitors (last 12 weeks)"><Bars data={d.weekly} keys={[['visitors', 'Visitors'], ['views', 'Page views']]} /></Card>
          <Card title="Monthly visitors (last 12 months)"><Bars data={d.monthly} keys={[['visitors', 'Visitors'], ['views', 'Page views']]} /></Card>
          <Card title="Membership registrations by month"><Bars data={d.memberTrend} keys={[['count', 'Registrations']]} /></Card>
          <Card title="Membership plan popularity"><Donut data={d.planPopularity} /></Card>
          <Card title="Free trial bookings by month"><Bars data={d.trialTrend} keys={[['count', 'Trial bookings']]} /></Card>
          <Card title="Most visited pages"><Bars data={d.topPages} horizontal /></Card>
          <Card title="Most clicked buttons"><Bars data={d.topClicks} horizontal /></Card>
          <Card title="Device breakdown"><Donut data={d.devices} /></Card>
          <Card title="Traffic sources" note="Based on the browser referrer. Direct means no referrer was sent (typed URL, bookmarks, some apps)."><Bars data={d.sources} /></Card>
        </div>)}
    </div>
  );
}
