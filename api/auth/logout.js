import { parseCookies, destroySession, clearSessionCookie, SESSION_COOKIE } from '../../server/services/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }
  try {
    const token = parseCookies(req.headers?.cookie || '')[SESSION_COOKIE];
    await destroySession(token);
    clearSessionCookie(res);
    return res.status(200).json({ data: { loggedOut: true } });
  } catch (err) {
    console.error('[api/auth/logout]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to log out' } });
  }
}
