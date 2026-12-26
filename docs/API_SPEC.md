---
title: "LibraryJS — API Specification"
description: "Spesifikasi endpoint API, format request dan response, validasi, serta aturan error untuk LibraryJS."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "technical"
slug: "api-specification"
language: "id"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "technical"
---

# LibraryJS — API Specification

**Version:** 1.0.0  
**Base URL:** `/api`  
**Format:** JSON

## 1. Conventions

- Semua endpoint menggunakan HTTPS pada production.
- Request dan response JSON kecuali disebutkan.
- Semua input divalidasi di server.
- Pagination default `page=1`, `limit=20`; maksimum `limit=100`.
- Sort keys harus berasal dari allowlist.
- Error response konsisten.
- Endpoint privat membutuhkan session.
- Admin endpoint membutuhkan role admin yang diverifikasi server-side.

## 2. Standard Response

Success:
```json
{
  "data": {},
  "meta": {}
}
```

Error:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request data is invalid",
    "details": []
  }
}
```

Jangan mengirim stack trace atau detail database ke client.

## 3. Public Libraries

### GET `/api/libraries`
Query:
- `q`: search term.
- `category`: category slug.
- `tag`: tag slug.
- `license`: license identifier.
- `sort`: relevance, name, recently_added, recently_updated, github_stars, npm_downloads.
- `page`: integer.
- `limit`: integer.

Hanya library published yang boleh tampil.

Response data item memuat:
- id
- name
- slug
- shortDescription
- npmPackageName
- logoUrl
- categories
- latestVersion
- license
- selected metadata jika tersedia

### GET `/api/libraries/:slug`
Mengembalikan detail library published, kategori, tag, tautan, metadata eksternal, dan related libraries.

### GET `/api/categories`
Mengembalikan kategori aktif dan jumlah library published.

### GET `/api/categories/:slug`
Mengembalikan detail kategori dan library terpublikasi yang terkait.

## 4. Compare

### GET `/api/compare`
Query `ids` berisi 2–4 library IDs.

Response berisi field perbandingan yang tersedia. Field tidak tersedia dikembalikan sebagai `null`, bukan angka default yang menyesatkan.

## 5. Authentication

Endpoint disesuaikan dengan auth library yang dipilih. Kontrak konseptual:
- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/auth/logout`
- GET `/api/auth/me`
- POST `/api/auth/forgot-password`
- POST `/api/auth/reset-password`
- POST `/api/auth/verify-email`

Jika auth provider menyediakan route dan format sendiri, dokumentasikan implementasi aktual dan jangan membuat endpoint duplikat.

Login/register harus dilindungi rate limiting. Response tidak boleh mengungkap apakah email tertentu terdaftar pada alur reset password.

## 6. Bookmarks

Semua endpoint memerlukan session.

### GET `/api/bookmarks`
Mengembalikan bookmark milik pengguna aktif dengan pagination.

### POST `/api/bookmarks/:libraryId`
Menambahkan bookmark. Operasi idempotent.

### DELETE `/api/bookmarks/:libraryId`
Menghapus bookmark milik pengguna aktif.

Server mengambil user ID dari session, bukan dari body request.

## 7. Submissions

### POST `/api/submissions`
Auth required.

Request:
```json
{
  "libraryName": "Example Library",
  "npmPackageName": "example-package",
  "description": "A concise description",
  "websiteUrl": "https://example.com",
  "repositoryUrl": "https://github.com/example/repo",
  "documentationUrl": "https://example.com/docs",
  "suggestedCategoryId": "uuid"
}
```

Response status awal: `pending`.

### GET `/api/submissions/mine`
Mengembalikan submission milik pengguna aktif saja.

## 8. Admin Libraries

Admin required.

- GET `/api/admin/libraries`
- POST `/api/admin/libraries`
- GET `/api/admin/libraries/:id`
- PATCH `/api/admin/libraries/:id`
- DELETE `/api/admin/libraries/:id`

Delete sebaiknya menggunakan archive/soft delete pada alur normal. Hard delete memerlukan kebijakan khusus.

### Publish
PATCH `/api/admin/libraries/:id/status`

Request:
```json
{ "status": "published" }
```

Status yang diizinkan: draft, published, archived.

## 9. Admin Categories

Admin required.

- GET `/api/admin/categories`
- POST `/api/admin/categories`
- PATCH `/api/admin/categories/:id`
- DELETE `/api/admin/categories/:id`

Jangan menghapus kategori yang masih digunakan tanpa proses reassignment atau validasi.

## 10. Admin Submission Moderation

Admin required.

- GET `/api/admin/submissions`
- GET `/api/admin/submissions/:id`
- POST `/api/admin/submissions/:id/approve`
- POST `/api/admin/submissions/:id/reject`

Approval harus dilakukan dalam transaction: buat/perbarui library, tetapkan kategori/tag, ubah submission status, dan tulis audit log.

## 11. Synchronization

Admin required:
- POST `/api/admin/sync/npm`
- POST `/api/admin/sync/github`
- GET `/api/admin/sync/runs`
- GET `/api/admin/sync/runs/:id`

Sync endpoint harus dilindungi rate limit dan lock/idempotency agar tidak menjalankan proses duplikat secara tidak terkendali.

Jika memakai Vercel Cron, endpoint cron harus memverifikasi secret sesuai mekanisme Vercel dan tidak boleh terbuka untuk publik.

## 12. HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 204 | Success without body |
| 400 | Invalid request |
| 401 | Not authenticated |
| 403 | Not authorized |
| 404 | Resource not found |
| 409 | Conflict |
| 422 | Semantic validation failure |
| 429 | Rate limited |
| 500 | Internal server error |
| 503 | External dependency unavailable |

## 13. Security Rules

- Validate params, query, and body.
- Check ownership on user resources.
- Check admin role on every admin request.
- Apply CSRF protections for cookie-authenticated mutations.
- Rate-limit auth and submission endpoints.
- Restrict request size.
- Validate URL schemes and host requirements.
- Never trust user-supplied role or user ID.
- Avoid leaking resource existence where it creates account enumeration risk.
- Log request IDs, not secrets.

## 14. API Acceptance Criteria

- Public endpoints return only published content.
- Private endpoints reject unauthenticated requests.
- Users cannot read or modify another user's bookmarks/submissions.
- Non-admin cannot call admin routes.
- Invalid filters and sort keys are rejected safely.
- Pagination is bounded.
- External API failure returns graceful partial data or service error.
- Error payloads are consistent and do not expose internals.
