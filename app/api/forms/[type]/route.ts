import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { Booking, Enquiry, Member, Plan } from '@/lib/models';
import { clientIp, rateLimit } from '@/lib/utils';

const phone = z.string().trim().regex(/^[+\d][\d\s\-()]{7,18}$/, 'Enter a valid phone number');
const txt = (n = 120) => z.string().trim().max(n);
const base = { name: txt(80).min(2, 'Enter your name'), phone, email: z.union([z.literal(''), z.string().trim().email('Enter a valid email')]).optional(), website: z.string().max(0).optional() /* honeypot */ };

const schemas: Record<string, z.ZodTypeAny> = {
  trial: z.object({ ...base, preferredDate: txt(20).optional(), preferredTime: txt(40).optional(), program: txt().optional(), message: txt(1000).optional() }),
  visit: z.object({ ...base, preferredDate: txt(20).min(1, 'Choose a date'), preferredTime: txt(40).optional(), message: txt(1000).optional() }),
  enquiry: z.object({ ...base, subject: txt().optional(), message: txt(1000).optional(), source: txt(60).optional() }),
  contact: z.object({ ...base, subject: txt().optional(), message: txt(1000).min(5, 'Write a short message') }),
  register: z.object({ ...base, gender: txt(20).optional(), dob: txt(20).optional(), goal: txt(200).optional(), planId: z.string().regex(/^[a-f\d]{24}$/i, 'Choose a plan'), healthNotes: txt(1000).optional(), consent: z.literal(true, { errorMap: () => ({ message: 'Please accept the terms and privacy policy' }) }) }),
};

export async function POST(req: Request, { params }: { params: { type: string } }) {
  const schema = schemas[params.type];
  if (!schema) return Response.json({ error: 'Unknown form' }, { status: 404 });
  if (!rateLimit('form:' + clientIp(req), 10, 10 * 60_000)) return Response.json({ error: 'Too many submissions. Please try again later.' }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { website, ...d } = parsed.data as any;
  try {
    await connectDB();
    if (params.type === 'trial' || params.type === 'visit') await Booking.create({ ...d, kind: params.type === 'trial' ? 'free-trial' : 'gym-visit' });
    else if (params.type === 'register') {
      const plan = await Plan.findOne({ _id: d.planId, active: true }).lean<any>();
      if (!plan) return Response.json({ error: 'That plan is not available' }, { status: 400 });
      await Member.create({ ...d, planName: plan.name, price: plan.price, status: 'Pending', paymentStatus: 'Not configured' });
    } else await Enquiry.create({ ...d, source: d.source || params.type });
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'We could not save your request. Please call us or try again.' }, { status: 500 });
  }
}
