import { eq, or, and, sql, desc, asc, inArray, ilike } from 'drizzle-orm';
import { db } from '../server/db/client.js';
import { users, sessions, categories, libraries, libraryCategories, tags, libraryTags, libraryExternalMetadata, submissions, pageViews } from '../server/db/schema.js';
import { hashPassword, verifyPassword, createSession, setSessionCookie, clearSessionCookie, destroySession, getAdminUser, requireAdmin, isRateLimited, SESSION_COOKIE, parseCookies } from '../server/services/auth.js';

export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname.replace(/^\/api/, '');
  const method = req.method;

  // Helper for JSON response
  const json = (data, status = 200) => res.status(status).json({ data });
  const error = (code, message, status = 400) => res.status(status).json({ error: { code, message } });

  try {
    // 1. Auth routes
    if (pathname === '/auth/login' && method === 'POST') {
      const { identifier, password } = req.body || {};
      if (!identifier || !password) return error('VALIDATION_ERROR', 'Identifier and password required', 422);
      
      const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
      if (isRateLimited(`${ip}:${identifier.toLowerCase()}`)) {
        return error('RATE_LIMITED', 'Too many attempts. Try again later.', 429);
      }

      const [user] = await db
        .select()
        .from(users)
        .where(or(eq(users.email, identifier.toLowerCase()), eq(users.displayName, identifier)))
        .limit(1);

      if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash) || user.role !== 'admin') {
        return error('UNAUTHORIZED', 'Invalid credentials', 401);
      }

      const { token, expiresAt } = await createSession(user.id);
      setSessionCookie(res, token, expiresAt);
      return json({ id: user.id, email: user.email, displayName: user.displayName, role: user.role });
    }

    if (pathname === '/auth/logout' && method === 'POST') {
      const token = parseCookies(req.headers?.cookie || '')[SESSION_COOKIE];
      await destroySession(token);
      clearSessionCookie(res);
      return json({ loggedOut: true });
    }

    if (pathname === '/auth/me' && method === 'GET') {
      const user = await getAdminUser(req);
      if (!user) return error('UNAUTHORIZED', 'Admin session required', 401);
      return json(user);
    }

    // 2. Track route
    if (pathname === '/track' && method === 'POST') {
      const { path, referrer } = req.body || {};
      if (path && typeof path === 'string' && path.startsWith('/')) {
        await db.insert(pageViews).values({ path, referrer: referrer || null }).catch(() => {});
      }
      return res.status(204).end();
    }

    // 3. Categories public
    if (pathname === '/categories' && method === 'GET') {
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
        .leftJoin(libraries, and(eq(libraries.id, libraryCategories.libraryId), eq(libraries.status, 'published')))
        .where(eq(categories.isActive, true))
        .groupBy(categories.id)
        .orderBy(categories.sortOrder, categories.name);
      return json(rows);
    }

    // 4. Libraries public (list and detail)
    if (pathname === '/libraries' && method === 'GET') {
      const q = (url.searchParams.get('q') || '').trim();
      const cat = url.searchParams.get('category');
      const tag = url.searchParams.get('tag');
      const license = url.searchParams.get('license');
      const sort = url.searchParams.get('sort') || 'recently_added';
      const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
      const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '20', 10)));
      const offset = (page - 1) * limit;

      const conditions = [eq(libraries.status, 'published')];
      if (q) {
        const pattern = `%${q}%`;
        conditions.push(or(ilike(libraries.name, pattern), ilike(libraries.shortDescription, pattern), ilike(libraries.description, pattern)));
      }
      if (cat) {
        const catRows = await db.select({ id: libraryCategories.libraryId }).from(libraryCategories).innerJoin(categories, eq(libraryCategories.categoryId, categories.id)).where(eq(categories.slug, cat));
        const ids = catRows.map(r => r.id);
        if (ids.length === 0) return res.status(200).json({ data: [], meta: { total: 0, page, limit, totalPages: 0 } });
        conditions.push(inArray(libraries.id, ids));
      }
      if (tag) {
        const tagRows = await db.select({ id: libraryTags.libraryId }).from(libraryTags).innerJoin(tags, eq(libraryTags.tagId, tags.id)).where(eq(tags.slug, tag));
        const ids = tagRows.map(r => r.id);
        if (ids.length === 0) return res.status(200).json({ data: [], meta: { total: 0, page, limit, totalPages: 0 } });
        conditions.push(inArray(libraries.id, ids));
      }
      if (license) conditions.push(eq(libraries.license, license));

      const whereExpr = and(...conditions);
      const [{ total }] = await db.select({ total: sql`count(*)`.mapWith(Number) }).from(libraries).where(whereExpr);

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

      return res.status(200).json({ data: rows, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } });
    }

    if (pathname.startsWith('/libraries/') && method === 'GET') {
      const slug = pathname.replace('/libraries/', '').trim();
      if (!slug) return error('VALIDATION_ERROR', 'Slug required', 400);

      const [lib] = await db.select().from(libraries).where(eq(libraries.slug, slug)).limit(1);
      if (!lib) return error('NOT_FOUND', 'Library not found', 404);

      const [metadata] = await db.select().from(libraryExternalMetadata).where(eq(libraryExternalMetadata.libraryId, lib.id)).limit(1);
      const catRows = await db.select({ id: categories.id, name: categories.name, slug: categories.slug }).from(categories).innerJoin(libraryCategories, eq(categories.id, libraryCategories.categoryId)).where(eq(libraryCategories.libraryId, lib.id));
      const tagRows = await db.select({ id: tags.id, name: tags.name, slug: tags.slug }).from(tags).innerJoin(libraryTags, eq(tags.id, libraryTags.tagId)).where(eq(libraryTags.libraryId, lib.id));

      return json({ ...lib, categories: catRows, tags: tagRows, externalMetadata: metadata || null });
    }

    // 5. Submissions public
    if (pathname === '/submissions' && method === 'POST') {
      const { libraryName, npmPackageName, description, websiteUrl, repositoryUrl, documentationUrl, suggestedCategoryId } = req.body || {};
      if (!libraryName || !description) return error('VALIDATION_ERROR', 'Library name and description are required', 422);

      const [created] = await db.insert(submissions).values({
        libraryName,
        npmPackageName: npmPackageName || null,
        description,
        websiteUrl: websiteUrl || null,
        repositoryUrl: repositoryUrl || null,
        documentationUrl: documentationUrl || null,
        suggestedCategoryId: suggestedCategoryId || null,
        status: 'pending',
      }).returning();

      return res.status(201).json({ data: created });
    }

    // 6. Admin API endpoints (require admin session)
    if (pathname.startsWith('/admin/')) {
      const admin = await getAdminUser(req);
      if (!admin) return error('UNAUTHORIZED', 'Admin session required', 401);

      if (pathname === '/admin/stats' && method === 'GET') {
        const [{ libCount }] = await db.select({ libCount: sql`count(*)`.mapWith(Number) }).from(libraries);
        const [{ catCount }] = await db.select({ catCount: sql`count(*)`.mapWith(Number) }).from(categories);
        const [{ subCount }] = await db.select({ subCount: sql`count(*)`.mapWith(Number) }).from(submissions).where(sql`status = 'pending'`);
        const [{ viewCount }] = await db.select({ viewCount: sql`count(*)`.mapWith(Number) }).from(pageViews);
        const [{ userCount }] = await db.select({ userCount: sql`count(*)`.mapWith(Number) }).from(users);
        const recentViews = await db.select({ path: pageViews.path, count: sql`count(*)`.mapWith(Number) }).from(pageViews).groupBy(pageViews.path).orderBy(sql`count(*) desc`).limit(10);

        return json({ libraries: libCount, categories: catCount, pendingSubmissions: subCount, totalPageViews: viewCount, totalUsers: userCount, topPaths: recentViews });
      }

      if (pathname === '/admin/submissions' && method === 'GET') {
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
      }

      if (pathname.startsWith('/admin/submissions/') && method === 'PATCH') {
        const id = pathname.replace('/admin/submissions/', '').trim();
        const { status } = req.body || {};
        if (!['pending', 'approved', 'rejected'].includes(status)) return error('VALIDATION_ERROR', 'Invalid status', 422);

        const [updated] = await db.update(submissions).set({ status, reviewedBy: admin.id, reviewedAt: new Date(), updatedAt: new Date() }).where(eq(submissions.id, id)).returning();
        if (!updated) return error('NOT_FOUND', 'Submission not found', 404);
        return json(updated);
      }

      if (pathname === '/admin/libraries' && method === 'GET') {
        const rows = await db.select({ id: libraries.id, name: libraries.name, slug: libraries.slug, npmPackageName: libraries.npmPackageName, latestVersion: libraries.latestVersion, status: libraries.status, isFeatured: libraries.isFeatured, updatedAt: libraries.updatedAt }).from(libraries).orderBy(desc(libraries.updatedAt));
        return res.status(200).json({ data: rows, meta: { total: rows.length } });
      }

      if (pathname === '/admin/categories' && method === 'GET') {
        const rows = await db.select({ id: categories.id, name: categories.name, slug: categories.slug, sortOrder: categories.sortOrder, isActive: categories.isActive }).from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));
        return res.status(200).json({ data: rows, meta: { total: rows.length } });
      }

      if (pathname === '/admin/users' && method === 'GET') {
        const rows = await db.select({ id: users.id, email: users.email, displayName: users.displayName, role: users.role, createdAt: users.createdAt }).from(users).orderBy(desc(users.createdAt));
        return res.status(200).json({ data: rows, meta: { total: rows.length } });
      }
    }

    return error('NOT_FOUND', 'Endpoint not found', 404);
  } catch (err) {
    console.error('[api handler]', err);
    return error('INTERNAL_ERROR', 'Internal server error', 500);
  }
}
