import { eq, sql } from 'drizzle-orm';
import { db } from '../../server/db/client.js';
import { libraries, categories, libraryCategories, tags, libraryTags, libraryExternalMetadata } from '../../server/db/schema.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }

  const { slug } = req.query;

  if (!slug) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Slug required' } });
  }

  try {
    const [lib] = await db
      .select()
      .from(libraries)
      .where(eq(libraries.slug, slug))
      .limit(1);

    if (!lib) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Library not found' } });
    }

    // Fetch external metadata
    const [metadata] = await db
      .select()
      .from(libraryExternalMetadata)
      .where(eq(libraryExternalMetadata.libraryId, lib.id))
      .limit(1);

    // Fetch categories
    const catRows = await db
      .select({ id: categories.id, name: categories.name, slug: categories.slug })
      .from(categories)
      .innerJoin(libraryCategories, eq(categories.id, libraryCategories.categoryId))
      .where(eq(libraryCategories.libraryId, lib.id));

    // Fetch tags
    const tagRows = await db
      .select({ id: tags.id, name: tags.name, slug: tags.slug })
      .from(tags)
      .innerJoin(libraryTags, eq(tags.id, libraryTags.tagId))
      .where(eq(libraryTags.libraryId, lib.id));

    return res.status(200).json({
      data: {
        ...lib,
        categories: catRows,
        tags: tagRows,
        externalMetadata: metadata || null,
      },
    });
  } catch (err) {
    console.error('[api/libraries/[slug]]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to load library detail' } });
  }
}
