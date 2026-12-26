import { pgTable, uuid, varchar, text, timestamp, boolean, bigint, integer, jsonb, primaryKey } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 320 }).notNull().unique(),
  displayName: varchar('display_name', { length: 100 }),
  passwordHash: text('password_hash'),
  role: varchar('role', { length: 20 }).default('user').notNull(),
  emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  description: varchar('description', { length: 500 }),
  icon: varchar('icon', { length: 80 }),
  sortOrder: integer('sort_order').default(0).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const libraries = pgTable('libraries', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 160 }).notNull(),
  slug: varchar('slug', { length: 180 }).notNull().unique(),
  shortDescription: varchar('short_description', { length: 500 }).notNull(),
  description: text('description'),
  npmPackageName: varchar('npm_package_name', { length: 214 }).unique(),
  websiteUrl: text('website_url'),
  repositoryUrl: text('repository_url'),
  documentationUrl: text('documentation_url'),
  logoUrl: text('logo_url'),
  license: varchar('license', { length: 100 }),
  latestVersion: varchar('latest_version', { length: 100 }),
  status: varchar('status', { length: 20 }).default('draft').notNull(),
  isFeatured: boolean('is_featured').default(false).notNull(),
  curatedBy: uuid('curated_by').references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
});

export const libraryCategories = pgTable('library_categories', {
  libraryId: uuid('library_id').notNull().references(() => libraries.id, { onDelete: 'cascade' }),
  categoryId: uuid('category_id').notNull().references(() => categories.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  pk: primaryKey({ columns: [t.libraryId, t.categoryId] }),
}));

export const tags = pgTable('tags', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 80 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
});

export const libraryTags = pgTable('library_tags', {
  libraryId: uuid('library_id').notNull().references(() => libraries.id, { onDelete: 'cascade' }),
  tagId: uuid('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
}, (t) => ({
  pk: primaryKey({ columns: [t.libraryId, t.tagId] }),
}));

export const libraryExternalMetadata = pgTable('library_external_metadata', {
  id: uuid('id').primaryKey().defaultRandom(),
  libraryId: uuid('library_id').notNull().references(() => libraries.id, { onDelete: 'cascade' }).unique(),
  npmDownloadsPeriod: varchar('npm_downloads_period', { length: 30 }),
  npmDownloads: bigint('npm_downloads', { mode: 'number' }),
  githubStars: integer('github_stars'),
  githubForks: integer('github_forks'),
  githubOpenIssues: integer('github_open_issues'),
  githubDefaultBranch: varchar('github_default_branch', { length: 255 }),
  sourceNpmUrl: text('source_npm_url'),
  sourceGithubUrl: text('source_github_url'),
  syncedAt: timestamp('synced_at', { withTimezone: true }),
  syncStatus: varchar('sync_status', { length: 20 }),
  syncErrorCode: varchar('sync_error_code', { length: 80 }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const submissions = pgTable('submissions', {
  id: uuid('id').primaryKey().defaultRandom(),
  submittedBy: uuid('submitted_by').references(() => users.id),
  libraryName: varchar('library_name', { length: 160 }).notNull(),
  npmPackageName: varchar('npm_package_name', { length: 214 }),
  description: varchar('description', { length: 1000 }).notNull(),
  websiteUrl: text('website_url'),
  repositoryUrl: text('repository_url'),
  documentationUrl: text('documentation_url'),
  suggestedCategoryId: uuid('suggested_category_id').references(() => categories.id),
  status: varchar('status', { length: 20 }).default('pending').notNull(),
  adminNote: text('admin_note'),
  reviewedBy: uuid('reviewed_by').references(() => users.id),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const pageViews = pgTable('page_views', {
  id: uuid('id').primaryKey().defaultRandom(),
  path: varchar('path', { length: 500 }).notNull(),
  referrer: text('referrer'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
