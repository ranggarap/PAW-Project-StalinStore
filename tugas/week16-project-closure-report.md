# Laporan Project Closure Report (PCR) — Pertemuan 16 / UCP CPMK53

## Identitas Proyek

| Field | Isi |
|---|---|
| Nama aplikasi | **Stalin Store** — marketplace komputer & hardware (laptop, komponen PC, komputer, monitor, aksesoris gaming) dengan **Stalin Store AI Assistant (Mobile Web)** |
| Nama & NIM penyusun laporan | **Rangga Fadhilah Akbar — 20240140211** |
| Anggota kelompok | Rangga Fadhilah Akbar (20240140211), Muhammad Choirul Rizal (20240140213), Andy Zaky Zein (20240140209), Sheillo Agra Putratama (20240140249) |
| Kelompok | PPAW — Stalin Store |
| Versi PRD baseline | **v1.0 / 12/10/2026** — judul *Stalin Store AI Assistant (Mobile Web)*, status **Draft** |
| Repositori | `https://github.com/ranggarap/PAW-Project-StalinStore.git` (branch `main`) |
| Rilis final | Tag **`v1.0.0-pcr`** pada branch `main`; commit baseline sebelum laporan ini adalah `fb07098` (Week 15) |
| Tanggal laporan | 31 Desember 2026 |

---

# 1. Design

## 1.1 PRD Baseline (v1.0 / 12/10/2026)

Bagian ini menyalin ulang PRD baseline dari bagian **1. Problem Statement & Latar Belakang** sampai **8. Asumsi, Dependensi, Constraint** (ditambah bagian 9 Risiko & Mitigasi yang ada di dokumen sumber). ID `US-xx`, `F-xx`, `M-xx` dipertahankan apa adanya. Satu typo pada dokumen sumber (`US-0` pada baris F-03) dipertahankan dengan catatan kaki.

**Header**

| Field | Isi |
|---|---|
| Nama produk | Stalin Store AI Assistant (Mobile Web) |
| Versi / Tanggal | v1.0 / 12/10/2026 |
| Penulis (Nama & NIM) | Rangga Fadhilah Akbar = 20240140211<br>Muhammad Choirul Rizal = 20240140213<br>Andy Zaky Zein = 20240140209<br>Sheillo Agra Putratama = 20240140249 |
| Status | Draft |

### 1. Problem Statement & Latar Belakang

> Problemnya, banyak pelanggan yang biasa berbelanja komputer atau merakit komputer pada malam hari dan diluar jam kerja, banyak pelanggan yang mengalami kendala respon lambat dan minimnya panduan merakit computer atau pc

### 2. Goals & Non-Goals

**Goals:**
1. Memberikan balasan kepada pelangggan secara cepat dengan menggunakan chatbot
2. Membantu pelanggan mempercepat dalam menemukan produk pengganti dan memberikan panduan perakitan

**Non-goals (sengaja tidak dikerjakan):**
1. Tidak membangun aplikasi native atau yang harus diunduh, hanya berfokus pada website.
2. Tidak menyediakan fitur tawar-menawar

### 3. Success Metrics

| ID | Metrik | Target |
|---|---|---|
| M-01 | Waktu respons pelayanan (Customer Response Time) | < 2 detik sejak pesan pelanggan dikirim |
| M-02 | Waktu rata-rata mencari produk alternatif (Search to Find Time) | < 1 menit untuk mendapatkan rekomendasi pengganti barang kosong |

### 4. Target User / Persona

| Persona | Deskripsi | Kebutuhan utama |
|---|---|---|
| Rizky (Mahasiswa IT) | Berumur 20-an, punya budget terbatas, dan sering riset/belanja komponen hardware pada larut malam karena sibuk kuliah di siang hari | Butuh balasan yang instan di luar jam on memilih part komputer rakitan yang sesuai budget. perasional toko, serta panduan |
| Budi (Pekerja Kantoran) | Profesional sibuk yang tidak punya banyak waktu luang. Sering mencari barang upgrade PC secara spesifik melalui smartphone saat waktu istirahat atau malam hari. | Ingin segera tahu stok produk incarannya dan butuh rekomendasi alternatif yang setara jika produk utamanya kosong tanpa perlu membolak-balik katalog. |

### 5. User Stories & Acceptance Criteria

