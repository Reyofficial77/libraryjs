import { eq, and, or, ilike, sql, desc, asc, inArray } from 'drizzle-orm';
import { db } from '../../server/db/client.js';
import {
  libraries,
  categories,
  libraryCategories,
  tags,
  libraryTags,
  libraryExternalMetadata,
} from '../../server/db/schema.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }

  try {
    const q = (req.query.q || '').toString().trim();
    const cat = req.query.category || undefined;
    const tag = req.query.tag || undefined;
    const license = req.query.license || undefined;
    const sort = (req.query.sort || 'recently_added').toString();
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const offset = (page - 1) * limit;

    let catCondition = null;
    if (cat) {
      const catRows = await db
        .select({ id: libraryCategories.libraryId })
        .from(libraryCategories)
        .innerJoin(categories, eq(libraryCategories.categoryId, categories.id))
        .where(eq(categories.slug, cat));
      const ids = catRows.map((r) => r.id);
      if (ids.length === 0) {
        return res.status(200).json({ data: [], meta: { total: 0, page, limit, totalPages: 0 } });
      }
      catCondition = inArray(libraries.id, ids);
    }

    let tagCondition = null;
    if (tag) {
      const tagRows = await db
        .select({ id: libraryTags.libraryId })
        .from(libraryTags)
        .innerJoin(tags, eq(libraryTags.tagId, tags.id))
        .where(eq(tags.slug, tag));
      const ids = tagRows.map((r) => r.id);
      if (ids.length === 0) {
        return res.status(200).json({ data: [], meta: { total: 0, page, limit, totalPages: 0 } });
      }
      tagCondition = inArray(libraries.id, ids);
    }

    const conditions = [eq(libraries.status, 'published')];
    if (q) {
      const pattern = `%${q}%`;
      conditions.push(
        or(
          ilike(libraries.name, pattern),
          ilike(libraries.shortDescription, pattern),
          ilike(libraries.description, pattern)
        )
      );
    }
    if (catCondition) conditions.push(catCondition);
    if (tagCondition) conditions.push(tagCondition);
    if (license) conditions.push(eq(libraries.license, license));

    const whereExpr = and(...conditions);

    const [{ total }] = await db
      .select({ total: sql`count(*)`.mapWith(Number) })
      .from(libraries)
      .where(whereExpr);

    const sortMap = {
      name: asc(libraries.name),
      recently_added: desc(libraries.createdAt),
      recently_updated: desc(libraries.updatedAt),
      github_stars: desc(libraryExternalMetadata.githubStars),
      npm_downloads: desc(libraryExternalMetadata.npmDownloads),
      relevance: desc(libraries.createdAt),
    };
    const orderExpr = sortMap[sort] || sortMap.recently_added;

    const rows = await db
      .select({
        id: libraries.id,
        name: libraries.name,
        slug: libraries.slug,
        shortDescription: libraries.shortDescription,
        npmPackageName: libraries.npmPackageName,
        logoUrl: libraries.logoUrl,
        latestVersion: libraries.latestVersion,
        license: libraries.license,
        repositoryUrl: libraries.repositoryUrl,
        websiteUrl: libraries.websiteUrl,
        githubStars: libraryExternalMetadata.githubStars,
        npmDownloads: libraryExternalMetadata.npmDownloads,
        syncedAt: libraryExternalMetadata.syncedAt,
      })
      .from(libraries)
      .leftJoin(libraryExternalMetadata, eq(libraryExternalMetadata.libraryId, libraries.id))
      .where(whereExpr)
      .orderBy(orderExpr)
      .limit(limit)
      .offset(offset);

    return res.status(200).json({
      data: rows,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[api/libraries]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to load libraries' } });
  }
}
