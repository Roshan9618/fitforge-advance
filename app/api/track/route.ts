import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { AnalyticsEvent } from '@/lib/models';
import { clientIp, rateLimit } from '@/lib/utils';

const schema = z.object({ type: z.enum(['pageview', 'click']), path: z.string().max(300), label: z.string().max(120).optional(), vid: z.string().max(64), ref: z.string().max(300).optional() });

const device = (ua: string) => (/ipad|tablet/i.test(ua) ? 'Tablet' : /mobi|android|iphone/i.test(ua) ? 'Mobile' : 'Desktop');
function source(ref?: string) {
  if (!ref) return 'Direct';
  try {
    const h = new URL(ref).hostname.replace(/^www\./, '');
    if (/google\.|bing\.|duckduckgo\./.test(h)) return 'Search';
    if (/facebook\.|instagram\.|fb\.|youtube\.|t\.co|twitter\.|x\.com|linkedin\./.test(h)) return 'Social';
    return h;
  } catch { return 'Direct'; }
}

export async function POST(req: Request) {
  try {
    const ua = req.headers.get('user-agent') || '';
    if (/bot|crawl|spider|headless|lighthouse/i.test(ua)) return new Response(null, { status: 204 });
    if (!rateLimit('track:' + clientIp(req), 120, 60_000)) return new Response(null, { status: 429 });
    const p = schema.safeParse(JSON.parse((await req.text()) || '{}'));
    if (!p.success || p.data.path.startsWith('/admin')) return new Response(null, { status: 204 });
    await connectDB();
    await AnalyticsEvent.create({ type: p.data.type, path: p.data.path.split('?')[0], label: p.data.label, visitorId: p.data.vid, device: device(ua), source: p.data.type === 'pageview' ? source(p.data.ref) : undefined });
  } catch {}
  return new Response(null, { status: 204 });
}
