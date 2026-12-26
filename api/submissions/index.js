import { db } from '../../server/db/client.js';
import { submissions } from '../../server/db/schema.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }

  try {
    const { libraryName, npmPackageName, description, websiteUrl, repositoryUrl, documentationUrl, suggestedCategoryId } = req.body || {};

    if (!libraryName || !description) {
      return res.status(422).json({ error: { code: 'VALIDATION_ERROR', message: 'Library name and description are required' } });
    }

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
  } catch (err) {
    console.error('[api/submissions]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to submit library' } });
  }
}
