import { eq, sql, and } from 'drizzle-orm';
import { db } from '../server/db/client.js';
import { categories, libraries, libraryCategories } from '../server/db/schema.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }
  try {
    const rows = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        icon: categories.icon,
        sortOrder: categories.sortOrder,
        count: sql`count(${libraryCategories.libraryId})`.mapWith(Number),
      })
      .from(categories)
      .leftJoin(libraryCategories, eq(categories.id, libraryCategories.categoryId))
      .leftJoin(
        libraries,
        and(eq(libraries.id, libraryCategories.libraryId), eq(libraries.status, 'published'))
      )
      .where(eq(categories.isActive, true))
      .groupBy(categories.id)
      .orderBy(categories.sortOrder, categories.name);

    return res.status(200).json({ data: rows, meta: { total: rows.length } });
  } catch (err) {
    console.error('[api/categories]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to load categories' } });
  }
}
