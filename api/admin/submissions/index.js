import { desc, eq } from 'drizzle-orm';
import { db } from '../../../server/db/client.js';
import { submissions, categories } from '../../../server/db/schema.js';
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
        id: submissions.id,
        libraryName: submissions.libraryName,
        npmPackageName: submissions.npmPackageName,
        description: submissions.description,
        websiteUrl: submissions.websiteUrl,
        repositoryUrl: submissions.repositoryUrl,
        status: submissions.status,
        adminNote: submissions.adminNote,
        createdAt: submissions.createdAt,
        categoryName: categories.name,
      })
      .from(submissions)
      .leftJoin(categories, eq(submissions.suggestedCategoryId, categories.id))
      .orderBy(desc(submissions.createdAt));

    return res.status(200).json({ data: rows, meta: { total: rows.length } });
  } catch (err) {
    console.error('[api/admin/submissions]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to load submissions' } });
  }
}
