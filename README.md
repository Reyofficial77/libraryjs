---
title: "LibraryJS — Project Documentation"
description: "Indeks utama dan panduan navigasi seluruh dokumentasi proyek LibraryJS."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "documentation"
slug: "project-documentation-index"
language: "id"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "documentation"
---

# LibraryJS — Project Documentation

Dokumentasi final untuk perencanaan, desain, implementasi, pengujian, dan deployment LibraryJS.

## Daftar dokumen

| Dokumen | Isi |
|---|---|
| `PRD.md` | Visi produk, pengguna, fitur, ruang lingkup, dan kriteria penerimaan |
| `DESIGN.md` | Design system, UX, layout halaman, komponen, dan aksesibilitas |
| `TECHNICAL_SPEC.md` | Arsitektur aplikasi, stack, struktur proyek, keamanan, dan standar teknis |
| `DATABASE_SCHEMA.md` | Model data PostgreSQL, relasi, indeks, dan aturan integritas |
| `API_SPEC.md` | Kontrak endpoint API, request/response, autentikasi, dan error |
| `IMPLEMENTATION_PLAN.md` | Tahapan implementasi dan definition of done |
| `TESTING_STRATEGY.md` | Strategi QA, test case, keamanan, dan acceptance testing |
| `DEPLOYMENT.md` | Konfigurasi Neon, Vercel, environment variables, migrasi, dan release |
| `CONTENT_AND_DATA_POLICY.md` | Sumber data, sinkronisasi metadata, moderasi, dan kebijakan konten |

## Keputusan dasar proyek

- Frontend: React + Vite.
- Bahasa aplikasi: JavaScript (ES modules).
- Styling: Tailwind CSS.
- UI primitives: Radix UI.
- Icons: Lucide.
- Routing: React Router.
- Backend: Vercel Functions.
- Database: Neon PostgreSQL.
- ORM: Drizzle ORM.
- Validation: Zod.
- Deployment: Vercel.
- Monorepo: satu repository untuk frontend dan API.

## Asumsi produk yang digunakan

Beberapa pilihan produk belum dikonfirmasi secara eksplisit. Agar dokumen dapat dipakai sebagai baseline implementasi, spesifikasi ini menggunakan keputusan awal berikut:

1. Cakupan katalog: seluruh ekosistem JavaScript untuk frontend, backend, full-stack, tooling, testing, data, graphics, dan kategori terkait.
2. Sumber data: hybrid. Metadata publik dapat disinkronkan dari npm registry dan GitHub API; admin tetap mengkurasi, memverifikasi, dan mengendalikan publikasi.
3. Akses: katalog dapat dibaca tanpa login. Akun opsional digunakan untuk bookmark dan submission.
4. Submission komunitas tidak langsung tampil; perlu moderasi admin.
5. Tidak ada pembayaran, iklan, atau fitur sosial kompleks pada MVP.
6. Data popularitas harus memiliki sumber dan waktu pembaruan. Nilai yang tidak tersedia tidak boleh direkayasa.

Asumsi ini merupakan baseline yang dapat diubah sebelum development dimulai.

## Cara menggunakan dokumen

1. Baca `PRD.md` untuk memahami produk dan batas MVP.
2. Gunakan `DESIGN.md` sebagai sumber kebenaran UI/UX.
3. Gunakan `TECHNICAL_SPEC.md`, `DATABASE_SCHEMA.md`, dan `API_SPEC.md` untuk implementasi.
4. Ikuti `IMPLEMENTATION_PLAN.md` secara bertahap.
5. Validasi setiap milestone menggunakan `TESTING_STRATEGY.md`.
6. Ikuti `DEPLOYMENT.md` untuk environment dan rilis.
7. Ikuti `CONTENT_AND_DATA_POLICY.md` untuk data katalog.

Dokumen ini tidak berisi kredensial. Semua secret harus disimpan di environment variables Vercel dan tidak boleh dimasukkan ke repository.
