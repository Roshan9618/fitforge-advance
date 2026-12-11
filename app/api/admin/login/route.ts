import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { AdminUser } from '@/lib/models';
import { COOKIE, signToken } from '@/lib/auth';
import { api } from '@/lib/auth';
import { clientIp, rateLimit } from '@/lib/utils';

export const POST = api(async (req: Request) => {
  if (!rateLimit('login:' + clientIp(req), 8, 15 * 60 * 1000)) return Response.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
  const p = z.object({ email: z.string().email().max(200), password: z.string().min(1).max(200) }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return Response.json({ error: 'Enter a valid email and password' }, { status: 400 });
  await connectDB();
  const user = await AdminUser.findOne({ email: p.data.email.toLowerCase() });
  // Compare against a dummy hash when user is missing to keep timing similar
  const hash = user?.passwordHash || '$2a$12$C6UzMDM.H6dfI/f/IKcEeO5G7nBqk3m4g0nE0kqD5V1q0g1v1w2yK';
  const ok = await bcrypt.compare(p.data.password, hash);
  if (!user || !ok) return Response.json({ error: 'Incorrect email or password' }, { status: 401 });
  const token = await signToken({ id: String(user._id), email: user.email, name: user.name || 'Admin' });
  const res = Response.json({ ok: true });
  res.headers.append('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
  return res;
});
