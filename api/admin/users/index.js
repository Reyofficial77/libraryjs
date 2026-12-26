import { desc } from 'drizzle-orm';
import { db } from '../../../server/db/client.js';
import { users } from '../../../server/db/schema.js';
import { requireAdmin } from '../../../server/services/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const rows = await db
      .select({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));

    return res.status(200).json({ data: rows, meta: { total: rows.length } });
  } catch (err) {
    console.error('[api/admin/users]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to load users' } });
  }
}
