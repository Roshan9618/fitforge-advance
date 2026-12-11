import { connectDB } from '@/lib/db';
import { api, requireAdmin } from '@/lib/auth';
import { Setting } from '@/lib/models';
import { settingFields } from '@/lib/resources';
import { coerce } from '@/lib/crud';
import { getSettings } from '@/lib/data';
import { setPath } from '@/lib/utils';

export const GET = api(async () => { await requireAdmin(); return Response.json({ settings: await getSettings() }); });

export const PUT = api(async (req: Request) => {
  await requireAdmin();
  const body = await req.json().catch(() => ({}));
  const fields = settingFields.flatMap((s) => s.fields.map((f) => (f.name === 'hours' ? { ...f, type: 'list' as const } : f)));
  // 'hours' arrive as newline text; convert before coercing
  if (typeof body.hours === 'string') body.hours = body.hours.split('\n').map((s: string) => s.trim()).filter(Boolean);
  const { data, errors } = coerce(fields, body, true);
  if (errors.length) return Response.json({ error: errors[0] }, { status: 400 });
  if (data['pixel.pixelId'] && !/^\d{6,20}$/.test(data['pixel.pixelId'])) return Response.json({ error: 'Pixel ID must be 6-20 digits' }, { status: 400 });
  const $set: any = {};
  for (const [k, v] of Object.entries(data)) setPath($set, k, v);
  const flat: any = {};
  const walk = (o: any, p = '') => Object.entries(o).forEach(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date) ? walk(v, p + k + '.') : (flat[p + k] = v)));
  walk($set);
  await connectDB();
  await Setting.findOneAndUpdate({ key: 'site' }, { $set: flat }, { upsert: true, new: true });
  return Response.json({ ok: true });
});
