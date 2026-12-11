import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export const COOKIE = 'admin_token';
const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error('AUTH_SECRET must be set (min 32 chars)');
  return new TextEncoder().encode(s);
};

export async function signToken(payload: { id: string; email: string; name: string }) {
  return new SignJWT(payload).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('8h').sign(secret());
}
export async function verifyToken(token?: string) {
  if (!token) return null;
  try {
    return (await jwtVerify(token, secret())).payload as { id: string; email: string; name: string };
  } catch {
    return null;
  }
}
/** Server-side authorization check used inside every admin route handler. */
export async function getAdmin() {
  return verifyToken(cookies().get(COOKIE)?.value);
}
export async function requireAdmin() {
  const a = await getAdmin();
  if (!a) throw new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'content-type': 'application/json' } });
  return a;
}
/** Wrap handlers: converts thrown Responses / errors to JSON. */
export function api<T extends any[]>(fn: (...args: T) => Promise<Response>) {
  return async (...args: T) => {
    try {
      return await fn(...args);
    } catch (e: any) {
      if (e instanceof Response) return e;
      console.error(e);
      return Response.json({ error: e?.message?.includes('MONGODB_URI') ? 'Database is not configured' : 'Server error' }, { status: 500 });
    }
  };
}
