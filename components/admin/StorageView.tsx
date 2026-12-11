'use client';
import { useEffect, useState } from 'react';
import { call, bytes } from './api';

function Bar({ used, limit, warn }: { used: number; limit: number; warn: number }) {
  const pct = Math.min(100, (used / limit) * 100);
  const color = pct >= 90 ? 'bg-red-600' : pct >= warn ? 'bg-amber-500' : 'bg-accent';
  return <div><div className="h-2.5 overflow-hidden rounded bg-line"><div className={`h-full ${color}`} style={{ width: pct + '%' }} /></div>
    <p className="mt-1 text-xs text-muted">{pct.toFixed(1)}% of {bytes(limit)}{pct >= 90 ? ' · CRITICAL: free up space or upgrade' : pct >= warn ? ' · Warning: approaching limit' : ''}</p></div>;
}
const Stat = ({ l, v, note }: { l: string; v: React.ReactNode; note?: string }) => <div><p className="text-xs text-muted">{l}</p><p className="text-lg font-semibold tabular-nums">{v}</p>{note && <p className="text-[11px] text-muted">{note}</p>}</div>;

export default function StorageView() {
  const [d, setD] = useState<any>(null); const [warn, setWarn] = useState(80); const [err, setErr] = useState('');
  useEffect(() => { call('/api/admin/storage').then(setD).catch((e) => setErr(e.message)); call('/api/admin/settings').then((j) => setWarn(j.settings.storageWarnPct || 80)).catch(() => {}); }, []);
  if (err) return <p role="alert" className="text-red-600">{err}</p>;
  if (!d) return <p className="text-muted">Loading provider metrics…</p>;
  const m = d.mongo, c = d.cloudinary;
  return (
    <div className="space-y-6">
      <h1 className="h-display text-4xl">Storage</h1>
      <p className="text-sm text-muted">Values below come straight from MongoDB and Cloudinary. Anything a provider does not return is shown as “Unavailable”, never estimated.</p>
      <section className="card p-5">
        <div className="mb-4 flex items-center justify-between"><h2 className="h-display text-2xl">MongoDB Atlas</h2><span className={`badge ${m.status === 'connected' ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-red-500/20 text-red-700 dark:text-red-300'}`}>{m.status === 'connected' ? 'Connected' : m.status === 'error' ? 'Error' : 'Disconnected'}</span></div>
        {m.status === 'connected' ? <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4"><Stat l="Database" v={m.db} /><Stat l="Data size" v={bytes(m.dataSize)} /><Stat l="Storage size (on disk)" v={bytes(m.storageSize)} /><Stat l="Index size" v={bytes(m.indexSize)} /><Stat l="Total documents" v={m.objects?.toLocaleString('en-IN')} /></div>
          <div className="mt-4">{m.limitBytes ? <><Bar used={m.storageSize + m.indexSize} limit={m.limitBytes} warn={warn} /><p className="mt-1 text-[11px] text-muted">{m.limitNote}</p></> : <p className="text-xs text-muted">Set MONGODB_STORAGE_LIMIT_MB to show a usage bar against your Atlas tier limit.</p>}</div>
          <table className="mt-5 w-full text-left text-sm"><thead className="border-b border-line text-xs text-muted"><tr><th className="py-2">Collection</th><th>Records</th><th>Data size</th><th>Storage size</th></tr></thead>
            <tbody className="divide-y divide-line">{m.collections.map((x: any) => <tr key={x.name}><td className="py-2 font-medium">{x.name}</td><td>{x.count.toLocaleString('en-IN')}</td><td>{bytes(x.size)}</td><td>{bytes(x.storageSize)}</td></tr>)}</tbody></table>
        </> : <p className="text-sm text-red-600">{m.message || 'Could not connect to MongoDB. Check MONGODB_URI and Atlas network access.'}</p>}
      </section>
      <section className="card p-5">
        <div className="mb-4 flex items-center justify-between"><h2 className="h-display text-2xl">Cloudinary</h2><span className={`badge ${c.status === 'connected' ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'}`}>{c.status === 'connected' ? 'Connected' : c.status === 'not_configured' ? 'Not configured' : 'Error'}</span></div>
        {c.status === 'connected' ? <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat l="Plan" v={c.plan || 'Unavailable'} /><Stat l="Storage used" v={bytes(c.storage?.usage)} /><Stat l="Bandwidth used" v={bytes(c.bandwidth?.usage)} note="current billing period" />
            <Stat l="Uploaded media (originals)" v={c.resources?.toLocaleString('en-IN') ?? 'Unavailable'} /><Stat l="Derived assets" v={c.derivedResources?.toLocaleString('en-IN') ?? 'Unavailable'} /><Stat l="Transformations" v={c.transformations?.usage?.toLocaleString('en-IN') ?? 'Unavailable'} />
            <Stat l="Credits used" v={c.credits?.usage ?? 'Unavailable'} note={c.credits?.limit ? `of ${c.credits.limit}` : undefined} />
          </div>
          <div className="mt-4">{c.storage?.limit ? <Bar used={c.storage.usage} limit={c.storage.limit} warn={warn} /> : c.credits?.limit ? <><Bar used={c.credits.usage} limit={c.credits.limit} warn={warn} /><p className="text-[11px] text-muted">Cloudinary reports usage in credits on this plan; the bar shows credits, not raw bytes.</p></> : <p className="text-xs text-muted">Cloudinary did not return a storage limit for this plan, so no warning bar is shown.</p>}</div>
          {c.lastUpdated && <p className="mt-3 text-xs text-muted">Provider last updated: {c.lastUpdated}</p>}
        </> : <p className="text-sm text-muted">{c.status === 'error' ? c.message : 'Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to see media storage metrics.'}</p>}
      </section>
    </div>
  );
}
