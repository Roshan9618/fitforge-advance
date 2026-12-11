'use client';
import { useState } from 'react';
import type { Field } from '@/lib/resources';

export default function FieldInput({ field, value, onChange }: { field: Field; value: any; onChange: (v: any) => void }) {
  const [up, setUp] = useState(false);
  const [err, setErr] = useState('');
  const id = 'f-' + field.name;
  async function upload(file?: File) {
    if (!file) return;
    setUp(true); setErr('');
    try {
      const fd = new FormData(); fd.append('file', file);
      const r = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      onChange(j.url);
    } catch (e: any) { setErr(e.message); } finally { setUp(false); }
  }
  return (
    <div className={field.type === 'textarea' || field.type === 'image' ? 'sm:col-span-2' : ''}>
      {field.type !== 'boolean' && <label className="label" htmlFor={id}>{field.label}{field.required && ' *'}</label>}
      {field.type === 'textarea' && <textarea id={id} className="input" rows={5} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
      {field.type === 'select' && <select id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{field.options!.map((o) => <option key={o} value={o}>{o || '—'}</option>)}</select>}
      {field.type === 'boolean' && <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{field.label}</label>}
      {field.type === 'image' && (
        <div className="space-y-2">
          <div className="flex gap-2"><input id={id} className="input" placeholder="https://… or upload" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
            <label className="btn-ghost btn-sm cursor-pointer whitespace-nowrap">{up ? 'Uploading…' : 'Upload'}<input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} /></label></div>
          {value && <img src={value} alt="" className="h-20 rounded border border-line object-cover" />}
          {err && <p className="text-xs text-red-600">{err}</p>}
        </div>)}
      {['text', 'number', 'list', 'date'].includes(field.type) && <input id={id} className="input" type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'} step="any" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
      {field.help && <p className="mt-1 text-xs text-muted">{field.help}</p>}
    </div>
  );
}
