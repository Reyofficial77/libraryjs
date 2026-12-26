---
title: "LibraryJS — Technical Specification"
description: "Application architecture, technology stack, project structure, integrations, and technical decisions for LibraryJS."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "technical"
slug: "technical-specification"
language: "en"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "technical"
---

# LibraryJS — Technical Specification

**Version:** 1.0.0
**Status:** MVP Technical Baseline

## 1. Architecture Overview

LibraryJS uses a single repository with a React + Vite frontend and backend APIs via Vercel Functions.

The browser must never connect directly to Neon. All database operations happen from server-side functions.

```text
Browser
  |
  | HTTPS
  v
Vercel Hosting
  |-- React + Vite static assets
  |
  | /api/*
  v
Vercel Functions
  |-- Authentication & authorization
  |-- Request validation (Zod)
  |-- Application services
  |-- Drizzle ORM
  v
Neon PostgreSQL
```

External integrations:
- npm Registry API for package metadata.
- GitHub API for repository metadata.
- Email provider for verification/reset where required.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Language | JavaScript ES modules |
| Styling | Tailwind CSS |
| UI primitives | Radix UI |
| Icons | Lucide |
| Routing | React Router |
| Backend | Vercel Functions |
| Database | Neon PostgreSQL |
| ORM | Drizzle ORM |
| Validation | Zod |
| Testing | Vitest, Testing Library, Playwright |
| Deployment | Vercel |

Use stable, mutually compatible package versions at bootstrap. Commit the lockfile.

## 3. Repository Structure

```text
libraryjs/
├── api/
│   ├── auth/
│   ├── libraries/
│   ├── categories/
│   ├── bookmarks/
│   ├── submissions/
│   ├── compare/
│   └── admin/
├── src/
│   ├── app/
│   ├── components/
│   │   ├── ui/
│   │   ├── navigation/
│   │   ├── library/
│   │   └── forms/
│   ├── features/
│   │   ├── auth/
│   │   ├── discovery/
│   │   ├── bookmarks/
│   │   ├── compare/
│   │   └── submissions/
│   ├── layouts/
│   ├── pages/
│   ├── services/
│   ├── hooks/
│   ├── lib/
│   └── styles/
├── server/
│   ├── auth/
│   ├── db/
│   │   ├── client.js
│   │   └── schema/
│   ├── middleware/
│   ├── services/
│   ├── integrations/
│   ├── validation/
│   └── utils/
├── drizzle/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── public/
├── docs/
├── drizzle.config.js
├── vercel.json
├── vite.config.js
├── package.json
└── .env.example
```

Vercel Functions must use the entrypoint format supported by Vercel. Do not assume the `api` folder automatically becomes a single Express server. Each route or handler follows the chosen Vercel runtime convention.

## 4. Frontend Responsibilities

The frontend is responsible for:
- Rendering pages and components.
- Public and admin routing.
- Theme preference.
- Form interaction.
- Client-side validation for UX.
- Calling APIs through a service layer.
- Displaying loading, empty, error, and partial-data states.

The frontend is not a security boundary. All important validation and authorization must be repeated on the server.

## 5. Backend Responsibilities

The backend is responsible for:
- Request validation.
- Authentication and sessions.
- Authorization and role checks.
- Business logic.
- Database transactions.
- npm/GitHub integrations.
- Rate limiting.
- Audit logging.
- Input sanitization and normalization.
- Error mapping without leaking internal details.

## 6. Database Connection

Use Neon PostgreSQL via a server-side connection string.

- Use a pooled connection string for serverless runtime where appropriate for the Neon configuration.
- Use a direct connection string for migration operations if required by tooling.
- Do not expose `DATABASE_URL` to the Vite client.
- Do not use the `VITE_` prefix for secrets.
- Initialize the client efficiently and avoid creating excessive new connections per request.

## 7. Drizzle ORM

- Schema is the source of table definitions.
- Migrations are created and stored in the repository.
- Schema changes go through migrations.
- Do not run destructive schema push on production.
- Use transactions for multi-table operations that must be atomic.
- Queries should select only the required columns, not always fetch all data.

## 8. API Design

- Prefix: `/api`.
- Format: JSON.
- Resource names are plural.
- HTTP methods follow semantics.
- Page/limit pagination for the MVP.
- Validate all query/body/path parameters.
- Consistent error responses; internal details only in server logs.

See `API_SPEC.md`.

## 9. Authentication & Authorization

