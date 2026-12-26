---
title: "LibraryJS — Database Schema Specification"
description: "Neon PostgreSQL schema, data relations, indexes, and database migration guidelines for LibraryJS using Drizzle ORM."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "technical"
slug: "database-schema"
language: "en"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "technical"
---

# LibraryJS — Database Schema Specification

**Database:** Neon PostgreSQL
**ORM:** Drizzle ORM
**Version:** 1.0.0

## 1. Design Principles

- Relational model.
- UUID primary keys for main entities.
- `timestamptz` for time.
- Foreign keys and constraints for integrity.
- Indexes on filter columns, lookups, and relations.
- Separate curated fields from external metadata when sources and lifecycles differ.
- Store synchronization timestamps.
- Do not store provider secrets in the database without need and special protection.

## 2. Tables

### 2.1 users

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| email | varchar(320) | unique, not null |
| display_name | varchar(100) | nullable |
| password_hash | text | nullable per auth method |
| role | varchar(20) | user/admin, default user |
| email_verified_at | timestamptz | nullable |
| created_at | timestamptz | not null |
| updated_at | timestamptz | not null |

Role must not be changeable by normal profile endpoints. Admin provisioning is done in a controlled manner.

### 2.2 sessions

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK users |
| token_hash | text | unique, not null |
| expires_at | timestamptz | not null |
| created_at | timestamptz | not null |
| last_seen_at | timestamptz | nullable |

Store session token hashes, not raw tokens, if a custom session model is chosen. Alternative: use session storage managed by an auth library.

### 2.3 categories

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| name | varchar(100) | not null |
| slug | varchar(120) | unique, not null |
| description | varchar(500) | nullable |
| icon | varchar(80) | nullable, allowlisted Lucide icon name |
| sort_order | integer | default 0 |
| is_active | boolean | default true |
| created_at | timestamptz | not null |
| updated_at | timestamptz | not null |

### 2.4 libraries

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| name | varchar(160) | not null |
| slug | varchar(180) | unique, not null |
| short_description | varchar(500) | not null |
| description | text | nullable |
| npm_package_name | varchar(214) | nullable, unique when present |
| website_url | text | nullable |
| repository_url | text | nullable |
| documentation_url | text | nullable |
| logo_url | text | nullable |
| license | varchar(100) | nullable |
| latest_version | varchar(100) | nullable |
| status | varchar(20) | draft/published/archived |
| is_featured | boolean | default false |
| curated_by | uuid | FK users, nullable |
| created_at | timestamptz | not null |
| updated_at | timestamptz | not null |
| published_at | timestamptz | nullable |

URL validation is done at the application layer. Status can only be published by admins.

### 2.5 library_categories

| Column | Type | Rules |
|---|---|---|
| library_id | uuid | FK libraries |
| category_id | uuid | FK categories |
| created_at | timestamptz | not null |

Composite primary key: `(library_id, category_id)`.

### 2.6 tags

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| name | varchar(80) | unique, not null |
| slug | varchar(100) | unique, not null |

### 2.7 library_tags

Composite primary key: `(library_id, tag_id)`.

Columns:
- `library_id` UUID FK libraries.
- `tag_id` UUID FK tags.

### 2.8 library_external_metadata

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| library_id | uuid | FK libraries, unique |
| npm_downloads_period | varchar(30) | nullable |
| npm_downloads | bigint | nullable |
| github_stars | integer | nullable |
| github_forks | integer | nullable |
| github_open_issues | integer | nullable |
| github_default_branch | varchar(255) | nullable |
| source_npm_url | text | nullable |
| source_github_url | text | nullable |
| synced_at | timestamptz | nullable |
| sync_status | varchar(20) | nullable |
| sync_error_code | varchar(80) | nullable |
| updated_at | timestamptz | not null |

External values must not be interpreted as live values. The UI should expose freshness where relevant. `null` means unavailable; zero means known zero.

### 2.9 bookmarks

| Column | Type | Rules |
|---|---|---|
| user_id | uuid | FK users |
| library_id | uuid | FK libraries |
| created_at | timestamptz | not null |

Composite primary key: `(user_id, library_id)`.

### 2.10 submissions

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| submitted_by | uuid | FK users |
| library_name | varchar(160) | not null |
| npm_package_name | varchar(214) | nullable |
| description | varchar(1000) | not null |
| website_url | text | nullable |
| repository_url | text | nullable |
| documentation_url | text | nullable |
| suggested_category_id | uuid | FK categories, nullable |
| status | varchar(20) | pending/approved/rejected |
| admin_note | text | nullable |
| reviewed_by | uuid | FK users, nullable |
| reviewed_at | timestamptz | nullable |
| created_at | timestamptz | not null |
| updated_at | timestamptz | not null |

Admin notes are not displayed publicly. Users can only view their own submission status and information.

### 2.11 sync_runs

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| provider | varchar(30) | npm/github |
| status | varchar(20) | running/succeeded/failed/partial |
| started_at | timestamptz | not null |
| finished_at | timestamptz | nullable |
| processed_count | integer | default 0 |
| failed_count | integer | default 0 |
| summary | text | nullable |
| triggered_by | uuid | FK users, nullable |

### 2.12 audit_logs

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| actor_user_id | uuid | FK users, nullable |
| action | varchar(100) | not null |
| entity_type | varchar(80) | not null |
| entity_id | uuid | nullable |
| metadata | jsonb | nullable, sanitized |
| created_at | timestamptz | not null |

Do not store passwords, tokens, session cookies, or secrets in metadata.

## 3. Relationships

- User 1:N Sessions.
- User 1:N Submissions.
- User 1:N Audit Logs.
- User N:M Libraries via Bookmarks.
- Library N:M Categories via Library Categories.
- Library N:M Tags via Library Tags.
- Library 1:1 External Metadata.
- Category 1:N Submissions (suggested category).
- User 1:N reviewed Submissions.

## 4. Indexes

Minimum:
- `users(email)` unique.
- `categories(slug)` unique.
- `libraries(slug)` unique.
- `libraries(npm_package_name)` unique partial index when not null.
- `libraries(status, published_at)`.
- `library_categories(category_id, library_id)`.
- `library_tags(tag_id, library_id)`.
- `bookmarks(user_id, created_at)`.
- `submissions(status, created_at)`.
- `submissions(submitted_by, created_at)`.
- `library_external_metadata(synced_at)`.
- `sync_runs(provider, started_at)`.
- `audit_logs(entity_type, entity_id, created_at)`.

Add full-text/trigram indexes after search patterns are tested with realistic data.

## 5. Constraints & Data Rules

- All slugs are unique.
- Package names are normalized before storage.
- Published libraries must have a name and short description.
- Submissions can only be reviewed by admins.
- Bookmarks are unique per user/library.
- Foreign keys use deliberate delete behavior.
- User deletion must not accidentally delete required audit trails.
- Timestamps are stored in UTC.
- Do not use empty strings as substitutes for NULL for unavailable metadata.

## 6. Migration Strategy

- Schema is defined in Drizzle.
- Migrations are created via Drizzle tooling.
- Migrations are stored and reviewed in the repository.
- Run migrations on staging before production.
- A backup/restore plan must be available before destructive migrations.
- Avoid direct schema push on production.

## 7. Retention & Privacy

- Expired sessions are cleaned up periodically.
- Submissions and audit logs follow the established retention policy.
- User deletion/anonymization follows the privacy policy.
- Do not store unnecessary personal data.

## 8. Open Decisions

- Auth library and whether the sessions table is managed by the library.
- Whether metadata version history needs a separate table in the MVP.
- Audit log retention.
- Whether a library can have more than one npm package.
