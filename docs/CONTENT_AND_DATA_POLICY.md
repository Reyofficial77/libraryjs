---
title: "LibraryJS — Content & Data Policy"
description: "Kebijakan kurasi katalog, sumber data, kualitas, atribusi, moderasi, dan pembaruan data LibraryJS."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "policy"
slug: "content-and-data-policy"
language: "id"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "policy"
---

# LibraryJS — Content & Data Policy

**Version:** 1.0.0

## 1. Purpose

Menjaga agar informasi katalog LibraryJS akurat, transparan, dapat ditelusuri, dan tidak menyesatkan.

## 2. Data Sources

Potential sources:
- npm Registry API.
- GitHub API.
- Official project website.
- Official documentation.
- Maintainer-submitted information.
- Admin-curated information.

Prioritaskan sumber resmi. Jangan menganggap blog pihak ketiga sebagai sumber otoritatif untuk versi, lisensi, atau status pemeliharaan.

## 3. Curated vs External Data

### Curated fields
- Display name.
- Short description.
- Long description.
- Categories.
- Tags.
- Featured status.
- Publication status.
- Official links after review.

### External metadata
- Latest package version.
- npm download counts.
- Repository stars/forks/issues.
- Release timestamps.
- Repository activity.

Simpan provenance dan waktu sinkronisasi untuk external metadata.

## 4. Data Freshness

- Tampilkan timestamp sinkronisasi untuk metadata yang mudah berubah.
- Tentukan jadwal sync sesuai API limits dan kebutuhan produk.
- Jika data terlalu lama, tandai sebagai stale atau tampilkan tanggal pembaruan.
- Jangan menyebut data “real-time” kecuali benar-benar diperbarui secara real-time.
- Jika sync gagal, pertahankan data terakhir yang valid.

## 5. Accuracy Rules

- Null berarti data tidak tersedia.
- Zero berarti sumber menyatakan nilai nol.
- Jangan mengisi angka perkiraan.
- Jangan menyatakan package maintained/unmaintained tanpa kriteria yang terukur.
- Jangan menyimpulkan keamanan package dari jumlah stars.
- Jangan membuat rating atau ranking tanpa metodologi yang transparan.
- Perintah instalasi harus sesuai package identifier yang diverifikasi.

## 6. Library Submission

Submission komunitas masuk ke status pending.

Admin memeriksa:
- Apakah library benar-benar ada.
- Package name dan repository sesuai.
- Link tidak berbahaya atau menyesatkan.
- Deskripsi cukup akurat.
- Kategori sesuai.
- Tidak duplikat.
- Informasi tidak melanggar hak pihak lain.

Submission dapat ditolak jika spam, duplikat, malicious, atau tidak relevan.

## 7. External API Use

- Patuhi terms dan rate limits provider.
- Cache metadata.
- Jangan scrape secara agresif jika API resmi tersedia.
- Simpan token hanya di server.
- Terapkan retry/backoff.
- Catat sumber dan waktu sync.
- Jangan menjadikan external API sebagai dependency wajib setiap page view.

## 8. Logos, Trademarks & Copyright

- Gunakan logo sesuai brand guidelines dan izin yang berlaku.
- Jangan mengklaim afiliasi dengan package maintainer.
- Sediakan attribution bila diwajibkan.
- Jangan menyalin dokumentasi lengkap ke LibraryJS tanpa izin.
- Gunakan deskripsi ringkas yang ditulis sendiri atau diberikan secara sah.
- Sediakan mekanisme koreksi atau penghapusan atas permintaan yang valid.

## 9. Security Review for Links

- Hanya izinkan URL scheme yang aman seperti HTTPS (HTTP hanya jika ada alasan yang sah).
- Tolak `javascript:`, `data:`, dan scheme berbahaya lainnya.
- Validasi dan normalisasi URL.
- Jika server mengambil URL untuk preview/metadata, mitigasi SSRF: blok private IP, localhost, link-local, redirect berbahaya, dan batasi response size/time.
- External links dibuka dengan rel yang aman.

## 10. Admin Governance

- Hanya admin yang dapat mempublikasikan.
- Perubahan penting dicatat di audit log.
- Admin note tidak ditampilkan ke publik.
- Akses admin ditinjau secara berkala.
- Jangan menaruh credential atau personal data pada audit metadata.

## 11. Correction & Removal

Sediakan jalur untuk melaporkan:
- Informasi salah.
- Link rusak.
- Package tidak resmi.
- Pelanggaran hak cipta atau merek.
- Package berbahaya atau menyamar.

Setiap laporan ditinjau admin dan tindakannya dicatat.

## 12. User Privacy

Kumpulkan data minimum yang diperlukan.
- Jangan meminta data pribadi yang tidak relevan.
- Jangan memasukkan secret ke log.
- Sediakan kebijakan privasi yang menjelaskan akun, bookmark, submission, analytics, retensi, dan penghapusan.
- Tentukan prosedur export/delete account sebelum production.