MVP baseline:
- Email/password or passwordless must be chosen before auth implementation.
- If passwords are used, hash with a modern password hashing algorithm such as Argon2id or scrypt through a maintained library.
- Sessions stored securely; `HttpOnly`, `Secure` in production, and appropriate `SameSite` cookies.
- Rotate sessions after login and privilege changes.
- Logout invalidates the session.
- Brute force protection and rate limiting.
- Admin role is checked on every admin endpoint on the server.
- Admin role cannot be set from public registration input.

Do not build homegrown auth without a security review. Use a session/auth solution compatible with Vercel runtime and Neon after evaluating the dependency.

## 10. External Data Integrations

### npm
Use the npm Registry API for available package metadata. Do not assume every package has every field.

### GitHub
Use the GitHub API for repository metadata. Server-side token only if required. Apply rate limits and caching.

### Synchronization
- Sync runs via protected admin endpoints or scheduled jobs.
- Store `last_synced_at`, source, status, and error summaries.
- Use retry with exponential backoff for transient errors.
- Do not delete valid data when upstream fails.
- Keep curated data separate from external data.
- Avoid calling external APIs on every page view.

## 11. Search & Pagination

The MVP can use PostgreSQL `ILIKE`, full-text search, or trigram indexes as needed.

- Normalize package names and slugs.
- Bound page sizes.
- Add deterministic ordering.
- Validate filters and sort keys from an allowlist.
- Avoid putting raw SQL from user input.
- Consider an external search index only if scale requires it.

## 12. Security Requirements

- HTTPS.
- Server-only secrets.
- Input validation with Zod.
- Output encoding and sanitization for user content.
- SQL injection prevention via parameterized ORM queries.
- CSRF mitigation for cookie-based mutations.
- Rate limiting for login, submission, and sensitive endpoints.
- Strict CORS; same-origin by default.
- Security headers.
- Authorization on every private resource.
- Audit log for admin mutations.
- Do not log passwords, tokens, session cookies, or connection strings.
- Limit request size and content types.
- Validate URLs and prevent server-side request forgery if the server fetches user-supplied URLs.

## 13. Observability

Structured logs:
- Request ID.
- Route.
- Status code.
- Duration.
- Error code.
- Operation category.

Do not include secrets or sensitive content in logs.

Monitor:
- API error rate.
- Function duration.
- Database errors.
- External provider rate limits.
- Sync status.

## 14. SEO

- Unique title and meta description on public pages.
- Canonical URL.
- Open Graph metadata.
- Sitemap for public libraries/categories.
- Robots policy for admin and account pages.
- Stable slugs.
- Avoid indexing search/filter combination pages that have no value.

Because React + Vite is client-rendered by default, evaluate prerender/SSR needs for SEO. Do not assume client-side metadata alone is sufficient for all crawlers.

## 15. Performance

- Paginate the catalog.
- Index search/filter columns.
- Cache external metadata.
- Lazy-load non-critical logos.
- Avoid N+1 queries.
- Bound payloads.
- Use loading skeletons.
- Avoid duplicate requests.
- Review bundle size.

## 16. Environment Variables

Example variable names:
- `DATABASE_URL`
- `DATABASE_URL_UNPOOLED`
- `AUTH_SECRET`
- `APP_URL`
- `GITHUB_TOKEN` (optional)
- `EMAIL_PROVIDER_API_KEY` (optional)
- `CRON_SECRET` (if scheduled endpoints are used)

Final names and requirements are adjusted to the auth implementation and provider. `.env.example` contains placeholders only, never secret values.

Vite only exposes variables prefixed with `VITE_`; do not put secrets there.

## 17. Coding Standards

- JavaScript ES modules.
- Avoid unvalidated dynamic "any"-style behavior.
- Use JSDoc for important function contracts when helpful.
- Separate route handlers, services, repositories, and schema validation.
- Avoid business logic in React components.
- Use centralized error handling.
- Avoid duplicate utilities/components.
- Use consistent naming.
- Add tests for business logic and authorization.

## 18. Architecture Decision Records

### ADR-001: React + Vite
Chosen as a simple frontend SPA that fits an interactive catalog.

### ADR-002: Vercel Functions
Backend lives in the same repository and runs as serverless functions. No separate Node.js server needs to be managed.

### ADR-003: Neon PostgreSQL
Neon is the primary relational database.

### ADR-004: Drizzle ORM
Used for schema, queries, and migrations with clear SQL control.

### ADR-005: Hybrid data curation
External metadata helps fill in data, but publication and catalog quality remain controlled by admins.

## 19. Open Technical Decisions

Before production:
- Pick an auth provider/library and login model.
- Pick an email provider.
- Set a sync schedule.
- Set rate limits.
- Set the production domain.
- Decide the prerender/SEO strategy.
- Verify Vercel runtime and the database/auth packages used.
