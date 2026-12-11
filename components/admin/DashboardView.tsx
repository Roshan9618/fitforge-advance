'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Controls, useAnalytics } from './AnalyticsView';
import { fmtDate } from '@/lib/utils';

export default function DashboardView() {
  const [range, setRange] = useState(30); const [demo, setDemo] = useState(true);
  const { d, err } = useAnalytics(range, demo);
  const t = d?.totals;
  const kpis: [string, any, string?][] = t ? [
    ['Website visitors', t.visitors, `unique, last ${range} days`], ['Page views', t.pageViews], ['Button clicks', t.clicks], ['Membership enquiries', t.membershipEnquiries, `${t.enquiries} total enquiries`],
    ['Registered members', t.members, `${t.pending} pending approval`], ['Active memberships', t.active], ['Expired memberships', t.expired], ['New trial bookings', t.trialsNew, `${t.trialsAll} trial bookings in total`], ['Appointment requests', t.appointments, 'gym visits'],
  ] : [];
  return (
    <div>
      <h1 className="h-display mb-4 text-4xl">Dashboard</h1>
      <Controls {...{ range, setRange, demo, setDemo, info: d }} />
      {err && <p role="alert" className="text-red-600">{err}</p>}
      {!d && !err && <p className="text-muted">Loading…</p>}
      {d && <>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{kpis.map(([l, v, s]) => <div key={l} className="card p-5"><p className="text-sm text-muted">{l}</p><p className="h-display mt-1 text-5xl tabular-nums">{Number(v).toLocaleString('en-IN')}</p>{s && <p className="mt-1 text-xs text-muted">{s}</p>}</div>)}</div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <section className="card p-5"><h2 className="mb-3 font-semibold">Recent activity</h2>
            {d.recent.length ? <ul className="divide-y divide-line text-sm">{d.recent.map((a: any, i: number) => <li key={i} className="flex gap-3 py-2.5"><span className="badge h-fit bg-line/60">{a.type}</span><span className="flex-1">{a.text}</span><span className="whitespace-nowrap text-xs text-muted">{fmtDate(a.at)}</span></li>)}</ul> : <p className="text-sm text-muted">No activity yet.</p>}</section>
          <section className="card p-5"><h2 className="mb-3 font-semibold">Shortcuts</h2><div className="grid gap-2 text-sm">
            <Link className="btn-ghost justify-start" href="/admin/members">Review pending members ({t.pending})</Link><Link className="btn-ghost justify-start" href="/admin/content/bookings">Trial and visit bookings</Link><Link className="btn-ghost justify-start" href="/admin/content/enquiries">Customer enquiries</Link><Link className="btn-ghost justify-start" href="/admin/analytics">Full analytics</Link><Link className="btn-ghost justify-start" href="/admin/storage">Storage usage</Link></div></section>
        </div></>}
    </div>
  );
}
