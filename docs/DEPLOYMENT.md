---
title: "LibraryJS — Deployment & Environment Guide"
description: "Panduan konfigurasi environment, deployment Vercel, dan integrasi Neon PostgreSQL untuk LibraryJS."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "operations"
slug: "deployment-guide"
language: "id"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "operations"
---

# LibraryJS — Deployment & Environment Guide

**Platform:** Vercel  
**Database:** Neon PostgreSQL

## 1. Environments

Maintain separate environments:
- Local development.
- Preview/staging.
- Production.

Use separate Neon databases or branches for preview and production. Do not point preview deployments at production data unless explicitly intended and access is tightly controlled.

## 2. Neon Setup

1. Create a Neon project.
2. Select a region appropriate for the application and users.
3. Create development and production database branches as appropriate.
4. Copy the pooled connection string for runtime usage.
5. Keep an unpooled/direct connection string for migration tooling if needed.
6. Store connection strings only in server-side environment variables.

Never put database credentials in frontend code or variables prefixed with `VITE_`.

## 3. Vercel Setup

1. Import the repository into Vercel.
2. Configure the correct project root.
3. Set build command according to `package.json`.
4. Set output directory to `dist` for the Vite frontend.
5. Configure API Functions using Vercel's supported conventions.
6. Configure SPA fallback rewrites without intercepting `/api/*`.
7. Add environment variables per environment.
8. Deploy preview.
9. Run migrations against the intended database.
10. Promote/deploy production after verification.

The exact Vercel function runtime and routing configuration must match the selected Vercel Functions format. Do not use a catch-all SPA rewrite that turns API requests into `index.html`.

## 4. Environment Variables

Example `.env.example`:

```dotenv
APP_URL=http://localhost:5173
DATABASE_URL=
DATABASE_URL_UNPOOLED=
AUTH_SECRET=
GITHUB_TOKEN=
EMAIL_PROVIDER_API_KEY=
CRON_SECRET=
```

Only configure variables required by the chosen implementation.

- `DATABASE_URL`: pooled runtime connection.
- `DATABASE_URL_UNPOOLED`: direct migration connection, if used.
- `AUTH_SECRET`: strong random secret.
- `APP_URL`: canonical application URL.
- `GITHUB_TOKEN`: optional server-side GitHub API token.
- `EMAIL_PROVIDER_API_KEY`: optional email provider key.
- `CRON_SECRET`: optional scheduled job secret.

Do not commit real values. Vite-exposed variables must never contain secrets.

## 5. Database Migrations

- Generate migration files locally.
- Review SQL.
- Apply to development first.
- Apply to staging and verify.
- Apply to production using a controlled release step.
- Back up before destructive changes.
- Do not use automatic schema push as a production migration strategy.

## 6. Build & Deploy

Typical project scripts should include:
- `dev`
- `build`
- `preview`
- `lint`
- `test`
- `test:e2e`
- `db:generate`
- `db:migrate`
- `db:seed`

Exact commands depend on package scripts.

## 7. Scheduled Synchronization

If Vercel Cron is used:
- Configure schedule in Vercel.
- Protect the endpoint with the supported cron secret verification.
- Make sync idempotent.
- Process records in bounded batches.
- Handle timeout and retry.
- Persist sync run status.
- Prevent concurrent duplicate jobs.

If job volume exceeds function limits, move processing to a suitable queue/background job architecture rather than increasing request duration without bounds.

## 8. Domain & HTTPS

- Attach the production domain in Vercel.
- Configure DNS as instructed by Vercel.
- Verify HTTPS.
- Set `APP_URL` to canonical production URL.
- Configure canonical metadata and redirects consistently.

## 9. Post-Deployment Smoke Tests

- Homepage loads.
- Explore API returns data.
- Library detail loads.
- Search and filters work.
- Login/logout works.
- Bookmark authorization works.
- Submission works.
- Admin endpoint denies non-admin.
- Admin CRUD works.
- Database connection healthy.
- Sync status accessible to admin.
- No secret appears in client bundle or browser network responses.

## 10. Rollback

- Keep previous successful deployment available.
- Roll back application deployment for code regressions.
- Database migrations should be backward-compatible when possible.
- Do not blindly reverse destructive migrations.
- Restore data from backup only under an explicit recovery procedure.

## 11. Operational Checklist

- [ ] Production and preview DB separated.
- [ ] Secrets configured in Vercel.
- [ ] No secrets committed.
- [ ] Migration applied.
- [ ] Build successful.
- [ ] Domain and HTTPS verified.
- [ ] Cron/sync protected.
- [ ] Smoke tests passed.
- [ ] Error monitoring configured.
- [ ] Backup/recovery process documented.
