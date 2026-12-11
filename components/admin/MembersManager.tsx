'use client';
import { useCallback, useEffect, useState } from 'react';
import { memberFields } from '@/lib/member-fields';
import { fmtDate, inr } from '@/lib/utils';
import { call, toForm } from './api';
import FieldInput from './FieldInput';
import Modal from './Modal';

const color: Record<string, string> = { Pending: 'bg-amber-500/20 text-amber-700 dark:text-amber-300', Active: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300', Expired: 'bg-zinc-500/20', Cancelled: 'bg-red-500/20 text-red-700 dark:text-red-300' };

export default function MembersManager() {
  const [d, setD] = useState<any>({ items: [], total: 0, pages: 1, plans: [] });
  const [q, setQ] = useState(''); const [status, setStatus] = useState(''); const [plan, setPlan] = useState(''); const [page, setPage] = useState(1);
  const [edit, setEdit] = useState<any | null>(null); const [form, setForm] = useState<any>({}); const [msg, setMsg] = useState('');
  const qs = `q=${encodeURIComponent(q)}&status=${status}&plan=${encodeURIComponent(plan)}`;
  const load = useCallback(async () => { try { setD(await call(`/api/admin/members?${qs}&page=${page}`)); setMsg(''); } catch (e: any) { setMsg(e.message); } }, [qs, page]);
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);

  const open = (m: any) => { setEdit(m); setForm(toForm(memberFields, m)); setMsg(''); };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    try { await call(edit._id ? `/api/admin/members/${edit._id}` : '/api/admin/members', { method: edit._id ? 'PUT' : 'POST', body: JSON.stringify(form) }); setEdit(null); load(); } catch (err: any) { setMsg(err.message); }
  }
  const setStatusOf = async (id: string, s: string) => { try { await call(`/api/admin/members/${id}`, { method: 'PUT', body: JSON.stringify({ status: s }) }); load(); } catch (e: any) { setMsg(e.message); } };
  const del = async (id: string) => { if (confirm('Delete this member permanently?')) { await call(`/api/admin/members/${id}`, { method: 'DELETE' }); load(); } };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-display text-4xl">Members</h1>
        <div className="flex gap-2"><a className="btn-ghost" href={`/api/admin/members/export?status=${status}&plan=${encodeURIComponent(plan)}`}>Export CSV</a><button className="btn-primary" onClick={() => open({ status: 'Pending' })}>Add member</button></div>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Search name, phone or email" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search members" />
        <select className="input max-w-[10rem]" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status"><option value="">All statuses</option>{['Pending', 'Active', 'Expired', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input max-w-[12rem]" value={plan} onChange={(e) => { setPlan(e.target.value); setPage(1); }} aria-label="Plan"><option value="">All plans</option>{d.plans.filter(Boolean).map((p: string) => <option key={p}>{p}</option>)}</select>
      </div>
      {msg && !edit && <p role="alert" className="mb-3 text-sm text-red-600">{msg}</p>}
      <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs text-muted"><tr>{['Member', 'Plan', 'Status', 'Start', 'Expiry', 'Payment', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{d.items.map((m: any) => (
          <tr key={m._id}>
            <td className="px-4 py-3"><p className="font-semibold">{m.name}{m.isDemo && <span className="badge ml-2 bg-line/60">demo</span>}</p><p className="text-xs text-muted">{m.phone}{m.email ? ` · ${m.email}` : ''}</p></td>
            <td className="px-4 py-3">{m.planName}<p className="text-xs text-muted">{m.price ? inr(m.price) : ''}</p></td>
            <td className="px-4 py-3"><span className={`badge ${color[m.status]}`}>{m.status}</span></td>
            <td className="px-4 py-3">{fmtDate(m.startDate)}</td><td className="px-4 py-3">{fmtDate(m.endDate)}</td><td className="px-4 py-3">{m.paymentStatus}</td>
            <td className="whitespace-nowrap px-4 py-3 text-right">
              {m.status === 'Pending' && <><button className="btn-primary btn-sm mr-1" onClick={() => setStatusOf(m._id, 'Active')}>Approve</button><button className="btn-ghost btn-sm mr-1" onClick={() => setStatusOf(m._id, 'Cancelled')}>Reject</button></>}
              <button className="btn-ghost btn-sm mr-1" onClick={() => open(m)}>Edit</button><button className="btn-ghost btn-sm text-red-600" onClick={() => del(m._id)}>Delete</button>
            </td></tr>))}
          {!d.items.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No members match. Registrations from the website appear here as Pending.</td></tr>}
        </tbody></table></div>
      <div className="mt-4 flex items-center justify-between text-sm text-muted"><span>{d.total} members</span><div className="flex items-center gap-2"><button className="btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {d.pages}</span><button className="btn-ghost btn-sm" disabled={page >= d.pages} onClick={() => setPage(page + 1)}>Next</button></div></div>
      {edit && <Modal title={edit._id ? 'Edit member' : 'Add member'} onClose={() => setEdit(null)}>
        <form onSubmit={save} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2">{memberFields.map((f) => <FieldInput key={f.name} field={f} value={form[f.name]} onChange={(v) => setForm({ ...form, [f.name]: v })} />)}</div>
          <p className="text-xs text-muted">Setting status to Active without dates starts the membership today and ends it after the plan duration.</p>
          {msg && <p role="alert" className="text-sm text-red-600">{msg}</p>}<button className="btn-primary">Save</button></form></Modal>}
    </div>
  );
}
