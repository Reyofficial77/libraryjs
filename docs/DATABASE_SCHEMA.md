---
title: "LibraryJS — Database Schema Specification"
description: "Skema Neon PostgreSQL, relasi data, indeks, dan pedoman migrasi database LibraryJS menggunakan Drizzle ORM."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "technical"
slug: "database-schema"
language: "id"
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
- UUID primary keys untuk entitas utama.
- `timestamptz` untuk waktu.
- Foreign keys dan constraints untuk integritas.
- Index pada kolom filter, lookup, dan relasi.
- Pisahkan curated fields dari metadata eksternal bila sumber dan lifecycle berbeda.
- Simpan timestamp sinkronisasi.
- Jangan menyimpan secret provider di database tanpa kebutuhan dan proteksi khusus.

## 2. Tables

### 2.1 users

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| email | varchar(320) | unique, not null |
| display_name | varchar(100) | nullable |
| password_hash | text | nullable sesuai metode auth |
| role | varchar(20) | user/admin, default user |
| email_verified_at | timestamptz | nullable |
| created_at | timestamptz | not null |
| updated_at | timestamptz | not null |

Role tidak boleh dapat diubah oleh endpoint profil biasa. Admin provisioning dilakukan secara terkontrol.

### 2.2 sessions

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK users |
| token_hash | text | unique, not null |
| expires_at | timestamptz | not null |
| created_at | timestamptz | not null |
| last_seen_at | timestamptz | nullable |

Simpan hash token session, bukan token mentah, bila model session custom dipilih. Alternatif: gunakan session storage yang dikelola auth library.

### 2.3 categories

| Column | Type | Rules |
|---|---|---|
| id | uuid | PK |
| name | varchar(100) | not null |
| slug | varchar(120) | unique, not null |
| description | varchar(500) | nullable |
| icon | varchar(80) | nullable, nama icon Lucide yang di-allowlist |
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

Validasi URL dilakukan di application layer. Status hanya dapat dipublikasikan oleh admin.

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

External values must not be interpreted as live values. UI should expose freshness where relevant. Null means unavailable; zero means known zero.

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

Admin note tidak ditampilkan ke publik. User hanya dapat melihat status dan informasi submission miliknya.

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

Jangan menyimpan password, token, session cookie, atau secret pada metadata.

## 3. Relationships

- User 1:N Sessions.
- User 1:N Submissions.
- User 1:N Audit Logs.
- User N:M Libraries melalui Bookmarks.
- Library N:M Categories melalui Library Categories.
- Library N:M Tags melalui Library Tags.
- Library 1:1 External Metadata.
- Category 1:N Submissions (suggested category).
- User 1:N reviewed Submissions.

## 4. Indexes

Minimum:
- `users(email)` unique.
- `categories(slug)` unique.
- `libraries(slug)` unique.
- `libraries(npm_package_name)` unique partial index saat tidak null.
- `libraries(status, published_at)`.
- `library_categories(category_id, library_id)`.
- `library_tags(tag_id, library_id)`.
- `bookmarks(user_id, created_at)`.
- `submissions(status, created_at)`.
- `submissions(submitted_by, created_at)`.
- `library_external_metadata(synced_at)`.
- `sync_runs(provider, started_at)`.
- `audit_logs(entity_type, entity_id, created_at)`.

Tambahkan full-text/trigram index setelah pola search diuji dengan data realistis.

## 5. Constraints & Data Rules

- Semua slug unik.
- Package name dinormalisasi sebelum disimpan.
- Library published wajib memiliki nama dan short description.
- Submission hanya dapat direview admin.
- Bookmark unik per user/library.
- Foreign keys menggunakan delete behavior yang disengaja.
- Penghapusan user tidak boleh tanpa sengaja menghapus audit trail yang dibutuhkan.
- Timestamp disimpan dalam UTC.
- Jangan menggunakan string kosong sebagai pengganti NULL untuk metadata yang tidak tersedia.

## 6. Migration Strategy

- Schema didefinisikan di Drizzle.
- Migration dibuat melalui tooling Drizzle.
- Migration disimpan dan direview di repository.
- Jalankan migration pada staging sebelum production.
- Backup/restore plan harus tersedia sebelum migration destructive.
- Hindari schema push langsung pada production.

## 7. Retention & Privacy

- Session expired dibersihkan secara berkala.
- Submission dan audit log mengikuti kebijakan retensi yang ditetapkan.
- User deletion/anonymization mengikuti kebijakan privasi.
- Jangan menyimpan data personal yang tidak diperlukan.

## 8. Open Decisions

- Auth library dan apakah tabel sessions dikelola library.
- Apakah metadata version history memerlukan tabel terpisah pada MVP.
- Retensi audit log.
- Apakah library dapat memiliki lebih dari satu package npm.
