---
title: "LibraryJS — Technical Specification"
description: "Spesifikasi arsitektur, stack teknologi, struktur aplikasi, integrasi, dan keputusan teknis LibraryJS."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "technical"
slug: "technical-specification"
language: "id"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "technical"
---

# LibraryJS — Technical Specification

**Version:** 1.0.0  
**Status:** MVP Technical Baseline

## 1. Architecture Overview

LibraryJS menggunakan satu repository dengan frontend React + Vite dan backend API melalui Vercel Functions.

Browser tidak boleh terhubung langsung ke Neon. Semua operasi database dilakukan dari server-side functions.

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
- npm Registry API untuk package metadata.
- GitHub API untuk repository metadata.
- Email provider untuk verification/reset bila diperlukan.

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

Gunakan versi package yang stabil dan saling kompatibel saat bootstrap. Commit lockfile.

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

Vercel Functions harus memakai format entrypoint yang didukung Vercel. Jangan mengasumsikan folder `api` otomatis menjadi satu Express server. Setiap route atau handler mengikuti konvensi runtime Vercel yang dipilih.

## 4. Frontend Responsibilities

Frontend bertanggung jawab untuk:
- Rendering halaman dan komponen.
- Routing publik dan admin.
- Theme preference.
- Form interaction.
- Client-side validation untuk UX.
- Memanggil API melalui service layer.
- Menampilkan loading, empty, error, dan partial-data states.

Frontend bukan boundary keamanan. Semua validasi dan authorization penting harus diulang di server.

## 5. Backend Responsibilities

Backend bertanggung jawab untuk:
- Validasi request.
- Authentication dan session.
- Authorization dan role checks.
- Business logic.
- Database transactions.
- Integrasi npm/GitHub.
- Rate limiting.
- Audit logging.
- Sanitasi dan normalisasi input.
- Error mapping tanpa membocorkan detail internal.

## 6. Database Connection

Gunakan Neon PostgreSQL melalui connection string server-side.

- Gunakan pooled connection string untuk runtime serverless bila sesuai dengan konfigurasi Neon.
- Gunakan direct connection string untuk operasi migrasi jika dibutuhkan oleh tooling.
- Jangan expose `DATABASE_URL` ke Vite client.
- Jangan memakai prefix `VITE_` untuk secret.
- Inisialisasi client secara efisien dan hindari membuat koneksi baru berlebihan per request.

## 7. Drizzle ORM

- Schema menjadi sumber definisi tabel.
- Migration dibuat dan disimpan dalam repository.
- Perubahan schema harus melalui migration.
- Jangan menjalankan destructive schema push pada production.
- Gunakan transaction untuk operasi multi-tabel yang harus atomik.
- Query harus memilih kolom yang diperlukan, bukan selalu mengambil semua data.

## 8. API Design

- Prefix: `/api`.
- Format: JSON.
- Resource names plural.
- HTTP methods sesuai semantik.
- Pagination berbasis page/limit untuk MVP.
- Validasi semua query/body/path parameters.
- Response error konsisten; detail internal hanya di server logs.

Lihat `API_SPEC.md`.

## 9. Authentication & Authorization

Baseline MVP:
- Email/password atau passwordless harus dipilih sebelum implementasi auth.
- Jika password digunakan, hash dengan algoritma password hashing modern seperti Argon2id atau scrypt melalui library yang terpelihara.
- Session disimpan aman; cookie `HttpOnly`, `Secure` pada production, dan `SameSite` sesuai flow.
- Rotasi session setelah login dan privilege change.
- Logout menginvalidasi session.
- Proteksi brute force dan rate limiting.
- Admin role diperiksa pada setiap admin endpoint di server.
- Role admin tidak dapat ditentukan dari input registrasi publik.

Jangan membuat auth buatan sendiri tanpa review keamanan. Gunakan solusi session/auth yang kompatibel dengan runtime Vercel dan Neon setelah dependency dievaluasi.

## 10. External Data Integrations

### npm
Gunakan npm Registry API untuk metadata package yang tersedia. Jangan mengasumsikan setiap package mempunyai seluruh field.

### GitHub
Gunakan GitHub API untuk metadata repository. Token server-side hanya jika diperlukan. Terapkan rate limit dan cache.

### Synchronization
- Sync dilakukan melalui protected admin endpoint atau scheduled job.
- Simpan `last_synced_at`, source, status, dan ringkasan error.
- Gunakan retry dengan exponential backoff untuk error sementara.
- Jangan menghapus data valid ketika upstream gagal.
- Pisahkan data curated dari data eksternal.
- Hindari memanggil external API pada setiap page view.

