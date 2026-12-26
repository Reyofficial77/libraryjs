import { getAdminUser } from '../../server/services/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }
  const user = await getAdminUser(req);
  if (!user) {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Admin session required' } });
  }
  return res.status(200).json({ data: user });
}
