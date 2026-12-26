import { eq } from 'drizzle-orm';
import { db } from '../../../server/db/client.js';
import { submissions } from '../../../server/db/schema.js';
import { requireAdmin } from '../../../server/services/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'PATCH') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const { id } = req.query;
  const { status } = req.body || {};
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(422).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid status' } });
  }

  try {
    const [updated] = await db
      .update(submissions)
      .set({ status, reviewedBy: admin.id, reviewedAt: new Date(), updatedAt: new Date() })
      .where(eq(submissions.id, id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Submission not found' } });
    }
    return res.status(200).json({ data: updated });
  } catch (err) {
    console.error('[api/admin/submissions/[id]]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to update submission' } });
  }
}