| ID | User Story | Acceptance Criteria |
|---|---|---|
| US-01 | Sebagai pelanggan malam hari, aku mau mendapat balasan instan dari toko, supaya aku tidak perlu menunda transaksi hingga admin toko bangun besok pagi. | Given pelanggan mengirimkan pesan chat pada pukul 23:00, when sistem menerima request, then Chatbot langsung membalas sapaan dan menawarkan bantuan dalam waktu kurang dari 2 detik. |
| US-02 | Sebagai pembeli yang sibuk, aku mau diberikan alternatif produk saat barang incaranku habis, supaya aku tidak perlu repot menelusuri ratusan halaman katalog. | Given pengguna menanyakan produk X yang stoknya 0, when sistem mengecek database inventaris, then Chatbot memunculkan minimal 1 rekomendasi produk Y dengan spesifikasi dan harga yang mirip. |
| US-03 | Sebagai pemula yang merakit PC, aku mau dipandu memilih komponen yang cocok, supaya PC rakitanku tidak rusak akibat part yang tidak kompatibel. | Given pengguna mengetikkan instruksi ingin merakit PC dengan budget 5 Juta, when diproses oleh bot, then sistem menampilkan daftar komponen (CPU, Motherboard, dsb) yang saling kompatibel dengan total tidak lebih dari 5 Juta. |
| US-04 | Sebagai pengguna HP Android/iOS, aku mau pilihan menu berbentuk tombol di dalam chat, supaya aku tidak perlu banyak mengetik di layar kecil. | Given pengguna pertama kali membuka halaman Chatbot di smartphone, when halaman termuat penuh, then tampil tombol Quick Reply (misal: "Cari Laptop", "Cek Stok", "Rakit PC") yang bisa diklik |
| US-05 | Sebagai pembeli, aku mau bisa langsung memasukkan barang ke keranjang dari rekomendasi chat, supaya proses pembelian lebih ringkas dan cepat. | Given Chatbot menampilkan sebuah kartu rekomendasi produk di ruang obrolan, when pengguna mengklik tombol "Lihat/Beli" di kartu tersebut, then barang otomatis masuk ke keranjang belanja pengguna. |

### 6. Fitur & Prioritas (MoSCoW)

| ID Fitur | Nama fitur | Terkait US | Prioritas | Alasan prioritas |
|---|---|---|---|---|
| F-01 | Automated AI Response Engine 24/7 | US-01 | Must | Merupakan pondasi dan solusi utama (core product) untuk menyelesaikan masalah respon lambat di luar jam kerja. |
| F-02 | Smart Product Substitution & PC Builder Logic | US-02, US-03 | Must | Fitur ini wajib ada untuk memenuhi goal kedua PRD, yaitu membantu mencari barang alternatif dan panduan perakitan. |
| F-03 | Interactive Chat Card & Quick Replies | US-04, US-0<sup>1</sup> | Should | Sangat meningkatkan UX/pengalaman pengguna di ranah mobile web, namun aplikasi chat dasar masih bisa beroperasi secara teks murni tanpanya. |
| F-04 | Dark Mode UI | US-01 | Could | Mengingat target pengguna sering belanja malam hari, ini akan sangat nyaman di mata, namun bukan keharusan fungsional di tahap v1.0. |
| F-05 | Fitur Negosiasi Harga Otomatis | (Tidak ada) | Won't | Sesuai dengan kesepakatan pada Non-goals, fitur ini dieliminasi untuk menjaga batas ruang lingkup (scope) tetap sederhana. |

<sup>1</sup> Dokumen PRD sumber tertulis `US-0`; berdasarkan acceptance criteria yang dirujuk, maksudnya adalah `US-05`. ID tidak diubah dari dokumen sumber.

### 7. Scope & Out of Scope

**In scope:**
1. Pengembangan antarmuka asisten chat (chatbot UI) berbasis Mobile Web.
2. Integrasi engine AI (contoh: IBM Watson Assistant / LLM) untuk membalas obrolan seputar katalog produk dan rakit PC.
3. Implementasi alur checkout terintegrasi (add to cart dari dalam chat).

**Out of scope:**
1. Pembuatan aplikasi Android/iOS (Native App).
2. Sistem pengaduan atau pengembalian barang cacat (fokus bot saat ini hanya pada pra-penjualan / sales).
3. Sistem Backend untuk inventaris pergudangan admin (hanya pull data dari database yang ada).

### 8. Asumsi, Dependensi, Constraint

**Asumsi:** Pengguna memiliki smartphone dengan koneksi internet yang cukup stabil untuk memuat interaksi web secara real-time. Katalog toko di-update stoknya secara berkala.

**Dependensi:** Kelancaran asisten AI bergantung kuat pada API pihak ketiga (misalnya layanan Natural Language Processing pihak luar) dan kestabilan hosting web.

**Constraint:** Batasan teknologi (tidak bisa pakai push notification sekuat aplikasi native karena berbentuk web) dan batasan budget yang mengharuskan penggunaan API bot efisien tanpa harus melatih LLM mandiri dari awal.

### 9. Risiko & Mitigasi (bonus pada PRD)

