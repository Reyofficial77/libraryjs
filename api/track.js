import { z } from 'zod';
import { db } from '../server/db/client.js';
import { pageViews } from '../server/db/schema.js';

const trackSchema = z.object({
  path: z.string().max(500).startsWith('/'),
  referrer: z.string().max(500).optional(),
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }

  // Tracking must never break the visitor experience; invalid payloads get a silent 204.
  const parsed = trackSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(204).end();
  }

  try {
    await db.insert(pageViews).values({ path: parsed.data.path, referrer: parsed.data.referrer || null });
    return res.status(204).end();
  } catch (err) {
    console.error('[api/track]', err);
    return res.status(204).end();
  }
}
