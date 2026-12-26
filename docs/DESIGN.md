---
title: "LibraryJS — Design System & UI/UX Specification"
description: "Spesifikasi identitas visual, design system, komponen, pola interaksi, responsivitas, dan aksesibilitas LibraryJS."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "design"
slug: "design-specification"
language: "id"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "design"
---

# LibraryJS — Design System & UI/UX Specification

**Version:** 2.0.0  
**Status:** Refined Design Specification  
**Product:** JavaScript Library Directory

## 1. Product Identity

LibraryJS adalah direktori terpusat untuk menemukan, menjelajahi, mengevaluasi, dan membandingkan library, framework, package, serta tools JavaScript.

**Design identity:** Modern Developer Ecosystem.

Karakter:
- Professional, technical, minimal, organized, trustworthy.
- Content-first, bukan dekorasi-first.
- Referensi prinsip: GitHub untuk struktur informasi, npm untuk package discovery, Linear untuk kerapian interaksi, Vercel untuk presentasi visual. Jangan menyalin desain secara langsung.

Hindari template generik, gradient berlebihan, glow, dekorasi tanpa fungsi, shadow dramatis, dan kartu bersarang yang tidak perlu.

## 2. Design Tokens

### 2.1 Accent

| Token | Value |
|---|---|
| Primary | `#3B82F6` |
| Hover | `#2563EB` |
| Active | `#1D4ED8` |
| Focus | `#60A5FA` |
| Subtle | `#EFF6FF` |

Electric Blue adalah satu-satunya aksen utama. Warna semantic hanya untuk status.

### 2.2 Dark Theme

| Token | Value |
|---|---|
| Background | `#181A20` |
| Surface | `#22252D` |
| Surface Secondary | `#282C35` |
| Surface Elevated | `#303541` |
| Border | `#363B46` |
| Border Subtle | `#2D323C` |
| Text Primary | `#F1F3F5` |
| Text Secondary | `#A1A8B5` |
| Text Muted | `#747D8C` |
| Accent | `#3B82F6` |

### 2.3 Light Theme

| Token | Value |
|---|---|
| Background | `#F5F6F8` |
| Surface | `#FFFFFF` |
| Surface Secondary | `#F0F2F5` |
| Surface Elevated | `#FFFFFF` |
| Border | `#E3E6EB` |
| Border Subtle | `#ECEEF2` |
| Text Primary | `#20242C` |
| Text Secondary | `#626B78` |
| Text Muted | `#89919D` |
| Accent | `#3B82F6` |

### 2.4 Semantic Colors

- Success: `#16A36A`
- Warning: `#D99A27`
- Error: `#DC5454`
- Information: `#3B82F6`

Gunakan semantic colors untuk status yang bermakna, bukan dekorasi.

### 2.5 Distribution

Gunakan 60-30-10 sebagai panduan:
- 60% background dan surface besar.
- 30% surface sekunder dan struktur.
- 10% aksen dan status.

## 3. Typography

- Primary: Inter.
- Monospace: JetBrains Mono.
- Fallback: `Inter, system-ui, -apple-system, sans-serif`.

| Style | Size | Weight | Line height |
|---|---:|---:|---:|
| Display | 40px | 700 | 1.15 |
| H1 | 32px | 700 | 1.25 |
| H2 | 24px | 600 | 1.3 |
| H3 | 20px | 600 | 1.4 |
| H4 | 16px | 600 | 1.4 |
| Body Large | 16px | 400 | 1.6 |
| Body | 14px | 400 | 1.55 |
| Small | 12px | 400 | 1.5 |
| Caption | 11px | 500 | 1.45 |

Gunakan sentence case. Package names, commands, dan versi menggunakan monospace. Jaga lebar paragraf agar mudah dibaca.

## 4. Spacing & Layout

Spacing scale berbasis 4px: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80px.

- Max content width: 1280px.
- Desktop padding: 32px.
- Tablet padding: 24px.
- Mobile padding: 16px.

Radius:
- Small controls: 6px.
- Buttons/inputs: 8px.
- Cards: 10px.
- Dialogs: 12px.
- Large panels: 14px.
- Pills: 999px.

Gunakan border tipis dan shadow hanya untuk menunjukkan elevation.

## 5. Navigation

### Desktop
Top navigation compact:
- Kiri: LibraryJS brand, Explore, Categories, Compare.
- Tengah/fleksibel: akses search.
- Kanan: Submit Library, theme switcher, account menu.

### Mobile
Header ringkas:
- Logo.
- Search action.
- Menu button.

Menu menampung Explore, Categories, Compare, Submit Library, dan account actions. Jangan sekadar mengecilkan desktop nav.

Active route menggunakan perubahan teks/background yang halus dan accessible semantics.

