'use client';
import { useEffect, useState } from 'react';
import { settingFields } from '@/lib/resources';
import { call, toForm } from './api';
import FieldInput from './FieldInput';

const all = settingFields.flatMap((s) => s.fields);
export default function SettingsForm() {
  const [form, setForm] = useState<any>(null);
  const [msg, setMsg] = useState(''); const [ok, setOk] = useState(false);
  useEffect(() => { call('/api/admin/settings').then((j) => setForm(toForm(all, j.settings))).catch((e) => setMsg(e.message)); }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg(''); setOk(false);
    try { await call('/api/admin/settings', { method: 'PUT', body: JSON.stringify(form) }); setOk(true); } catch (err: any) { setMsg(err.message); }
  }
  if (!form) return <p className="text-muted">{msg || 'Loading…'}</p>;
  return (
    <form onSubmit={save} className="space-y-8">
      {settingFields.map((s) => (
        <fieldset key={s.section} className="card p-5"><legend className="h-display px-2 text-2xl">{s.section}</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">{s.fields.map((f) => <FieldInput key={f.name} field={f} value={form[f.name]} onChange={(v) => setForm({ ...form, [f.name]: v })} />)}</div></fieldset>))}
      <div className="sticky bottom-3 flex items-center gap-3"><button className="btn-primary">Save settings</button>{ok && <span role="status" className="text-sm font-medium text-emerald-600">Saved</span>}{msg && <span role="alert" className="text-sm text-red-600">{msg}</span>}</div>
    </form>
  );
}
