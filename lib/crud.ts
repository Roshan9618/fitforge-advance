import { Field } from './resources';
import { slugify } from './utils';

/** Coerce + whitelist a request body against a field list (server-side input validation for admin forms). */
export function coerce(fields: Field[], body: any, partial = false) {
  const out: any = {};
  const errors: string[] = [];
  for (const f of fields) {
    if (!(f.name in body)) {
      if (!partial && f.required) errors.push(`${f.label} is required`);
      continue;
    }
    let v = body[f.name];
    switch (f.type) {
      case 'number': v = v === '' || v == null ? undefined : Number(v); if (v !== undefined && !Number.isFinite(v)) errors.push(`${f.label} must be a number`); break;
      case 'boolean': v = v === true || v === 'true'; break;
      case 'list': v = Array.isArray(v) ? v.map(String) : String(v || '').split(',').map((s) => s.trim()).filter(Boolean); break;
      case 'select': v = String(v ?? ''); if (v && f.options && !f.options.includes(v)) errors.push(`${f.label} has an invalid value`); break;
      case 'date': v = v ? new Date(v) : undefined; if (v && isNaN(+v)) errors.push(`${f.label} is not a valid date`); break;
      default: v = String(v ?? '').slice(0, f.type === 'textarea' ? 20000 : 600).trim();
    }
    if (f.required && (v === '' || v === undefined || (Array.isArray(v) && !v.length))) errors.push(`${f.label} is required`);
    out[f.name] = v;
  }
  return { data: out, errors };
}
export const withSlug = (data: any, from?: string) => {
  if (from && data[from] && !data.slug) data.slug = slugify(data[from]);
  return data;
};
