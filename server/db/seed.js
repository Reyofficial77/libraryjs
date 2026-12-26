import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq, sql } from 'drizzle-orm';
import { categories, libraries, libraryCategories, tags, libraryTags, libraryExternalMetadata } from './schema.js';

const sql = neon(process.env.DATABASE_URL);
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}
const db = drizzle(sql);

const seedCategories = [
  { name: 'Frameworks & Meta-Frameworks', slug: 'frameworks', sortOrder: 1 },
  { name: 'State Management', slug: 'state-management', sortOrder: 2 },
  { name: 'Styling & UI', slug: 'styling', sortOrder: 3 },
  { name: 'Utilities & Helpers', slug: 'utilities', sortOrder: 4 },
  { name: 'Testing', slug: 'testing', sortOrder: 5 },
  { name: 'Database & ORM', slug: 'database', sortOrder: 6 },
];

const seedLibraries = [
  {
    name: 'React', slug: 'react', npmPackageName: 'react', latestVersion: '19.0.0', license: 'MIT',
    shortDescription: 'A JavaScript library for building user interfaces with components.',
    websiteUrl: 'https://react.dev', repositoryUrl: 'https://github.com/facebook/react',
    categories: ['frameworks'], tags: ['ui', 'components', 'frontend'],
    metadata: { githubStars: 228000, githubForks: 46600, npmDownloads: 25000000, npmDownloadsPeriod: 'last-week' },
  },
  {
    name: 'Vite', slug: 'vite', npmPackageName: 'vite', latestVersion: '6.0.3', license: 'MIT',
    shortDescription: 'Next generation frontend tooling. Fast and lean development experience.',
    websiteUrl: 'https://vite.dev', repositoryUrl: 'https://github.com/vitejs/vite',
    categories: ['utilities'], tags: ['build-tool', 'bundler', 'dev-server'],
    metadata: { githubStars: 69000, githubForks: 6100, npmDownloads: 15000000, npmDownloadsPeriod: 'last-week' },
  },
  {
    name: 'Tailwind CSS', slug: 'tailwindcss', npmPackageName: 'tailwindcss', latestVersion: '3.4.17', license: 'MIT',
    shortDescription: 'A utility-first CSS framework for rapid UI development.',
    websiteUrl: 'https://tailwindcss.com', repositoryUrl: 'https://github.com/tailwindlabs/tailwindcss',
    categories: ['styling'], tags: ['css', 'styling', 'utility-first'],
    metadata: { githubStars: 80000, githubForks: 4100, npmDownloads: 18000000, npmDownloadsPeriod: 'last-week' },
  },
  {
    name: 'Zod', slug: 'zod', npmPackageName: 'zod', latestVersion: '3.24.1', license: 'MIT',
    shortDescription: 'TypeScript-first schema validation with static type inference.',
    websiteUrl: 'https://zod.dev', repositoryUrl: 'https://github.com/colinhacks/zod',
    categories: ['utilities'], tags: ['validation', 'typescript', 'schema'],
    metadata: { githubStars: 32000, githubForks: 1100, npmDownloads: 30000000, npmDownloadsPeriod: 'last-week' },
  },
  {
    name: 'Drizzle ORM', slug: 'drizzle-orm', npmPackageName: 'drizzle-orm', latestVersion: '0.38.0', license: 'Apache-2.0',
    shortDescription: 'Headless TypeScript ORM with SQL-like query builder.',
    websiteUrl: 'https://orm.drizzle.team', repositoryUrl: 'https://github.com/drizzle-team/drizzle-orm',
    categories: ['database'], tags: ['database', 'orm', 'sql', 'typescript'],
    metadata: { githubStars: 24000, githubForks: 1000, npmDownloads: 2500000, npmDownloadsPeriod: 'last-week' },
  },
  {
    name: 'Zustand', slug: 'zustand', npmPackageName: 'zustand', latestVersion: '5.0.2', license: 'MIT',
    shortDescription: 'A small, fast and scalable state-management solution using simplified flux principles.',
    websiteUrl: 'https://zustand-demo.pmnd.rs', repositoryUrl: 'https://github.com/pmndrs/zustand',
    categories: ['state-management'], tags: ['state', 'flux', 'react'],
    metadata: { githubStars: 45000, githubForks: 1500, npmDownloads: 10000000, npmDownloadsPeriod: 'last-week' },
  },
];

async function main() {
  console.log('Seeding categories...');
  for (const c of seedCategories) {
    await db.insert(categories).values(c).onConflictDoNothing();
  }
  const allCats = await db.select().from(categories);
  const catBySlug = Object.fromEntries(allCats.map((c) => [c.slug, c.id]));

  console.log('Seeding libraries...');
  for (const lib of seedLibraries) {
    const { categories: catSlugs, tags: tagNames, metadata, ...libData } = lib;
    const [inserted] = await db.insert(libraries).values({ ...libData, status: 'published', publishedAt: new Date() }).onConflictDoNothing().returning();
    let libId = inserted?.id;
    if (!libId) {
      const existing = await db.select({ id: libraries.id }).from(libraries).where(sql`slug = ${lib.slug}`);
      libId = existing[0]?.id;
    }
    if (!libId) continue;

    for (const cs of catSlugs) {
      if (catBySlug[cs]) {
        await db.insert(libraryCategories).values({ libraryId: libId, categoryId: catBySlug[cs] }).onConflictDoNothing();
      }
    }
    for (const tagName of tagNames) {
      const tagSlug = tagName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await db.insert(tags).values({ name: tagName, slug: tagSlug }).onConflictDoNothing();
      const [t] = await db.select({ id: tags.id }).from(tags).where(sql`slug = ${tagSlug}`);
      if (t) await db.insert(libraryTags).values({ libraryId: libId, tagId: t.id }).onConflictDoNothing();
    }
    if (metadata) {
      await db.insert(libraryExternalMetadata).values({ libraryId: libId, ...metadata, syncedAt: new Date() }).onConflictDoNothing();
    }
  }
  console.log('Seed complete.');
}

main().catch((e) => { console.error(e); process.exit(1); });
