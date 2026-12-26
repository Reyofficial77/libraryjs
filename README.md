---
title: "LibraryJS — Project Documentation"
description: "Main index and navigation guide for all LibraryJS project documentation."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "documentation"
slug: "project-documentation-index"
language: "en"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "documentation"
---

# LibraryJS — Project Documentation

Final documentation for planning, design, implementation, testing, and deployment of LibraryJS.

## Document list

| Document | Contents |
|---|---|
| `PRD.md` | Product vision, users, features, scope, and acceptance criteria |
| `DESIGN.md` | Design system, UX, page layouts, components, and accessibility |
| `TECHNICAL_SPEC.md` | Application architecture, stack, project structure, security, and technical standards |
| `DATABASE_SCHEMA.md` | PostgreSQL data model, relations, indexes, and integrity rules |
| `API_SPEC.md` | API endpoint contracts, request/response, authentication, and errors |
| `IMPLEMENTATION_PLAN.md` | Implementation stages and definition of done |
| `TESTING_STRATEGY.md` | QA strategy, test cases, security, and acceptance testing |
| `DEPLOYMENT.md` | Neon, Vercel configuration, environment variables, migrations, and release |
| `CONTENT_AND_DATA_POLICY.md` | Data sources, metadata synchronization, moderation, and content policy |

## Core project decisions

- Frontend: React + Vite.
- Application language: JavaScript (ES modules).
- Styling: Tailwind CSS.
- UI primitives: Radix UI.
- Icons: Lucide.
- Routing: React Router.
- Backend: Vercel Functions.
- Database: Neon PostgreSQL.
- ORM: Drizzle ORM.
- Validation: Zod.
- Deployment: Vercel.
- Monorepo: one repository for frontend and API.

## Product assumptions used

Some product choices have not been explicitly confirmed. So the documents can serve as an implementation baseline, this specification uses the following initial decisions:

1. Catalog scope: the entire JavaScript ecosystem for frontend, backend, full-stack, tooling, testing, data, graphics, and related categories.
2. Data sources: hybrid. Public metadata can be synchronized from the npm registry and GitHub API; admins still curate, verify, and control publication.
3. Access: the catalog can be read without logging in. Optional accounts are used for bookmarks and submissions.
4. Community submissions do not appear immediately; they require admin moderation.
5. No payments, ads, or complex social features in the MVP.
6. Popularity data must have a source and update time. Unavailable values must not be fabricated.

These assumptions form a baseline that can be changed before development starts.

## How to use the documents

1. Read `PRD.md` to understand the product and MVP boundaries.
2. Use `DESIGN.md` as the UI/UX source of truth.
3. Use `TECHNICAL_SPEC.md`, `DATABASE_SCHEMA.md`, and `API_SPEC.md` for implementation.
4. Follow `IMPLEMENTATION_PLAN.md` step by step.
5. Validate each milestone using `TESTING_STRATEGY.md`.
6. Follow `DEPLOYMENT.md` for environments and releases.
7. Follow `CONTENT_AND_DATA_POLICY.md` for catalog data.

This document does not contain credentials. All secrets must be stored in Vercel environment variables and must never be committed to the repository.