## 6. Information Architecture

Public:
- Home
- Explore
- Categories
- Category Detail
- Library Detail
- Compare
- Bookmarks
- Submit Library
- About

Admin:
- Overview
- Libraries
- Categories
- Submissions
- Synchronization

Admin memakai navigation context terpisah dari public site.

## 7. Page Specifications

### 7.1 Homepage

Urutan:
1. Global navigation.
2. Hero.
3. Search.
4. Popular categories.
5. Trending libraries.
6. Recently added.
7. Featured libraries.
8. Footer.

Hero headline: **Discover the JavaScript Ecosystem.**

Supporting text: “Find the right JavaScript libraries, frameworks, and tools for your next project.”

Primary CTA: Explore Libraries. Secondary CTA: Browse Categories.

Search placeholder: “Search libraries, packages, or tools...”

Hero harus menonjolkan search dan pesan produk. Jangan menambahkan ilustrasi besar yang mengalihkan perhatian.

### 7.2 Explore

Urutan:
- Breadcrumb dan heading.
- Search.
- Filter dan sorting.
- Result count.
- Library grid/list.
- Pagination.

Search mencakup nama, package, deskripsi, tag, dan kategori.

Filter: category, license, framework compatibility, maintenance status hanya jika terverifikasi, dan package manager availability jika relevan.

Sort: relevance, name A–Z, recently added, recently updated, GitHub stars, npm downloads. Metrik popularitas wajib mencantumkan sumber dan waktu pembaruan.

Filter mendukung multi-select, active filter chips, clear all, URL query state, dan empty state.

### 7.3 Library Card

Wajib: logo/fallback, nama, deskripsi singkat, kategori utama, package name, bookmark action.

Opsional: GitHub stars, latest version, license jika data tersedia.

Klik kartu membuka detail. Bookmark tidak boleh memicu navigasi kartu. Hover halus, keyboard focus jelas. Jangan memakai stock image acak.

### 7.4 Library Detail

Header: logo, nama, deskripsi, kategori, package identifier, bookmark, website, repository.

Desktop: main content + secondary sidebar. Mobile: satu kolom.

Sections:
- Overview
- Installation
- Documentation
- Features
- Compatibility
- Repository
- Releases
- License
- Related libraries

Installation panel menyediakan tab npm, pnpm, yarn, bun hanya jika command dapat ditentukan dengan benar. Tombol copy memberi feedback. Jangan mengarang command.

Repository metadata dapat mencakup stars, forks, open issues, latest release, last update, dan license. Sumber serta freshness data harus tersedia.

### 7.5 Categories

Search categories dan responsive grid. Item memuat icon Lucide, nama, deskripsi, jumlah library jika diketahui. Hindari warna berbeda tanpa alasan untuk setiap kategori.

### 7.6 Category Detail

Reuse Explore interface: breadcrumb, heading, description, search within category, filters, sorting, results. Jangan membuat pola browsing yang tidak konsisten.

### 7.7 Compare

Library selector dan comparison table. Maksimal 4 item pada MVP. Bandingkan description, category, version, license, compatibility, stars, downloads, last update, documentation. Field kosong ditampilkan sebagai unavailable; jangan membuat skor atau ranking fiktif.

### 7.8 Bookmarks

Heading, search saved libraries, category filters, saved grid. Pengunjung tanpa login mendapat prompt autentikasi saat mencoba fitur akun.

### 7.9 Submit Library

Form dengan field package/name, description, official website atau repository, suggested category, optional docs dan tags. Gunakan label jelas, inline validation, loading, success, dan error states.

### 7.10 Admin

UI berorientasi produktivitas dan akurasi.

Overview menampilkan jumlah library, kategori, pending submissions, sync activity, dan admin activity hanya dari data aktual.

Library table: library, package, category, status, last updated, actions.

Submission: detail, approve, reject, request changes bila tersedia.

Synchronization: status, last success, error summary. Secret tidak pernah ditampilkan.

## 8. Component System

Foundation:
Button, IconButton, Input, SearchInput, Textarea, Select, Dropdown, Checkbox, RadioGroup, Badge, Tooltip, Separator, Skeleton, Avatar.

Overlay:
Dialog, AlertDialog, DropdownMenu, Popover, Toast, CommandPalette.

Navigation:
Navbar, MobileNavigation, Breadcrumb, Tabs, Pagination, Footer.

Library:
LibraryCard, LibraryGrid, LibraryList, LibraryLogo, LibraryMetadata, LibraryStats, LibraryInstallation, LibraryFilters, LibrarySort, BookmarkButton, RelatedLibraries.

Data:
DataTable, EmptyState, LoadingState, ErrorState, StatusIndicator, ComparisonTable.

