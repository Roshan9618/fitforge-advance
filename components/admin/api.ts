export async function call(url: string, opts: RequestInit = {}) {
  const r = await fetch(url, { headers: { 'content-type': 'application/json' }, ...opts });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Request failed');
  return j;
}
export const bytes = (n?: number | null) => {
  if (n == null) return 'Unavailable';
  const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0, v = n;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
  return `${v.toFixed(i ? 2 : 0)} ${u[i]}`;
};
export const toForm = (fields: { name: string; type: string }[], item: any = {}) => {
  const o: any = {};
  for (const f of fields) {
    const v = f.name.split('.').reduce((a: any, k) => (a == null ? a : a[k]), item);
    o[f.name] = f.type === 'list' ? (Array.isArray(v) ? v.join(', ') : v || '') : f.type === 'date' ? (v ? String(v).slice(0, 10) : '') : f.type === 'boolean' ? !!v : f.name === 'hours' ? (Array.isArray(v) ? v.join('\n') : v || '') : (v ?? '');
  }
  return o;
};
