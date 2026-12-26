import { sql } from 'drizzle-orm';
import { db } from '../../server/db/client.js';
import { libraries, categories, submissions, users, pageViews } from '../../server/db/schema.js';
import { requireAdmin } from '../../server/services/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const [{ libCount }] = await db.select({ libCount: sql`count(*)`.mapWith(Number) }).from(libraries);
    const [{ catCount }] = await db.select({ catCount: sql`count(*)`.mapWith(Number) }).from(categories);
    const [{ subCount }] = await db.select({ subCount: sql`count(*)`.mapWith(Number) }).from(submissions).where(sql`status = 'pending'`);
    const [{ viewCount }] = await db.select({ viewCount: sql`count(*)`.mapWith(Number) }).from(pageViews);
    const [{ userCount }] = await db.select({ userCount: sql`count(*)`.mapWith(Number) }).from(users);

    const recentViews = await db
      .select({ path: pageViews.path, count: sql`count(*)`.mapWith(Number) })
      .from(pageViews)
      .groupBy(pageViews.path)
      .orderBy(sql`count(*) desc`)
      .limit(10);

    return res.status(200).json({
      data: {
        libraries: libCount,
        categories: catCount,
        pendingSubmissions: subCount,
        totalPageViews: viewCount,
        totalUsers: userCount,
        topPaths: recentViews,
      },
    });
  } catch (err) {
    console.error('[api/admin/stats]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to load stats' } });
  }
}