| Risiko | Dampak | Mitigasi |
|---|---|---|
| API AI Pihak Ketiga Down / Timeout | Tinggi (Layanan Chat mati total, pelanggan bingung) | Membuat mekanisme fallback: Jika AI gagal merespons selama lebih dari 8 detik, sistem akan memunculkan pesan otomatis dan tombol darurat untuk menyambungkan pelanggan ke WhatsApp Admin manusia. |
| AI Halusinasi (Memberi rekomendasi barang/harga yang salah) | Sedang (Kepercayaan turun jika harga rakitan di chat beda dengan aslinya) | Membatasi ruang gerak AI (menggunakan Retrieval-Augmented Generation / RAG) agar AI hanya membaca dan berpatokan murni pada database JSON/SQL katalog Stalin Store, bukan data dari internet bebas. |
| Desain Web "Pecah" di Ukuran Layar Tertentu | Sedang (Pengguna HP model lama kesulitan mengklik tombol) | Melakukan uji coba UI lintas perangkat (cross-device testing) menggunakan framework responsif (misal Tailwind/Bootstrap) khusus mobile-first. |

## 1.2 Change Request

**Tidak ada Change Request formal terhadap PRD baseline v1.0.** Dokumen PRD tidak diubah; seluruh ID `US-01`–`US-05`, `F-01`–`F-05`, dan `M-01`–`M-02` tetap seperti baseline.

| ID | Uraian | Status |
|---|---|---|
| CR-00 | Tidak ada perubahan baseline PRD (problem statement, user story, fitur, prioritas, scope, asumsi) | Tidak ada perubahan |
| — | Penambahan integrasi Telegram Bot (Pertemuan 14) dan monitoring/logging `/health`, `/ready`, `/api/metrics` (Pertemuan 15) | Tambahan di luar baseline PRD untuk kebutuhan praktikum; **bukan** perubahan PRD |
| — | Chatbot memakai Google Gemini (bukan IBM Watson) dan fallback engine lokal | Keputusan implementasi atas "contoh" pada PRD; tidak mengubah requirement |

Catatan transparansi: PRD in-scope butir 3 (*checkout terintegrasi / add to cart dari dalam chat*) **tidak terimplementasi** pada rilis ini. Fitur tersebut tidak dihapus dari baseline, tetapi dicatat sebagai kesenjangan implementasi pada Bagian 2.7 dan 3.2.

## 1.3 Model SDLC

Model SDLC yang digunakan: **Iterative and Incremental (Agile-inspired)**.

**Alasan pemilihan:**
- Proyek dikerjakan dalam iterasi mingguan (Pertemuan 11–15) di atas repository yang sama, bukan waterfall sekali jadi.
- Setiap iterasi menghasilkan kenaikan yang dapat diuji: pengujian otomatis (P11), pengerasan keamanan (P12), evaluasi AI (P13), integrasi Telegram (P14), lalu review–refactor–monitoring–E2E (P15).
- Umpan balik dari pengujian dan review langsung menjadi pekerjaan perbaikan pada iterasi berikutnya (mis. validator ditambahkan setelah temuan P12, fallback dan guardrail diperkuat setelah evaluasi P13, duplikasi file dan logger diperbaiki di P15).
- Lingkup PRD kecil dan stabil, sehingga iterasi pendek lebih sesuai daripada model linear.

| Tahap SDLC | Penerapan pada Stalin Store | Bukti/artefak |
|---|---|---|
| Planning / Requirements | Menetapkan PRD baseline v1.0 (masalah, goals, metrik, persona, US, fitur MoSCoW, scope, asumsi, risiko). | Bagian 1.1 laporan ini; `PRD-Kelompok5-TakeHome.docx` |
| Design | Merancang arsitektur MVC Express + EJS, ERD dua tabel, kontrak API, UML structural/behavior, dan alur AI/Telegram. | `docs/uml/`, `database/schema.sql`, `database/schema_mysql.sql`, Bagian 2 laporan ini |
| Implementation | Membangun katalog, autentikasi/profil, CRUD web + REST API, AI Assistant, dark mode `/chat`, Telegram, monitoring, dan fallback data store. | `app.js`, `routes/`, `controllers/`, `models/`, `services/`, `views/` (Lampiran A) |
| Testing | Unit + integration test (Vitest/Supertest), evaluasi AI, simulasi Telegram, E2E terhadap server nyata, load test. | `tests/`, `scripts/e2eSmoke.js`, `scripts/loadTest.js`, laporan P11–P15 |
| Review & Refactor | Review kode bersama asisten, penghapusan file duplikat, pemusatan `.env`, pemindahan formatter, structured logger, global error handler, JSDoc. | Commit `aa3e247`, `efb10ca`, `033054b`; `tugas/week15-tugas.md` |
| Deployment / Operation | Dijalankan lokal/standalone (`npm start`), PostgreSQL opsional dengan fallback in-memory; monitoring `/health`, `/ready`, `/api/metrics` dan structured log. **Tidak ada hosting produksi.** | `README.md`, `middlewares/logger.js`, `controllers/healthController.js` |

---