## 11. Search & Pagination

MVP dapat menggunakan PostgreSQL `ILIKE`, full-text search, atau trigram index sesuai evaluasi kebutuhan.

- Normalisasi package name dan slug.
- Batasi page size.
- Tambahkan deterministic ordering.
- Validasi filter dan sort keys dari allowlist.
- Hindari memasukkan raw SQL dari user input.
- Pertimbangkan search index eksternal hanya bila skala membutuhkannya.

## 12. Security Requirements

- HTTPS.
- Server-only secrets.
- Input validation dengan Zod.
- Output encoding dan sanitization untuk konten user.
- SQL injection prevention melalui parameterized ORM queries.
- CSRF mitigation untuk cookie-based mutations.
- Rate limiting untuk login, submission, dan endpoint sensitif.
- CORS ketat; same-origin adalah default.
- Security headers.
- Authorization pada setiap resource privat.
- Audit log untuk admin mutations.
- Jangan log password, token, session cookie, atau connection string.
- Batasi ukuran request dan jenis konten.
- Validasi URL dan cegah server-side request forgery jika server mengambil URL dari pengguna.

## 13. Observability

Log terstruktur:
- Request ID.
- Route.
- Status code.
- Durasi.
- Error code.
- Operation category.

Jangan memasukkan data rahasia atau konten sensitif ke log.

Pantau:
- API error rate.
- Function duration.
- Database errors.
- External provider rate limits.
- Sync status.

## 14. SEO

- Title dan meta description unik pada halaman publik.
- Canonical URL.
- Open Graph metadata.
- Sitemap untuk library/kategori publik.
- Robots policy untuk halaman admin dan akun.
- Slug stabil.
- Hindari index halaman pencarian kombinasi filter yang tidak bernilai.

Karena React + Vite bersifat client-rendered secara default, evaluasi kebutuhan prerender/SSR untuk SEO. Jangan menganggap metadata client-side saja cukup untuk seluruh crawler.

## 15. Performance

- Paginate catalog.
- Index kolom pencarian/filter.
- Cache metadata eksternal.
- Lazy-load logo non-critical.
- Hindari N+1 queries.
- Batasi payload.
- Gunakan loading skeleton.
- Hindari request duplikat.
- Review bundle size.

## 16. Environment Variables

Contoh nama variabel:
- `DATABASE_URL`
- `DATABASE_URL_UNPOOLED`
- `AUTH_SECRET`
- `APP_URL`
- `GITHUB_TOKEN` (opsional)
- `EMAIL_PROVIDER_API_KEY` (opsional)
- `CRON_SECRET` (jika scheduled endpoint digunakan)

Nama dan kebutuhan final disesuaikan dengan implementasi auth dan provider. `.env.example` hanya berisi placeholder, tidak pernah nilai rahasia.

Vite hanya mengekspos variabel berprefix `VITE_`; jangan menaruh secret di sana.

## 17. Coding Standards

- JavaScript ES modules.
- Hindari `any`-style dynamic behavior yang tidak tervalidasi.
- Gunakan JSDoc untuk kontrak fungsi penting bila membantu.
- Pisahkan route handler, service, repository, dan schema validation.
- Hindari business logic di React components.
- Gunakan centralized error handling.
- Hindari duplicate utility/component.
- Gunakan naming yang konsisten.
- Tambahkan tests untuk business logic dan authorization.

## 18. Architecture Decision Records

### ADR-001: React + Vite
Dipilih sebagai frontend SPA yang sederhana dan sesuai kebutuhan katalog interaktif.

### ADR-002: Vercel Functions
Backend diletakkan dalam repository yang sama dan dijalankan sebagai serverless functions. Tidak ada server Node.js terpisah yang harus dikelola.

### ADR-003: Neon PostgreSQL
Neon menjadi relational database utama.

### ADR-004: Drizzle ORM
Dipakai untuk schema, query, dan migrations dengan kontrol SQL yang jelas.

### ADR-005: Hybrid data curation
Metadata eksternal membantu pengisian data, tetapi publikasi dan kualitas katalog tetap dikendalikan admin.

## 19. Open Technical Decisions

Sebelum production:
- Pilih auth provider/library dan model login.
- Pilih email provider.
- Tetapkan jadwal sync.
- Tetapkan rate limits.
- Tetapkan domain production.
- Tentukan strategi prerender/SEO.
- Verifikasi runtime Vercel dan package database/auth yang digunakan.
