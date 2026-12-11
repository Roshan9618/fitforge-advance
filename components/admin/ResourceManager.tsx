'use client';
import { useCallback, useEffect, useState } from 'react';
import { resources } from '@/lib/resources';
import { fmtDate } from '@/lib/utils';
import { call, toForm } from './api';
import FieldInput from './FieldInput';
import Modal from './Modal';

export default function ResourceManager({ resource }: { resource: string }) {
  const r = resources[resource];
  const [data, setData] = useState<{ items: any[]; total: number; pages: number }>({ items: [], total: 0, pages: 1 });
  const [q, setQ] = useState(''); const [page, setPage] = useState(1); const [status, setStatus] = useState('');
  const [edit, setEdit] = useState<any | null>(null); const [form, setForm] = useState<any>({});
  const [msg, setMsg] = useState(''); const [saving, setSaving] = useState(false); const [loading, setLoading] = useState(true);
  const statusField = r.fields.find((f) => f.name === 'status');

  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await call(`/api/admin/res/${resource}?q=${encodeURIComponent(q)}&page=${page}&status=${status}`)); setMsg(''); } catch (e: any) { setMsg(e.message); } finally { setLoading(false); }
  }, [resource, q, page, status]);
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);

  const open = (item: any) => { setEdit(item); setForm(toForm(r.fields, item)); setMsg(''); };
  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setMsg('');
    try {
      await call(edit._id ? `/api/admin/res/${resource}/${edit._id}` : `/api/admin/res/${resource}`, { method: edit._id ? 'PUT' : 'POST', body: JSON.stringify(form) });
      setEdit(null); load();
    } catch (err: any) { setMsg(err.message); } finally { setSaving(false); }
  }
  async function del(id: string) { if (!confirm('Delete this item permanently?')) return; try { await call(`/api/admin/res/${resource}/${id}`, { method: 'DELETE' }); load(); } catch (e: any) { setMsg(e.message); } }
  async function setStatusOf(id: string, v: string) { try { await call(`/api/admin/res/${resource}/${id}`, { method: 'PUT', body: JSON.stringify({ status: v }) }); load(); } catch (e: any) { setMsg(e.message); } }
  const show = (v: any) => (typeof v === 'boolean' ? (v ? 'Yes' : 'No') : Array.isArray(v) ? v.join(', ') : /^\d{4}-\d{2}-\d{2}T/.test(String(v)) ? fmtDate(v) : v ?? '—');

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-display text-4xl">{r.label}</h1>
        <button className="btn-primary" onClick={() => open({})}>Add new</button>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Search…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search" />
        {statusField && <select className="input max-w-[11rem]" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status"><option value="">All statuses</option>{statusField.options!.map((o) => <option key={o}>{o}</option>)}</select>}
      </div>
      {msg && !edit && <p role="alert" className="mb-3 text-sm text-red-600">{msg}</p>}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-muted"><tr>{r.columns.map((c) => <th key={c} className="px-4 py-3 font-semibold">{r.fields.find((f) => f.name === c)?.label.replace(/ \(.*/, '') || c}</th>)}<th className="px-4 py-3" /></tr></thead>
          <tbody className="divide-y divide-line">
            {data.items.map((it) => (
              <tr key={it._id}>
                {r.columns.map((c) => <td key={c} className="max-w-[16rem] truncate px-4 py-3">{c === 'status' && statusField ? <select className="input py-1" value={it.status} onChange={(e) => setStatusOf(it._id, e.target.value)} aria-label="Status">{statusField.options!.map((o) => <option key={o}>{o}</option>)}</select> : show(it[c])}</td>)}
                <td className="whitespace-nowrap px-4 py-3 text-right"><button className="btn-ghost btn-sm mr-2" onClick={() => open(it)}>Edit</button><button className="btn-ghost btn-sm text-red-600" onClick={() => del(it._id)}>Delete</button></td>
              </tr>))}
            {!loading && !data.items.length && <tr><td colSpan={r.columns.length + 1} className="px-4 py-10 text-center text-muted">Nothing here yet. Use “Add new” to create the first one.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-muted"><span>{data.total} total</span>
        <div className="flex items-center gap-2"><button className="btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {data.pages}</span><button className="btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button></div></div>
      {edit && (
        <Modal title={edit._id ? 'Edit' : 'Add new'} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">{r.fields.map((f) => <FieldInput key={f.name} field={f} value={form[f.name]} onChange={(v) => setForm({ ...form, [f.name]: v })} />)}</div>
            {msg && <p role="alert" className="text-sm text-red-600">{msg}</p>}
            <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </form>
        </Modal>)}
    </div>
  );
}
