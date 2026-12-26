import { eq, or } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../server/db/client.js';
import { users } from '../../server/db/schema.js';
import { verifyPassword, createSession, setSessionCookie, isRateLimited } from '../../server/services/auth.js';

const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(320),
  password: z.string().min(6).max(200),
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }

  const parsed = loginSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(422).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid credentials format' } });
  }

  const { identifier, password } = parsed.data;
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (isRateLimited(`${ip}:${identifier.toLowerCase()}`)) {
    return res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again later.' } });
  }

  try {
    const [user] = await db
      .select()
      .from(users)
      .where(or(eq(users.email, identifier.toLowerCase()), eq(users.displayName, identifier)))
      .limit(1);

    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash) || user.role !== 'admin') {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid credentials' } });
    }

    const { token, expiresAt } = await createSession(user.id);
    setSessionCookie(res, token, expiresAt);
    return res.status(200).json({
      data: { id: user.id, email: user.email, displayName: user.displayName, role: user.role },
    });
  } catch (err) {
    console.error('[api/auth/login]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to log in' } });
  }
}