Gunakan Radix UI primitives bila sesuai. Komponen harus memiliki state yang relevan: default, hover, focus, active, disabled, loading, error, selected.

## 9. Interaction

Button variants: primary, secondary, outline, ghost, destructive. Gunakan satu primary action per logical section jika memungkinkan.

Dropdown:
- Keyboard navigation.
- Close on outside click.
- Close after selection bila sesuai.
- Selected value terlihat.
- Focus state jelas.

Search:
- Clear action.
- Loading feedback.
- Results/no-results.
- Keyboard accessibility.

Feedback:
- Toast untuk aksi ringan.
- Inline error untuk validasi.
- Confirmation dialog untuk tindakan destruktif.

## 10. Responsive Design

Breakpoints:
- Small mobile: 320–374px.
- Mobile: 375–639px.
- Tablet: 640–1023px.
- Desktop: 1024–1279px.
- Wide: 1280px+.

Grid:
- Mobile: 1 kolom.
- Tablet: 2 kolom.
- Desktop: 3 kolom.
- Wide: 3–4 kolom sesuai lebar konten.

Target touch area minimal 44×44 CSS px. Hindari horizontal overflow. Table dapat memakai horizontal scroll atau stacked layout.

## 11. Theme

Pilihan: Light, Dark, System.

Preference disimpan secara konsisten. Hindari flash saat inisialisasi. Gunakan CSS variables semantic. Theme switching tidak boleh mengubah dimensi layout.

## 12. Icons & Logos

Gunakan Lucide saja untuk UI icons. Ukuran: inline 14px, standard 16px, navigation 18px, action 20px, empty state 32px.

Logo library memakai aset resmi bila tersedia dan penggunaannya diperbolehkan. Jaga aspect ratio. Jika tidak ada, gunakan fallback yang konsisten.

## 13. Motion

Motion bersifat fungsional:
- Hover 120ms.
- Button 120ms.
- Dropdown 150ms.
- Dialog 180ms.
- Page transition 180ms.

Hormati `prefers-reduced-motion`. Hindari parallax dan animasi dekoratif berulang.

## 14. States

Setiap halaman data-driven harus memiliki:
- Loading skeleton sesuai layout.
- Empty state dengan penjelasan dan tindakan.
- Error state dengan retry bila sesuai.
- Partial data state bila sebagian sumber eksternal gagal.

Bedakan data unavailable dari nilai nol. Jangan menampilkan stack trace, database error, atau secret.

## 15. Accessibility

Target WCAG 2.2 AA:
- Semantic HTML.
- Keyboard navigation.
- Visible focus.
- Accessible labels.
- ARIA yang tepat.
- Contrast memadai.
- Reduced motion.
- Screen-reader feedback.
- Heading hierarchy.

Warna tidak boleh menjadi satu-satunya indikator status.

## 16. Frontend Design Architecture

Stack: React, Vite, JavaScript, Tailwind CSS, Radix UI, Lucide, React Router.

Gunakan centralized CSS variables dan component styles. Organisasi komponen berdasarkan tanggung jawab: shared UI, navigation, discovery, detail, comparison, auth, admin.

UI berkomunikasi melalui service/API layer; jangan mengakses database langsung dari browser.

## 17. Performance

- Lazy-load non-critical images.
- Ukuran logo sesuai kebutuhan.
- Cegah layout shift.
- Hindari client rendering yang tidak perlu.
- Optimalkan pencarian dan pagination.
- Hindari dependency animasi berlebihan.
- Prioritaskan Core Web Vitals.

## 18. Design QA Checklist

Visual: token benar, typography dan spacing konsisten, radius dan icon konsisten, tidak ada dekorasi berlebihan.

UX: hierarchy jelas, search mudah ditemukan, filter mudah dipahami, feedback tersedia, empty/error states berguna.

Responsive: 320px, mobile, tablet, desktop, wide; tidak ada overflow.

Accessibility: keyboard, focus, forms, contrast, reduced motion.

Technical: reusable components, centralized tokens, no exposed secrets, loading/error handling, no fabricated package data.

## 19. Final Decisions

| Area | Decision |
|---|---|
| Identity | Modern Developer Ecosystem |
| Accent | Electric Blue |
| Themes | Soft dark / soft light / system |
| Typography | Inter |
| Monospace | JetBrains Mono |
| Icons | Lucide |
| UI primitives | Radix UI |
| Styling | Tailwind CSS |
| Navigation | Compact top navigation |
| Discovery | Search + filters + grid |
| Detail | Main content + sidebar |
| Admin | Data-oriented |
| Motion | Subtle |
| Accessibility | WCAG 2.2 AA target |

**Design statement:** Less decoration. Better information. Faster discovery.
