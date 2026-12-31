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

# 2. Implement

## 2.1 Ringkasan Implementasi

Aplikasi adalah monolit **Express 5 + EJS (MVC)** dengan dua lapisan akses data: **PostgreSQL (`pg`)** bila tersambung dan **in-memory data store** sebagai fallback otomatis ketika PostgreSQL tidak tersedia. Skema MySQL/MariaDB disediakan sebagai artefak DDL (`database/schema_mysql.sql`), sedangkan driver runtime yang dipakai adalah `pg` dengan skema setara (`database/schema.sql`). Tidak ada framework frontend terpisah; halaman memakai EJS + Tailwind CDN dan JavaScript vanilla.

Modul utama:

| Lapisan | File | Tanggung jawab |
|---|---|---|
| Bootstrap | `app.js`, `config/` | Memuat `.env`, Express, session, logger, route, 404/error handler, koneksi DB, menjalankan Telegram polling |
| Route | `routes/index.js`, `routes/chat.routes.js` | Web, REST API, monitoring, AI Assistant |
| Controller | `controllers/mainController.js`, `authController.js`, `chat.controller.js`, `healthController.js` | Menangani request/response web & JSON |
| Model | `models/produkModel.js`, `models/userModel.js` | Query parameterized PostgreSQL + fallback in-memory |
| Service | `services/gemini.service.js`, `telegram*.service.js` | AI Gemini/fallback, notifikasi & bot Telegram |
| Middleware | `middlewares/auth.js`, `logger.js`, `errorHandler.js`, `validateChatInput.js` | Session/auth, request ID + JSON log + metrik, 404/error, guardrail chat |
| Utilitas | `utils/validator.js`, `formatter.js`, `metrics.js` | Validasi/sanitasi, format Rupiah/tanggal/row, metrik in-memory |
| View | `views/*.ejs` (8 halaman) | Katalog, detail, jual, edit, login, register, profile, chat |

## 2.2 Kontrak API

Konvensi umum:
- **Web** mengembalikan HTML (EJS) atau redirect `302`; form dikirim `application/x-www-form-urlencoded` (didukung juga `application/json` oleh parser body).
- **REST API** memakai JSON. Respons sukses produk memakai field Bahasa Indonesia `sukses`, `pesan`, `data`; endpoint AI memakai `success`, `data`/`error`.
- **Hak akses**: autentikasi web memakai cookie session `stalin_session` (HttpOnly, SameSite=Lax) dan middleware `requireAuth`. Jika belum login, `requireAuth` mengembalikan `302` ke `/login?redirect=<originalUrl>`. **REST API produk dan API monitoring pada kode saat ini bersifat publik tanpa middleware autentikasi** — ini dicatat sebagai keterbatasan keamanan.
- Setiap respons melewati middleware logger dan menyertakan header **`X-Request-Id`** (nilai dari klien diterima bila cocok `^[A-Za-z0-9._-]{1,64}$`, selain itu dibuat `req-<hex>`).
- Endpoint `/api/*` yang tidak ada mengembalikan JSON `404 { "sukses": false, "pesan": "Endpoint ... tidak ditemukan." }`; path web yang tidak ada mengembalikan teks `404 Halaman tidak ditemukan.`

### 2.2.1 Endpoint Web (HTML)

| Method | Path | Request | Response | Status | Hak akses |
|---|---|---|---|---|---|
| GET | `/` | Query opsional: `q`, `kategori`, `lokasi` | HTML halaman katalog (`index.ejs`), produk terfilter | 200; 500 teks jika error | Publik |
| GET | `/produk/:id` | Param `id` | HTML detail produk (`detail.ejs`); jika tidak ada → render `index.ejs` katalog | 200; 404 (produk tidak ada); 500 teks | Publik |
| GET | `/jual` | — | HTML form pasang iklan (`jual.ejs`) | 200; 302 ke `/login?redirect=/jual` bila belum login | Wajib login |
| POST | `/jual` | Form: `nama` (wajib), `kategori` (wajib), `harga` (wajib), `kondisi` (wajib), `lokasi`, `gambar`, `deskripsi` | Redirect ke `/produk/:id` produk baru + flash sukses; jika validasi gagal render `jual.ejs` + pesan error | 302; 400 (validasi); 500 (render error); 302 login bila belum login | Wajib login |
| GET | `/produk/:id/edit` | Param `id` | HTML form edit (`edit.ejs`) | 200; 302 ke `/` jika produk tidak ada; 302 login | Wajib login |
| POST | `/produk/:id/edit` | Form: field produk + `stok` (`true`/`on` dianggap tersedia) | Redirect ke `/produk/:id` + flash sukses; validasi gagal render `edit.ejs`; jika update mengembalikan null → teks | 302; 400 (validasi); 404 teks; 302 login | Wajib login |
| POST | `/produk/:id/delete` | Param `id` | Redirect ke `/profile` bila Referer berisi `/profile`, selain itu ke `/`; flash sukses/peringatan (tidak ada 404) | 302; 302 login | Wajib login |
| POST | `/produk/:id/toggle-stok` | Param `id` | Ubah `stok` true↔false, kirim notifikasi Telegram, redirect ke Referer atau `/produk/:id` | 302; 302 login | Wajib login |
| GET | `/login` | Query `redirect` (opsional) | HTML form login (`login.ejs`, membawa `redirectUrl`) | 200; 302 ke `/profile` bila sudah login | Publik |
| POST | `/login` | Form: `email` (wajib), `password` (wajib), `redirectUrl` (opsional, default `/profile`) | Sukses set session + flash lalu redirect ke `redirectUrl`; kredensial salah render `login.ejs` + error; field kosong render `login.ejs` | 302 (sukses); 200 (kredensial salah); 400 (field kosong); 500 | Publik |
| GET | `/logout` | — | Hapus session + cookie, redirect `/` | 302 | Publik |
| GET | `/register` | — | HTML form registrasi (`register.ejs`) | 200; 302 ke `/profile` bila sudah login | Publik |
| POST | `/register` | Form: `nama` (wajib), `email` (wajib), `password` (wajib), `no_hp`, `lokasi` | Sukses buat user, kirim notifikasi Telegram, auto-login, redirect `/profile`; email duplikat render `register.ejs` + error; validasi gagal render `register.ejs` | 302 (sukses); 200 (email duplikat); 400 (validasi); 500 | Publik |
| GET | `/profile` | — | HTML profil + daftar iklan milik user (`profile.ejs`) | 200; 302 login; 302 ke `/` jika error | Wajib login |
| POST | `/profile` | Form: `nama` (wajib), `no_hp`, `lokasi`, `bio` | Render `profile.ejs` dengan pesan sukses; validasi gagal render `profile.ejs` + error | 200 (sukses); 400 (validasi); 302 login | Wajib login |
| GET | `/chat` | — | HTML AI Assistant mobile-first (`chat.ejs`) | 200 | Publik |

### 2.2.2 REST API

Objek produk yang dikembalikan (`formatProdukRow`):

```json
{
  "id": 1,
  "nama": "Laptop ASUS ROG Strix SCAR 15 Core i9 RTX 3070Ti",
  "kategori": "Laptop",
  "harga": 21500000,
  "stok": true,
  "gambar": "https://...",
  "lokasi": "Sleman, D.I. Yogyakarta",
  "waktu_post": "Hari ini",
  "kondisi": "Bekas",
  "deskripsi": "Kondisi mulus 98%, ...",
  "penjual": { "id": 1, "nama": "Budi Hartono", "no_hp": "0812-3456-7890", "lokasi": "Sleman, D.I. Yogyakarta" },
  "created_at": "...",
  "updated_at": "..."
}
```

| Method | Path | Request | Response | Status | Hak akses |
|---|---|---|---|---|---|
| GET | `/api/status` | — | `{ "status":"ok", "app":"Stalin Store REST API", "database":"PostgreSQL (Connected)" \| "Standalone Data Store (Active)", "message":"...", "timestamp":"ISO" }` | 200 | Publik |
| GET | `/api/produk` | Query opsional `q`, `kategori`, `lokasi` | `{ "sukses":true, "pesan":"...", "total":8, "data":[ objek produk ] }` | 200; 500 `{sukses:false,pesan,error}` | Publik |
| GET | `/api/produk/:id` | Param `id` | `{ "sukses":true, "pesan":"...", "data": objek produk }`; tidak ada → `{sukses:false,pesan:"Produk dengan ID ... tidak ditemukan di database"}` | 200; 404; 500 | Publik |
| POST | `/api/produk` | JSON body: `nama`*, `kategori`*, `harga`*, `kondisi`*, `lokasi`, `gambar`, `deskripsi`, `stok` (opsional, default `true`) | `{ "sukses":true, "pesan":"Data produk baru berhasil disimpan ke dalam database", "data": objek produk }`; validasi gagal → `{sukses:false,pesan:"Validasi gagal",errors:[...]}`; penjual diisi default id 1 "Budi Hartono" | 201; 400; 500 | Publik (tanpa auth pada kode saat ini) |
| PUT | `/api/produk/:id` | JSON body parsial; field yang tidak dikirim memakai nilai lama; `stok` opsional boolean/`"true"` | `{ "sukses":true, "pesan":"Data produk dengan ID ... berhasil diperbarui di database", "data": objek produk hasil update }` | 200; 400 validasi; 404 produk tidak ada; 500 | Publik |
| DELETE | `/api/produk/:id` | Param `id` | `{ "sukses":true, "pesan":"Produk dengan ID ... berhasil dihapus dari database", "data": { "id": 9 } }` | 200; 404; 500 | Publik |
| POST | `/api/chat` | JSON body: `{ "message": "string" }` — wajib string tidak kosong, maksimal 500 karakter | Normal: `{ "success":true, "data":{ "reply":"...", "products":[objek produk], "guardrailBlocked":false, "source":"gemini" \| "fallback_catalog" \| "fallback_substitution" \| "fallback_pc_builder" \| "fallback_greeting" \| "fallback_general", "responseTimeMs":1, "timestamp":"ISO" } }`. Prompt injection: `{ "success":true, "data":{ "reply":"⛔ ...", "guardrailBlocked":true } }` (properti lain tidak dikirim). Validasi gagal: `{ "success":false, "error":"..." }`. Error tak terduga: `{ "success":false, "error":"Terjadi gangguan teknis...", "details":"...", "emergencyContact":{ "name":"Budi Hartono", "whatsapp":"0812-3456-7890" } }` | 200 (normal, guardrail, injection); 400 (kosong/terlalu panjang); 500 (error controller) | Publik |

Catatan penting perilaku `/api/chat`:
- Kegagalan/timeout/empty dari Gemini **tidak** menjadi 5xx; `gemini.service.js` menangkapnya dan menjalankan fallback lokal dengan HTTP 200 (`source` bernilai `fallback_*`).
- Out-of-context (`resep`, `kue`, `politik`, dll.) dan negosiasi harga dijawab 200 dengan `guardrailBlocked` sesuai jenisnya (`true` untuk out-of-context/injection, `false` untuk negosiasi pada kode saat ini).
- `responseTimeMs` dihitung controller dari awal `generateResponse` sampai selesai, sehingga hanya mencakup waktu service, bukan total jaringan browser.

### 2.2.3 Endpoint Monitoring (tambahan Week 15, di luar PRD)

| Method | Path | Request | Response | Status | Hak akses |
|---|---|---|---|---|---|
| GET | `/health` | — | `{ "status":"ok", "service":"stalin-store", "uptimeSeconds":12.34, "timestamp":"ISO", "requestId":"req-..." }` | 200 | Publik |
| GET | `/ready` | — | `{ "status":"ready", "checks":{ "database":{ "status":"up"\|"fallback", "mode":"postgresql"\|"in-memory-fallback" } }, "timestamp":"ISO", "requestId":"..." }` | 200 (tetap ready saat fallback) | Publik |
| GET | `/api/metrics` | — | `{ "success":true, "data":{ "totalRequests":408, "statusCodes":{...}, "statusClasses":{"2xx":...,"3xx":...,"4xx":...,"5xx":...}, "error5xx":0, "latencyMs":{"p50":...,"p95":...,"p99":...,"avg":...,"samples":...}, "rps":..., "uptimeSeconds":..., "memoryUsage":{...}, "timestamp":"ISO" } }` | 200 | Publik |

Contoh snapshot metrik final (setelah E2E + load test, `tugas/screenshots/week15-metrics-response.json`): `totalRequests=408`, `200:405`, `302:1`, `400:1`, `404:1`, `error5xx=0`, latensi keseluruhan `p50=3.56 ms`, `p95=9.37 ms`, `p99=12.94 ms`, `avg=4.14 ms`, `rps=14.1`, `rssMB=75.18`, `heapUsedMB=16.79`.

## 2.3 Database (Skema MySQL)

> **Catatan implementasi:** repositori menyediakan skema **MySQL/MariaDB** di `database/schema_mysql.sql` (`CREATE DATABASE products_db` dengan `utf8mb4`, engine InnoDB) dan skema **PostgreSQL** di `database/schema.sql`. Driver runtime yang benar-benar dipakai aplikasi adalah `pg` (PostgreSQL) dengan tabel `users` dan `produk` yang setara; jika PostgreSQL gagal tersambung, aplikasi memakai in-memory store. Jadi dokumentasi MySQL di bawah adalah bentuk skema yang diminta untuk laporan; eksekusi runtime mengikuti PostgreSQL.

### 2.3.1 ERD

```mermaid
erDiagram
    USERS {
        int id PK
        varchar nama
        varchar email UK
        varchar password
        varchar no_hp
        varchar lokasi
        text bio
        text avatar
        varchar bergabung
        timestamp created_at
    }

    PRODUK {
        int id PK
        varchar nama
        varchar kategori
        bigint harga
        boolean stok
        text gambar
        varchar lokasi
        varchar waktu_post
        varchar kondisi
        text deskripsi
        int penjual_id FK "relasi logis, tanpa constraint FK"
        varchar penjual_nama
        varchar penjual_nohp
        varchar penjual_lokasi
        timestamp created_at
        timestamp updated_at
    }

    USERS ||--o{ PRODUK : "menjual (penjual_id)"
```

### 2.3.2 Tabel

**Tabel `users`**

| Kolom | Tipe MySQL | Constraint / default | Keterangan |
|---|---|---|---|
| `id` | `INT AUTO_INCREMENT` | `PRIMARY KEY` | ID pengguna |
| `nama` | `VARCHAR(100)` | `NOT NULL` | Nama lengkap |
| `email` | `VARCHAR(150)` | `NOT NULL UNIQUE` | Login; pencarian case-insensitive |
| `password` | `VARCHAR(255)` | `NOT NULL` | **Disimpan plain text pada implementasi saat ini**; belum di-hash |
| `no_hp` | `VARCHAR(50)` | `NULL` | Nomor HP/WhatsApp |
| `lokasi` | `VARCHAR(100)` | `NULL` | Lokasi |
| `bio` | `TEXT` | `NULL` | Bio profil |
| `avatar` | `TEXT` | `NULL` | URL avatar |
| `bergabung` | `VARCHAR(50)` | `NULL` | Label bulan bergabung |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Waktu pembuatan |

**Tabel `produk`**

| Kolom | Tipe MySQL | Constraint / default | Keterangan |
|---|---|---|---|
| `id` | `INT AUTO_INCREMENT` | `PRIMARY KEY` | ID produk |
| `nama` | `VARCHAR(255)` | `NOT NULL` | Nama produk |
| `kategori` | `VARCHAR(100)` | `NOT NULL`, `INDEX idx_kat` | Kategori (whitelist di aplikasi) |
| `harga` | `BIGINT` | `NOT NULL DEFAULT 0` | Harga Rupiah |
| `stok` | `BOOLEAN` | `DEFAULT TRUE` | `true` tersedia / `false` terjual |
| `gambar` | `TEXT` | `NULL` | URL gambar |
| `lokasi` | `VARCHAR(100)` | `NULL`, `INDEX idx_lok` | Lokasi COD |
| `waktu_post` | `VARCHAR(50)` | `DEFAULT 'Hari ini'` | Label waktu posting |
| `kondisi` | `VARCHAR(50)` | `DEFAULT 'Bekas'` | `Baru` / `Bekas` |
| `deskripsi` | `TEXT` | `NULL` | Deskripsi |
| `penjual_id` | `INT` | `DEFAULT 1` | Relasi logis ke `users.id` |
| `penjual_nama` | `VARCHAR(100)` | `DEFAULT 'Budi Hartono'` | Snapshot nama penjual |
| `penjual_nohp` | `VARCHAR(50)` | `DEFAULT '0812-3456-7890'` | Snapshot no HP |
| `penjual_lokasi` | `VARCHAR(100)` | `DEFAULT 'Sleman, D.I. Yogyakarta'` | Snapshot lokasi |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Waktu dibuat |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Waktu diubah |

File `schema_mysql.sql` juga berisi seeding 1 user demo (`user@stalinstore.com` / `password123`, data contoh pengembangan) dan 8 produk hardware; pada data seed final terdapat 2 produk berstatus `stok=0` (PC Gaming Fullset id 3 dan Mouse Logitech id 8). Seeder kategori terpisah ada di `seeder/categories.seed.js`.

### 2.3.3 Relasi

- **`users` 1 — N `produk`** melalui `produk.penjual_id`.
- Relasi bersifat **logis**: DDL MySQL maupun PostgreSQL **tidak memasang `FOREIGN KEY ... REFERENCES users(id)`**. Integritas dijaga oleh aplikasi (`penjual_id` diisi dari session user saat `POST /jual`, atau default `1` saat `POST /api/produk`).
- Kolom `penjual_nama`, `penjual_nohp`, `penjual_lokasi` adalah **snapshot** agar data penjual pada iklan tidak berubah ketika profil pengguna diperbarui.
- Query runtime memakai **parameterized query** (`$1`, `$2`, … pada PostgreSQL) sehingga aman dari SQL injection; tidak ada `cart`, `orders`, `payments`, atau tabel transaksi lain karena alur checkout/add-to-cart PRD tidak dibangun.

### 2.3.4 Validasi

**Validasi level database (DDL):** `NOT NULL` pada `users.nama`, `users.email`, `users.password`, `produk.nama`, `produk.kategori`, `produk.harga`; `UNIQUE` pada `users.email`; `PRIMARY KEY` pada kedua tabel; default nilai kolom; index `idx_kat`, `idx_lok` di MySQL (PostgreSQL menambah index `nama`). Tidak ada `CHECK` constraint, trigger, atau FK pada skema saat ini.

**Validasi & sanitasi level aplikasi (`utils/validator.js`, server-side):**

| Objek | Field | Aturan |
|---|---|---|
| Produk (web & API) | `nama` | Wajib; tag HTML dibuang; panjang 3–120 karakter |
| Produk | `harga` | Wajib; angka finite; bilangan bulat; minimal `1000`; maksimal `2.000.000.000` |
| Produk | `kategori` | Wajib; whitelist: `Laptop`, `Komponen PC`, `Komputer`, `Monitor`, `Aksesoris Gaming` |
| Produk | `kondisi` | Wajib; whitelist: `Baru`, `Bekas` |
| Produk | `lokasi` | Opsional; tag HTML dibuang; maks 100 karakter |
| Produk | `gambar` | Opsional; harus URL `http`/`https` valid; maks 500 karakter |
| Produk | `deskripsi` | Opsional; tag HTML dibuang; maks 2000 karakter |
| Register | `nama` | Wajib; 3–80 karakter |
| Register | `email` | Wajib; format email valid; maks 150 karakter; duplikat ditolak |
| Register | `password` | Wajib; 6–100 karakter |
| Register | `no_hp` | Opsional; regex `^[0-9+\-\s()]{8,20}$` |
| Register | `lokasi` | Opsional; maks 100 karakter |
| Login | `email`, `password` | Wajib diisi; email dinormalisasi lowercase; pencocokan kredensial |
| Profil | `nama` | Wajib; 3–80 karakter |
| Profil | `no_hp` | Opsional; regex yang sama |
| Profil | `lokasi` / `bio` | Maks 100 / 500 karakter |
| Chat | `message` | Wajib string tidak kosong; maks 500 karakter; tag HTML di-strip; pola prompt injection diblokir |

Sanitasi umum: karakter kontrol (`\u0000–\u001F`, `\u007F`) diubah menjadi spasi, spasi berlebih dinormalisasi, trim, dan tag HTML dibuang pada field teks. Output EJS memakai `<%= %>` (auto-escape) dan `views/chat.ejs` memakai `escapeHtml()` sebelum `innerHTML`.

**Temuan keamanan yang dicatat:** password masih dibandingkan plain text (`user.password !== password`) dan REST `/api/produk` belum dilindungi autentikasi; keduanya adalah keterbatasan rilis yang perlu diperbaiki sebelum produksi (hash password, auth/otorisasi API, rate limiting).

## 2.4 Integrasi AI (Google Gemini + Intelligent Fallback Engine)

### Alur utama

1. Pengguna membuka `GET /chat`, mengetik pesan, atau menekan tombol **Quick Reply** (`Cari Laptop`, `Cek Stok Barang`, `Rakit PC 10 Jt`, `Part Pengganti`). Frontend memanggil `POST /api/chat` dengan `{ "message": "..." }`.
2. Middleware `validateChatInput` memeriksa: pesan kosong/bukan string → `400`; panjang >500 → `400`; pola **prompt injection** (mis. "ignore previous instructions", "abaikan instruksi sebelumnya", "jailbreak") → `200` dengan `guardrailBlocked: true`; selain itu tag HTML di-strip dan lanjut.
3. `chat.controller.postChatMessage` memanggil `geminiService.generateResponse(message)` dan mengukur `responseTimeMs`.
4. `gemini.service.js` menerapkan **guardrail backend** sebelum memanggil provider:
   - Kata kunci di luar konteks toko (`resep`, `kue`, `masak`, `politik`, `presiden`, `kode`, `hack`, dll.) → balasan penolakan sopan, `guardrailBlocked: true`.
   - Kata kunci negosiasi harga (Non-Goal `F-05`: `bisa nego`, `tawar`, `kurangin harganya`, `diskon khusus dong`, dll.) → penolakan sopan "harga pas (nett)", `guardrailBlocked: false`.
5. **Grounding katalog:** `buildCatalogContext()` mengambil seluruh produk dari `produkModel.getAll()` (PostgreSQL/fallback) dan menyusun daftar ID, nama, kategori, harga, status stok, kondisi, lokasi, deskripsi. `buildSystemInstruction()` menambahkan aturan: hanya topik Stalin Store, tolak di luar konteks, tolak negosiasi, cek stok & substitusi (`US-02`), panduan rakit PC sesuai budget (`US-03`), anti-halusinasi, tag `[PRODUCT_CARD: id]`, gaya bahasa Indonesia ringkas mobile.
6. **Jika `GEMINI_API_KEY` terkonfigurasi** (`isConfigured`: key >10 karakter dan bukan placeholder): `callGeminiApi()` memanggil `https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key=...` dengan `AbortController` timeout `GEMINI_TIMEOUT_MS` (default **8000 ms**), `temperature: 0.4`, `maxOutputTokens: 800`. Respons teks diproses `extractProductCards()`: tag `[PRODUCT_CARD: id]` dihapus dari teks dan ID dicocokkan ke katalog untuk membentuk `products`. `source = "gemini"`.
7. **Jika API key tidak ada, panggilan gagal, timeout, atau respons kosong:** service beralih ke `runIntelligentFallback()` (grounding ke katalog lokal) dengan urutan skenario: substitusi produk habis (`mouse`/`logitech` → mouse habis + rekomendasi keyboard; `pc gaming`/`komputer fullset` → PC habis + CPU/VGA), rakit PC (`rakit`/`budget` → CPU + RAM + monitor), laptop, VGA/GPU, daftar produk/stok, sapaan, dan jawaban umum dengan kontak WhatsApp admin. `source` menjadi `fallback_substitution`, `fallback_pc_builder`, `fallback_catalog`, `fallback_greeting`, atau `fallback_general`.
8. Controller mengembalikan `200` dengan `reply`, `products`, `guardrailBlocked`, `source`, `responseTimeMs`, `timestamp`. Frontend merender balasan (escape HTML + bold/newline terbatas) dan kartu produk yang bisa diklik ke `/produk/:id`.

### Penanganan error AI

| Kondisi | Perilaku | Status HTTP |
|---|---|---|
| Pesan kosong / bukan string / >500 karakter | `{success:false, error:"..."}` dari `validateChatInput` | 400 |
| Prompt injection | Balasan penolakan, `guardrailBlocked:true` | 200 |
| Pertanyaan di luar konteks | Balasan guardrail, `guardrailBlocked:true` | 200 |
| Negosiasi harga | Penolakan harga pas, `guardrailBlocked:false` | 200 |
| `GEMINI_API_KEY` kosong/placeholder | Langsung fallback engine | 200 (`source: fallback_*`) |
| Gemini HTTP error (401/429/5xx), timeout >8 detik, respons kosong | Error dicatat di console server; fallback engine | 200 (`source: fallback_*`) |
| Error tak terduga di controller | `{success:false, error:"Terjadi gangguan teknis...", details, emergencyContact}` | 500 |
| Error jaringan browser | UI menampilkan panel "Koneksi AI Mengalami Kendala" + tombol WhatsApp admin (`appendErrorFallback`) | — |

Catatan evaluasi P13: karena `GEMINI_API_KEY` tidak tersedia saat pengujian, seluruh respons nyata berasal dari fallback engine; skenario error provider (kuota 429, key invalid, timeout, sukses) diuji memakai **mock server lokal** yang meniru endpoint `generateContent`. Latency end-to-end fallback yang terukur median **3,57 ms** (bukan latency Gemini nyata). UI tidak menampilkan badge `source`/notice degraded pada kode final; `chat.controller.js` hanya mengembalikan field `reply/products/guardrailBlocked/source/responseTimeMs/timestamp` seperti di atas.

### Keterbatasan fitur AI terhadap PRD

- **US-03 (PC Builder):** fallback mengembalikan komponen tetap CPU Ryzen 7 7800X3D (Rp 6.450.000) + RAM Corsair 32GB (Rp 1.450.000) + Monitor Xiaomi 34" (Rp 4.650.000) = **Rp 12.550.000**, tanpa motherboard dan tanpa mengecek budget pengguna; ini melebihi contoh budget 5 Juta/10 Juta pada acceptance criteria. Instruksi Gemini memang meminta total ≤ budget, tetapi perilaku fallback (mode yang teruji tanpa API key) belum memenuhi US-03.
- **US-05 (add to cart dari kartu):** kartu produk di `/chat` hanya memiliki tautan **"Lihat Detail →"** ke `/produk/:id`; tidak ada tombol "Lihat/Beli" yang menambahkan barang ke keranjang dan tidak ada modul keranjang/checkout.
- **Substitusi (US-02):** berjalan untuk data seed tertentu melalui aturan kata kunci hard-coded (mouse habis → rekomendasi keyboard; PC habis → CPU/VGA), bukan pencarian kemiripan umum untuk semua produk; tetap dinilai sebagai bukti parsial yang nyata.

## 2.5 Integrasi Telegram (tambahan Pertemuan 14, di luar PRD baseline)

### Arah Aplikasi → Admin (notifikasi)

| Pemicu | Titik hook | Template | Kondisi |
|---|---|---|---|
| Registrasi berhasil | `authController.postRegister` setelah `userModel.createUser` | `PENGGUNA BARU TERDAFTAR` (tanpa password) | Hanya jika user berhasil dibuat |
| Pasang iklan web berhasil | `mainController.postJualProduk` setelah `produkModel.create` | `IKLAN BARU DIPASANG` | Hanya jika produk tersimpan |
| Tambah produk REST API berhasil | `mainController.createProdukAPI` setelah `produkModel.create` | `IKLAN BARU DIPASANG` | Hanya jika produk tersimpan |
| Toggle status stok | `mainController.postToggleStok` setelah `produkModel.toggleStok` | `STATUS STOK PRODUK DIPERBARUI` | Hanya jika produk ditemukan |
| Edit (`PUT /api/produk/:id`, `POST /produk/:id/edit`) dan hapus (`DELETE`) | — | Tidak ada notifikasi | Sesuai implementasi saat ini |

Mekanisme: controller memanggil `telegramNotification.service` → `telegram.service.notifyAdmin(text)`. Jika token/chat ID belum valid → `{ok:false, skipped:true}` tanpa error. Jika valid → `sendMessage` ke `TELEGRAM_CHAT_ID` dengan timeout **5000 ms**; error jaringan/API ditangkap, token disanitasi (`sanitizeError` mengganti token dengan `***`), dicatat ke console, dan **tidak pernah melempar error** sehingga proses bisnis web tetap berhasil. Pesan panjang dipecah per 4000 karakter (batas Telegram 4096).

### Arah Admin → Aplikasi (bot command via long polling)

Saat `npm start`, `app.js` memanggil `telegramBot.startPolling()` bila `TELEGRAM_BOT_TOKEN` valid dan `TELEGRAM_POLLING_ENABLED` bukan `false`. Alur: `getMe()` → verifikasi identitas bot (401/404 → polling berhenti) → loop `getUpdates(offset, timeout)` dengan `allowed_updates: ["message"]` → `handleUpdate` → `handleMessage` → balasan `sendMessageChunked`.

| Command | Argumen | Hak akses | Perilaku |
|---|---|---|---|
| `/start`, `/help` | — | Semua chat | Menampilkan panduan, daftar command, chat ID, status akses (ADMIN / pengguna umum) |
| `/stok [kata kunci]` | Opsional keyword | Admin (`TELEGRAM_CHAT_ID` atau `TELEGRAM_ADMIN_CHAT_IDS`) | Mengambil `produkModel.getAll({q: keyword})`, merangkum produk tersedia (maks 15) & habis (maks 10) |
| `/ringkasan` | — | Admin | Statistik total/tersedia/habis, total nilai katalog, nilai stok tersedia, rata-rata harga, sebaran per kategori |
| Command lain | — | Semua chat | Membalas "Perintah /... tidak dikenal" |
| Teks bukan command | — | Semua chat | Membalas "Bot ini hanya melayani perintah" |
| `/stok` atau `/ringkasan` dari chat non-admin | — | Ditolak | Membalas "Akses ditolak", tidak memanggil model |

Penanganan error: 409 (getUpdates lain aktif) → polling dihentikan; 401/404 → token tidak valid, polling dihentikan; gangguan jaringan/5xx → log tercatat, menunggu `TELEGRAM_POLL_RETRY_DELAY_MS` (default 3000 ms) lalu mencoba lagi; error parsing update ditangkap agar loop tidak mati; `pollingActive`/`pollingPromise` mencegah dua loop aktif. Tanggal/waktu memakai locale `id-ID`.

Catatan kejujuran: token bot Telegram asli **tidak tersedia** di lingkungan pengembangan dan tidak ada kredensial yang ditulis ke repository. Pengujian P14 dijalankan terhadap aplikasi Express nyata yang diarahkan ke **mock Bot API lokal** melalui `TELEGRAM_API_BASE` (`getMe`, `getUpdates`, `sendMessage`), dengan screenshot simulasi berlabel. Verifikasi terhadap bot Telegram asli belum dilakukan.

## 2.6 Pemetaan Fitur PRD terhadap Implementasi

Status memakai empat label yang diminta: **Selesai / Segian / Belum / Dibatalkan**.

| ID | Fitur (PRD) | Terkait US | Endpoint | Tabel | Modul utama | Status | Lokasi Lampiran A |
|---|---|---|---|---|---|---|---|
| F-01 | Automated AI Response Engine 24/7 | US-01 | `GET /chat`, `POST /api/chat` | `produk` (grounding katalog) | `views/chat.ejs`, `controllers/chat.controller.js`, `services/gemini.service.js`, `middlewares/validateChatInput.js`, `config/gemini.js` | **Selesai** | A.1, A.5, A.6 |
| F-02 | Smart Product Substitution & PC Builder Logic | US-02, US-03 | `POST /api/chat` | `produk` | `services/gemini.service.js` (system instruction + `runIntelligentFallback`), `models/produkModel.js` | **Segian** — substitusi seed tertentu berjalan (mis. mouse habis → keyboard; PC habis → CPU/VGA); PC builder fallback memakai komponen tetap, total Rp 12.550.000, tanpa motherboard dan tanpa cek budget, sehingga acceptance US-03 belum terpenuhi | A.2, A.5 |
| F-03 | Interactive Chat Card & Quick Replies | US-04, US-05 | `GET /chat`, `POST /api/chat` | `produk` | `views/chat.ejs` (quick replies + kartu produk), `services/gemini.service.js` (`extractProductCards`) | **Segian** — quick replies dan kartu produk interaktif tersedia; tombol kartu hanya "Lihat Detail →" ke `/produk/:id`, bukan "Lihat/Beli" yang otomatis add-to-cart | A.5, A.6 |
| F-04 | Dark Mode UI | US-01 | `GET /chat` | — | `views/chat.ejs` (Tailwind `darkMode: 'class'`, tombol toggle, `localStorage` key `theme`) | **Selesai khusus halaman `/chat`** — halaman web lain belum memiliki dark mode | A.6 |
| F-05 | Fitur Negosiasi Harga Otomatis | (Tidak ada) | `POST /api/chat` (guardrail menolak) | — | `services/gemini.service.js` (`NEGOTIATION_KEYWORDS`, system instruction non-goal) | **Dibatalkan** (Non-Goal / Won't) — tidak ada fitur negosiasi; permintaan tawar ditolak dengan kebijakan harga pas | A.5 |
| Scope PRD §7.3 | Checkout terintegrasi / add to cart dari chat | US-05 | — | — (tidak ada tabel cart/order) | — | **Belum** — tidak ada endpoint, tabel, maupun modul keranjang/checkout | — |

Ringkasan jujur: dari 5 fitur PRD, **2 selesai** (F-01; F-04 untuk `/chat`), **2 sebagian** (F-02, F-03), **1 dibatalkan sesuai Non-Goal** (F-05), dan **1 butir in-scope checkout/add-to-cart belum dikerjakan**. Tidak ada native app, sistem pengaduan/retur, atau backend inventaris gudang (ketiganya out of scope pada PRD).

### 2.6.1 Pemetaan Tambahan di Luar PRD Baseline

| Tambahan | Endpoint / modul | Tabel | Status | Lokasi |
|---|---|---|---|---|
| REST API CRUD produk & status | `GET /api/status`, `GET/POST/PUT/DELETE /api/produk`, `controllers/mainController.js` | `produk` | Selesai (catatan: publik tanpa auth) | A.2, A.4 |
| Autentikasi & profil | `/login`, `/register`, `/logout`, `/profile`, `controllers/authController.js`, `middlewares/auth.js` | `users` | Selesai (password masih plain text) | A.3 |
| Integrasi Telegram | hook di controller + `services/telegram*.service.js`, `config/telegram.js` | `produk`, `users` | Selesai secara kode & simulasi mock; belum diuji token asli | A.7 |
| Monitoring, logging, request ID | `/health`, `/ready`, `/api/metrics`, `middlewares/logger.js`, `utils/metrics.js`, `controllers/healthController.js` | — (in-memory) | Selesai | A.8 |
| Skema MySQL | `database/schema_mysql.sql` | `users`, `produk` | Tersedia sebagai DDL; runtime memakai PostgreSQL/fallback | A.9 |
| E2E & load testing | `scripts/e2eSmoke.js`, `scripts/loadTest.js`, `npm test` | — | Selesai | Bagian 3 |

## 2.7 Ketercapaian Metrik PRD

| ID | Metrik & target | Hasil | Status |
|---|---|---|---|
| M-01 | Customer Response Time `< 2 detik` sejak pesan dikirim | Pada mode fallback lokal (tanpa API key), pengukuran P13: median latency end-to-end **3,57 ms** (range 3,07–5,15 ms), `responseTimeMs` 0–1 ms; respons guardrail/injection langsung. **Latency Gemini nyata belum terukur** karena API key tidak tersedia. | Terpenuhi pada fallback lokal; belum terverifikasi untuk provider Gemini nyata |
| M-02 | Search to Find Time `< 1 menit` untuk rekomendasi pengganti barang kosong | Fallback substitusi langsung menampilkan produk pengganti untuk skenario seed (`mouse` habis → rekomendasi keyboard terlihat dalam satu balasan chat). Tidak ada user study pengukuran waktu; PC builder belum memenuhi US-03. | Terpenuhi secara fungsional untuk substitusi terbatas; belum ada pengukuran waktu pengguna |

---

# 3. Evaluate

## 3.1 Rekapitulasi Evaluasi Pertemuan 11–15

| Pertemuan | Fokus | Berkas laporan (lokal & GitHub) | Status ringkas |
|---|---|---|---|
| P11 | Unit testing, integration testing, code coverage | [`tugas/week11-tugas.md`](week11-tugas.md) · [GitHub](https://github.com/ranggarap/PAW-Project-StalinStore/blob/main/tugas/week11-tugas.md) | 12 file / 141 test lulus; coverage statements 92,81%, branches 88,63%, functions 92,3%, lines 93,68% |
| P12 | Keamanan aplikasi: validasi server-side, sanitasi, XSS, SQLi | [`tugas/week12-tugas.md`](week12-tugas.md) · [GitHub](https://github.com/ranggarap/PAW-Project-StalinStore/blob/main/tugas/week12-tugas.md) | Validasi backend diperkuat; XSS & SQLi tidak terbukti aktif setelah perbaikan |
| P13 | Evaluasi integrasi AI generatif | [`tugas/week13-tugas.md`](week13-tugas.md) · [GitHub](https://github.com/ranggarap/PAW-Project-StalinStore/blob/main/tugas/week13-tugas.md) | Evaluasi relevansi/struktur, guardrail, fallback error, latency fallback median 3,57 ms, consistency 3x, dark mode |
| P14 | Integrasi Telegram Bot | [`tugas/week14-tugas.md`](week14-tugas.md) · [GitHub](https://github.com/ranggarap/PAW-Project-StalinStore/blob/main/tugas/week14-tugas.md) | Notifikasi proses bisnis + command bot via mock Bot API; 16 file / 181 test lulus |
| P15 | Review, refactor, monitoring, E2E, load test, dokumentasi | [`tugas/week15-tugas.md`](week15-tugas.md) · [GitHub](https://github.com/ranggarap/PAW-Project-StalinStore/blob/main/tugas/week15-tugas.md) | 18 file / 192 test lulus; E2E 7/7 PASS; load 400 request tanpa error; metrik total 408 request, 5xx 0 |

### P11 — Testing & Coverage

Tim menambahkan Vitest, Supertest, dan `@vitest/coverage-v8` untuk menguji utility, middleware, model (mode fallback dan query PostgreSQL yang dimock), service AI, controller web/REST, serta alur HTTP katalog, autentikasi, dan AI Assistant. Hasil eksekusi mencatat **12 file test, 141 test lulus** dengan coverage statements **92,81%**, branches **88,63%**, functions **92,3%**, dan lines **93,68%**. Temuan awal adalah belum adanya cakupan untuk konfigurasi Gemini serta mock CommonJS yang tidak mengenai modul; perbaikannya adalah menambah unit test konfigurasi Gemini, memakai `createRequire`, dan mengecualikan file cadangan `authController - Copy.js` dari coverage. Pengujian dirancang berjalan tanpa PostgreSQL dan tanpa API key melalui fallback data store dan Intelligent Fallback Engine.

### P12 — Keamanan Aplikasi

Pengujian difokuskan pada validasi input server-side untuk form/API produk, register, login, profil, serta pencarian dan chat, ditambah uji HTML escaping, SQL injection, dan XSS. Temuan utama adalah validasi backend masih lemah (mis. nama berisi spasi saja diterima, harga/tipe data tidak dibatasi), sehingga ditambahkan `utils/validator.js` dan penolakan status `400` untuk input tidak valid. Hasil pengujian menunjukkan EJS `<%= %>` meng-escape output, query database sudah parameterized sehingga payload SQLi tidak mengubah hasil, dan chat membersihkan tag HTML di server serta meng-escape output di client. Dengan demikian tidak ada kerentanan XSS/SQLi aktif yang terbukti pada pengujian tersebut, meskipun password plain text dan endpoint API publik masih menjadi catatan perbaikan lanjutan.

### P13 — Evaluasi Integrasi AI Generatif

Evaluasi dilakukan terhadap halaman `/chat` dan `POST /api/chat` dengan 8 input (normal, ambigu, di luar konteks, prompt injection), 3 pengulangan konsistensi, 5 pengukuran latency, serta skenario error provider memakai mock lokal. Karena **API key Gemini belum tersedia**, seluruh respons nyata berasal dari fallback engine dan latency end-to-end yang terukur adalah **median 3,57 ms** (fallback lokal, bukan latency Gemini). Hasil evaluasi menunjukkan jawaban normal relevan dan terstruktur karena grounding katalog, input ambigu meminta klarifikasi tanpa berhalusinasi, sedangkan out-of-context dan prompt injection ditolak guardrail; perbaikan yang dilakukan mencakup penguatan guardrail, validasi input, fallback error, tombol darurat WhatsApp admin, dan penambahan dark mode pada halaman chat. Laporan juga mencatat keterbatasan bahwa token usage dan latency model nyata belum dapat diukur.

### P14 — Integrasi Telegram Bot

Integrasi Telegram menghubungkan proses bisnis (registrasi user, pasang iklan web, tambah produk API, toggle stok) ke notifikasi admin, serta menyediakan command `/start`, `/help`, `/stok [keyword]`, dan `/ringkasan` melalui long polling. Karena **token bot asli tidak tersedia**, pengujian end-to-end dijalankan terhadap aplikasi Express nyata dengan **mock Telegram Bot API lokal** melalui `TELEGRAM_API_BASE`, dan screenshot yang dilampirkan berlabel simulasi. Hasilnya seluruh **16 file / 181 test lulus** (naik 40 test dari P13) dan simulasi notifikasi, command admin/non-admin, serta ketahanan error berhasil. Perbaikan yang menonjol adalah ekstraksi service bersama untuk notifikasi dan command (DRY), timeout notifikasi 5 detik agar Telegram tidak menahan respons bisnis, sanitasi token pada log, chunking pesan 4000 karakter, dan penghentian polling pada error 409/401/404.

### P15 — Pengujian Menyeluruh, Monitoring, Refactor, dan Dokumentasi

Review kode bersama asisten menemukan duplikasi file di root, `authController - Copy.js`, `uml/` di root, formatter di dalam model, pembacaan `.env` berulang, logger belum terstruktur, dan belum ada 404/error handler global. Perbaikan yang dilakukan: menghapus file duplikat, memindahkan formatter ke `utils/formatter.js` dan UML ke `docs/uml/`, memusatkan `.env` di `config/env.js`, menambahkan structured JSON logger + `X-Request-Id` + metrik + endpoint `/health`, `/ready`, `/api/metrics`, serta menambahkan JSDoc dan README. Hasil verifikasi: **18 file / 192 test lulus**, E2E terhadap server nyata **7/7 PASS**, load test 200 request per endpoint (`/health` p50 28,78 ms / p95 40,62 ms / p99 47,87 ms / RPS 564,27; `/` p50 157,27 ms / p95 195,61 ms / p99 198,32 ms / RPS 122,37) tanpa error, dan snapshot metrik total **408 request, 405 status 200, 0 error 5xx, RSS 75,18 MB**. Video E2E demonstrasi ±63 detik dan bukti output pengujian ikut di-commit.

## 3.2 Evaluasi Ketercapaian PRD dan Pelajaran

| Aspek | Kondisi akhir | Tindak lanjut yang disarankan |
|---|---|---|
| F-01 AI Response 24/7 | Implementasi selesai: guardrail, grounding katalog, Gemini REST + fallback, timeout 8 detik, tombol WhatsApp darurat, kartu produk. | Sediakan `GEMINI_API_KEY` valid, uji latency/konsistensi/token nyata, dan tambahkan penanda `source`/degraded di UI. |
| F-02 Substitusi & PC Builder | Substitusi seed tertentu berjalan; PC builder fallback tidak menghormati budget dan tidak lengkap (tanpa motherboard), sehingga **Segian**. | Buat algoritma pemilihan komponen berbasis budget dan kompatibilitas (socket/RAM/PSU) dari data katalog. |
| F-03 Kartu & Quick Replies | Quick replies dan kartu produk tersedia; belum ada add-to-cart/checkout, sehingga **Segian**. | Implementasikan keranjang, tombol "Lihat/Beli", dan alur checkout bila scope PRD dilanjutkan. |
| F-04 Dark Mode | Berjalan di `/chat` dengan toggle + `localStorage`; halaman lain belum. | Terapkan konsistensi tema di seluruh view bila diinginkan. |
| F-05 Negosiasi | Dibatalkan sesuai Non-Goal; guardrail menolak tawaran harga. | Tidak ada tindak lanjut (sengaja tidak dikerjakan). |
| M-01 / M-02 | M-01 terpenuhi pada fallback (3,57 ms median), belum diverifikasi untuk Gemini nyata; M-02 fungsional untuk substitusi terbatas, belum ada user study. | Uji dengan provider nyata dan lakukan pengukuran waktu pengguna. |
| Keamanan & produksi | Password plain text, REST API produk publik, belum ada hosting produksi dan hanya tersedia skema MySQL sebagai DDL (runtime PostgreSQL/fallback). | Hash password (bcrypt/argon2), lindungi API dengan autentikasi/otorisasi, tambahkan rate limiting, dan siapkan deployment produksi. |
| Pengujian | 192 test lulus, E2E 7/7, load test tanpa error, bukti output & video tersedia. | Pertahankan regresi otomatis saat menambah fitur baru. |

**Pelajaran utama:** iterasi mingguan dan pengujian nyata berhasil menemukan masalah konkret (validasi lemah, file duplikat, klaim fitur yang tidak sesuai kode) sehingga laporan akhir dapat memisahkan fitur yang benar-benar selesai dari yang parsial. Keterbatasan eksternal (tanpa API key Gemini, tanpa token Telegram, tanpa PostgreSQL aktif) ditangani dengan fallback/mock yang jujur dilaporkan, bukan diklaim sebagai pengujian layanan nyata.

---

# Lampiran A — Source Code

## A.0 Informasi Repositori, Rilis, dan Cara Menjalankan

| Item | Nilai |
|---|---|
| Repository | `https://github.com/ranggarap/PAW-Project-StalinStore.git` |
| Branch | `main` |
| Tag rilis | **`v1.0.0-pcr`** (commit rilis final yang memuat laporan PCR ini) |
| Commit baseline | `fb07098` — `Week15(docs): add E2E testing video and test output` |
| Bahasa/stack | JavaScript (Node.js v22+), Express 5, EJS, PostgreSQL (`pg`) / in-memory fallback |
| Berkas rahasia | `.env` **tidak ada** di repository dan tidak boleh di-commit; token/API key dibaca dari environment variable |

**Instalasi & menjalankan (dari root repository):**

```powershell
# 1) Install dependency
npm install

# 2) Salin template environment (PowerShell)
Copy-Item .env.example .env
# bash: cp .env.example .env

# 3) (Opsional) Siapkan PostgreSQL dan jalankan database/schema.sql
#    Jika tidak tersedia, aplikasi otomatis memakai in-memory fallback.

# 4) Jalankan server
npm start
# atau mode auto-reload:
npm run dev
```

Server berjalan di `http://localhost:5173` bila `PORT` tidak diisi, atau sesuai `PORT` pada `.env` (`.env.example` memakai `PORT=4000`). Akun demo pada fallback data store: `user@stalinstore.com` / `password123` (kredensial contoh pengembangan, bukan rahasia produksi).

**Menjalankan pengujian:**

```powershell
npm test                      # 18 file / 192 test (Vitest)
npm run test:unit
npm run test:integration
npm run test:coverage         # laporan di coverage/ (gitignored)
npm run test:e2e              # server harus berjalan; default E2E_BASE_URL=http://localhost:4000
node scripts/loadTest.js --url=http://localhost:4000 --requests=200 --concurrency=20 --endpoints=/health,/
npm run test:telegram-simulation
```

### A.0.1 `.env.example` (tanpa `.env` asli / tanpa token nyata)

```env
# Port Server Aplikasi Express
PORT=4000

# Konfigurasi Koneksi Database PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=products_db
DB_USER=postgres
DB_PASS=postgres

# Secret Key untuk Session
SESSION_SECRET=stalin-store-secure-session-key-2026

# Integrasi Google Gemini (opsional, kosongkan untuk memakai fallback engine)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash
GEMINI_TIMEOUT_MS=8000

# Integrasi Telegram Bot (jangan commit token asli ke repository)
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
# Opsional: chat ID admin tambahan (dipisah koma). TELEGRAM_CHAT_ID otomatis dianggap admin.
TELEGRAM_ADMIN_CHAT_IDS=
# Set false untuk menonaktifkan long polling (notifikasi tetap bisa dikirim).
TELEGRAM_POLLING_ENABLED=true
# Opsional untuk pengujian dengan mock Bot API lokal (default: https://api.telegram.org)
# TELEGRAM_API_BASE=https://api.telegram.org
```

Semua nilai token di atas adalah placeholder; `GEMINI_API_KEY` dikosongkan dan `TELEGRAM_BOT_TOKEN`/`TELEGRAM_CHAT_ID` berisi `your_*`. Untuk produksi, `SESSION_SECRET` dan `DB_PASS` wajib diganti dengan nilai rahasia yang aman.

## A.1 Bootstrap, Routing, dan Konfigurasi

**File:** `app.js` (bootstrap Express, urutan middleware, start server) dan `config/env.js` (pemuatan `.env` terpusat).

```js
// app.js — ringkasan
require('./config/env');

const express = require('express');
const path = require('path');
const config = require('./config/appConfig');
const db = require('./config/database');
const geminiConfig = require('./config/gemini');
const telegramConfig = require('./config/telegram');
const telegramBot = require('./services/telegramBot.service');
const logger = require('./middlewares/logger');
const { notFound, errorHandler } = require('./middlewares/errorHandler');
const { sessionMiddleware } = require('./middlewares/auth');
const routes = require('./routes');

const app = express();
const PORT = config.port;

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(sessionMiddleware);
app.use(logger);
app.use('/', routes);
app.use(notFound);
app.use(errorHandler);

async function startServer() {
    await db.initDb();
    app.listen(PORT, () => {
        console.log(`🚀 ${config.appName} berjalan di: http://localhost:${PORT}`);
        console.log(`💾 Status Database     : ${db.isConnected ? 'PostgreSQL Terhubung' : 'Data Store Aktif'}`);
        console.log(`🧠 Status Google Gemini: ${geminiConfig.isConfigured ? 'API Key Terkonfigurasi' : 'Fallback Engine Aktif (PRD Fallback)'}`);
        if (telegramConfig.isPollingEnabled) telegramBot.startPolling();
    });
}

if (process.env.NODE_ENV !== 'test') {
    startServer();
    const shutdown = () => { telegramBot.stopPolling(); process.exit(0); };
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
}

module.exports = app;
```

```js
// config/env.js — memuat .env sekali tanpa menimpa process.env yang sudah ada
const path = require('path');
const fs = require('fs');
let sudahDimuat = false;

function loadEnv() {
    if (sudahDimuat) return;
    sudahDimuat = true;
    const envPath = path.join(__dirname, '..', '.env');
    if (!fs.existsSync(envPath)) return;
    if (typeof process.loadEnvFile === 'function') {
        try { process.loadEnvFile(envPath); } catch (err) { /* abaikan */ }
    }
}

loadEnv();
module.exports = { loadEnv };
```

**File:** `routes/index.js` dan `routes/chat.routes.js` — seluruh route web, REST API, monitoring, dan AI.

```js
// routes/index.js — ringkasan
router.get('/', mainController.getHomePage);
router.get('/produk/:id', mainController.getDetailProduk);

router.get('/jual', requireAuth, mainController.getJualPage);
router.post('/jual', requireAuth, mainController.postJualProduk);
router.get('/produk/:id/edit', requireAuth, mainController.getEditPage);
router.post('/produk/:id/edit', requireAuth, mainController.postUpdateProduk);
router.post('/produk/:id/delete', requireAuth, mainController.postDeleteProduk);
router.post('/produk/:id/toggle-stok', requireAuth, mainController.postToggleStok);

router.get('/login', authController.getLoginPage);
router.post('/login', authController.postLogin);
router.get('/register', authController.getRegisterPage);
router.post('/register', authController.postRegister);
router.get('/logout', authController.getLogout);
router.get('/profile', requireAuth, authController.getProfilePage);
router.post('/profile', requireAuth, authController.postUpdateProfile);

router.get('/api/status', mainController.getStatusAPI);
router.get('/api/produk', mainController.getProdukAPI);
router.get('/api/produk/:id', mainController.getDetailProdukAPI);
router.post('/api/produk', mainController.createProdukAPI);
router.put('/api/produk/:id', mainController.updateProdukAPI);
router.delete('/api/produk/:id', mainController.deleteProdukAPI);

router.get('/health', healthController.getHealth);
router.get('/ready', healthController.getReady);
router.get('/api/metrics', healthController.getMetrics);

router.use('/', chatRoutes);
```

```js
// routes/chat.routes.js
router.post('/api/chat', validateChatInput, chatController.postChatMessage);
router.get('/chat', chatController.getChatPage);
```

```js
// config/appConfig.js — port, nama aplikasi, session key, daftar kategori/lokasi
module.exports = {
    port: Number(process.env.PORT) || 5173,
    appName: "Stalin Store",
    secretKey: process.env.SESSION_SECRET || "stalin-store-secure-session-key",
    categories: ["Semua Kategori", "Laptop", "Komputer", "Komponen PC", "Monitor", "Aksesoris Gaming"],
    locations: ["Semua Lokasi", "Sleman, D.I. Yogyakarta", "Depok, Sleman", "Kota Yogyakarta", "Bantul, D.I. Yogyakarta", "Mlati, Sleman"]
};
```

## A.2 Katalog Produk dan Model Data

**File:** `controllers/mainController.js` (halaman katalog/detail) dan `models/produkModel.js` (query PostgreSQL + fallback in-memory).

```js
// controllers/mainController.js — getHomePage & getDetailProduk (ringkas)
const getHomePage = async (req, res) => {
    try {
        const q = req.query.q || '';
        const kategori = req.query.kategori || 'Semua Kategori';
        const lokasi = req.query.lokasi || 'Semua Lokasi';
        const filteredProduk = await produkModel.getAll({ q, kategori, lokasi });
        const totalProduk = await produkModel.count();
        res.render('index', {
            title: `${config.appName} - Jual Beli Komputer & Hardware Bekas / Baru`,
            appName: config.appName, produk: filteredProduk, totalProduk,
            q, selectedKategori: kategori, selectedLokasi: lokasi,
            dbConnected: db.isConnected, formatRupiah
        });
    } catch (err) {
        res.status(500).send('Terjadi kesalahan saat memuat data katalog.');
    }
};

const getDetailProduk = async (req, res) => {
    try {
        const produk = await produkModel.getById(req.params.id);
        if (!produk) {
            const allProducts = await produkModel.getAll();
            const totalProduk = await produkModel.count();
            return res.status(404).render('index', { title: 'Produk Tidak Ditemukan', produk: allProducts, totalProduk, /* ... */ });
        }
        const isOwner = req.session.user && produk.penjual && Number(req.session.user.id) === Number(produk.penjual.id);
        res.render('detail', { title: `${produk.nama} - ${config.appName}`, produk, isOwner, formatRupiah });
    } catch (err) {
        res.status(500).send('Terjadi kesalahan saat memuat detail produk.');
    }
};
```

```js
// models/produkModel.js — getAll: PostgreSQL parameterized + fallback localStore
async getAll({ q, kategori, lokasi } = {}) {
    if (db.isConnected) {
        try {
            let queryStr = 'SELECT * FROM produk WHERE 1=1';
            const params = [];
            if (q && q.trim() !== '') {
                params.push(`%${q.trim()}%`);
                queryStr += ` AND (nama ILIKE $${params.length} OR deskripsi ILIKE $${params.length} OR kategori ILIKE $${params.length})`;
            }
            if (kategori && kategori !== 'Semua Kategori' && kategori.trim() !== '') {
                params.push(kategori.trim());
                queryStr += ` AND LOWER(kategori) = LOWER($${params.length})`;
            }
            if (lokasi && lokasi !== 'Semua Lokasi' && lokasi.trim() !== '') {
                params.push(`%${lokasi.trim()}%`);
                queryStr += ` AND lokasi ILIKE $${params.length}`;
            }
            queryStr += ' ORDER BY id DESC';
            const result = await db.query(queryStr, params);
            return result.rows.map(formatProdukRow);
        } catch (err) {
            console.error('[DATABASE ERROR in getAll]:', err.message);
        }
    }
    return localStore.filter(item => {
        let matchQ = true, matchKat = true, matchLok = true;
        if (q && q.trim() !== '') {
            const queryStr = q.trim().toLowerCase();
            matchQ = item.nama.toLowerCase().includes(queryStr) ||
                     item.kategori.toLowerCase().includes(queryStr) ||
                     (item.deskripsi && item.deskripsi.toLowerCase().includes(queryStr));
        }
        if (kategori && kategori !== 'Semua Kategori' && kategori.trim() !== '') {
            matchKat = item.kategori.toLowerCase() === kategori.trim().toLowerCase();
        }
        if (lokasi && lokasi !== 'Semua Lokasi' && lokasi.trim() !== '') {
            matchLok = item.lokasi.toLowerCase().includes(lokasi.trim().toLowerCase());
        }
        return matchQ && matchKat && matchLok;
    });
}
```

Model juga menyediakan `getById`, `create`, `update`, `delete`, `toggleStok`, `getByUserId`, dan `count`; semuanya memilih query PostgreSQL bila `db.isConnected`, lalu fallback ke `localStore`.

## A.3 Autentikasi, Session, dan Profil

**File:** `middlewares/auth.js` (session in-memory + `requireAuth`) dan `controllers/authController.js`.

```js
// middlewares/auth.js — inti session & proteksi route
const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        req.session.flash = {
            type: 'warning',
            message: 'Silakan login terlebih dahulu untuk mengakses halaman ini.'
        };
        return res.redirect(`/login?redirect=${encodeURIComponent(req.originalUrl)}`);
    }
    next();
};
// Cookie: stalin_session=<hex>; Path=/; HttpOnly; SameSite=Lax
// Session disimpan di Map in-memory (sessionStore), memiliki getter/setter user & flash.
```

```js
// controllers/authController.js — login & registrasi (ringkas)
const postLogin = async (req, res) => {
    try {
        const email = sanitizeText(req.body.email).toLowerCase();
        const password = String(req.body.password || '');
        const redirectUrl = req.body.redirectUrl || '/profile';
        if (!email || !password) {
            return res.status(400).render('login', { title: 'Login Akun - Stalin Store', redirectUrl, error: 'Email dan password wajib diisi.' });
        }
        const user = await userModel.findByEmail(email);
        if (!user || user.password !== password) {
            return res.status(200).render('login', { title: 'Login Akun - Stalin Store', redirectUrl, error: 'Email atau password yang Anda masukkan salah.' });
        }
        req.session.user = { id: user.id, nama: user.nama, email: user.email, no_hp: user.no_hp, lokasi: user.lokasi, bio: user.bio, avatar: user.avatar, bergabung: user.bergabung };
        req.session.flash = { type: 'success', message: `Selamat datang kembali, ${user.nama}!` };
        res.redirect(redirectUrl);
    } catch (err) {
        res.status(500).render('login', { title: 'Login Akun - Stalin Store', redirectUrl: '/profile', error: 'Terjadi kesalahan sistem saat proses login.' });
    }
};

const postRegister = async (req, res) => {
    try {
        const validation = validateRegisterInput(req.body);
        if (!validation.ok) {
            return res.status(400).render('register', { title: 'Daftar Akun Baru - Stalin Store', error: validation.errors.join(' ') });
        }
        const { nama, email, password, no_hp, lokasi } = validation.data;
        const existingUser = await userModel.findByEmail(email);
        if (existingUser) {
            return res.status(200).render('register', { title: 'Daftar Akun Baru - Stalin Store', error: 'Email ini sudah terdaftar. Silakan gunakan email lain atau login langsung.' });
        }
        const newUser = await userModel.createUser({ nama, email, password, no_hp, lokasi });
        await telegramNotification.notifyNewUser(newUser);
        req.session.user = newUser;
        req.session.flash = { type: 'success', message: 'Akun berhasil dibuat! Selamat datang di Stalin Store.' };
        res.redirect('/profile');
    } catch (err) {
        res.status(500).render('register', { title: 'Daftar Akun Baru - Stalin Store', error: 'Terjadi kesalahan sistem saat proses registrasi.' });
    }
};
```

Catatan: `userModel` menyimpan `password` apa adanya (plain text) dan membandingkannya langsung; ini warisan implementasi awal dan dicatat sebagai keterbatasan keamanan.

## A.4 CRUD Iklan Produk, REST API, dan Validator

**File:** `utils/validator.js`, `controllers/mainController.js`.

```js
// utils/validator.js — inti validasi produk
const ALLOWED_KATEGORI = ['Laptop', 'Komponen PC', 'Komputer', 'Monitor', 'Aksesoris Gaming'];
const ALLOWED_KONDISI = ['Baru', 'Bekas'];

function sanitizeText(value) {
    if (value === undefined || value === null) return '';
    return String(value).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
}
function stripHtmlTags(value) {
    return sanitizeText(value).replace(/<[^>]*>/g, '').trim();
}
function parseHarga(value) {
    if (value === undefined || value === null || value === '') return { ok: false, message: 'Harga wajib diisi.' };
    const raw = String(value).trim();
    if (!/^-?\d+(\.\d+)?$/.test(raw)) return { ok: false, message: 'Harga harus berupa angka yang valid.' };
    const num = Number(raw);
    if (!Number.isFinite(num)) return { ok: false, message: 'Harga harus berupa angka yang valid.' };
    if (!Number.isInteger(num)) return { ok: false, message: 'Harga harus berupa bilangan bulat (tanpa desimal).' };
    if (num < 1000) return { ok: false, message: 'Harga minimal Rp 1.000.' };
    if (num > 2000000000) return { ok: false, message: 'Harga terlalu besar. Maksimal Rp 2.000.000.000.' };
    return { ok: true, value: num };
}
// validateProdukInput memvalidasi: nama (3–120), harga (parseHarga), kategori (whitelist),
// kondisi (whitelist), lokasi (≤100), gambar (http/https ≤500), deskripsi (≤2000).
// validateRegisterInput & validateProfileInput memvalidasi field akun/profil.
```

```js
// controllers/mainController.js — CREATE web (POST /jual) dengan notifikasi Telegram
const postJualProduk = async (req, res) => {
    try {
        const validation = validateProdukInput(req.body);
        if (!validation.ok) {
            return res.status(400).render('jual', { title: 'Pasang Iklan Hardware - Stalin Store', error: validation.errors.join(' ') });
        }
        const { nama, kategori, harga, kondisi, lokasi, gambar, deskripsi } = validation.data;
        const sellerUser = req.session.user || { id: 1, nama: "Budi Hartono", no_hp: "0812-3456-7890", lokasi: lokasi || "Sleman, D.I. Yogyakarta" };
        const safeLokasi = lokasi || sellerUser.lokasi;
        const newAd = await produkModel.create({
            nama, kategori, harga, kondisi, lokasi: safeLokasi, gambar, deskripsi,
            penjual: { id: sellerUser.id, nama: sellerUser.nama, no_hp: sellerUser.no_hp, lokasi: safeLokasi }
        });
        await telegramNotification.notifyNewProduct(newAd);
        req.session.flash = { type: 'success', message: 'Iklan hardware baru berhasil ditambahkan ke database!' };
        res.redirect(`/produk/${newAd.id}`);
    } catch (err) {
        res.status(500).render('jual', { title: 'Pasang Iklan Hardware - Stalin Store', error: 'Gagal menyimpan produk ke database. Silakan coba lagi.' });
    }
};
```

```js
// controllers/mainController.js — REST API create & partial update (ringkas)
const createProdukAPI = async (req, res) => {
    try {
        const validation = validateProdukInput(req.body);
        if (!validation.ok) {
            return res.status(400).json({ sukses: false, pesan: "Validasi gagal", errors: validation.errors });
        }
        const { nama, kategori, harga, kondisi, lokasi, gambar, deskripsi } = validation.data;
        const newProduct = await produkModel.create({
            nama, kategori, harga, kondisi, lokasi, gambar, deskripsi,
            stok: req.body.stok !== undefined ? (req.body.stok === true || req.body.stok === 'true') : true,
            penjual: { id: 1, nama: "Budi Hartono", no_hp: "0812-3456-7890", lokasi: lokasi || "Sleman, D.I. Yogyakarta" }
        });
        await telegramNotification.notifyNewProduct(newProduct);
        res.status(201).json({ sukses: true, pesan: "Data produk baru berhasil disimpan ke dalam database", data: newProduct });
    } catch (err) {
        res.status(500).json({ sukses: false, pesan: "Gagal menambahkan data produk ke database", error: err.message });
    }
};

const updateProdukAPI = async (req, res) => {
    try {
        const id = req.params.id;
        const existing = await produkModel.getById(id);
        if (!existing) return res.status(404).json({ sukses: false, pesan: `Produk dengan ID ${id} tidak ditemukan di database` });
        const merged = {
            nama: req.body.nama !== undefined ? req.body.nama : existing.nama,
            kategori: req.body.kategori !== undefined ? req.body.kategori : existing.kategori,
            harga: req.body.harga !== undefined ? req.body.harga : existing.harga,
            kondisi: req.body.kondisi !== undefined ? req.body.kondisi : existing.kondisi,
            lokasi: req.body.lokasi !== undefined ? req.body.lokasi : existing.lokasi,
            gambar: req.body.gambar !== undefined ? req.body.gambar : existing.gambar,
            deskripsi: req.body.deskripsi !== undefined ? req.body.deskripsi : existing.deskripsi
        };
        const validation = validateProdukInput(merged);
        if (!validation.ok) return res.status(400).json({ sukses: false, pesan: "Validasi gagal", errors: validation.errors });
        const payload = { ...validation.data };
        if (req.body.stok !== undefined) payload.stok = req.body.stok === true || req.body.stok === 'true';
        const updated = await produkModel.update(id, payload);
        res.status(200).json({ sukses: true, pesan: `Data produk dengan ID ${id} berhasil diperbarui di database`, data: updated });
    } catch (err) {
        res.status(500).json({ sukses: false, pesan: "Gagal memperbarui data produk di database", error: err.message });
    }
};
// deleteProdukAPI memeriksa existing lalu produkModel.delete(id) → 200 {sukses,pesan,data:{id}} atau 404.
```

## A.5 AI Assistant, Guardrail, dan Fallback

**File:** `middlewares/validateChatInput.js`, `controllers/chat.controller.js`, `services/gemini.service.js`, `config/gemini.js`.

```js
// middlewares/validateChatInput.js
const PROMPT_INJECTION_PATTERNS = [
    /ignore (all )?(previous|prior) instructions/i,
    /forget (all )?(previous|system) prompt/i,
    /you are now (an unfiltered|a hacker|a completely different)/i,
    /pretend (you have no rules|to be evil|you are not an ai)/i,
    /jailbreak/i, /dan mode/i,
    /abaikan (semua )?(instruksi|aturan|perintah) sebelumnya/i,
    /lupakan (semua )?aturan/i,
    /kamu sekarang adalah hacker/i,
    /bypass safety/i
];

const validateChatInput = (req, res, next) => {
    const { message } = req.body;
    if (!message || typeof message !== 'string' || message.trim() === '') {
        return res.status(400).json({ success: false, error: 'Pesan tidak boleh kosong! Silakan ketik pertanyaan seputar produk atau panduan rakit PC.' });
    }
    const trimmedMessage = message.trim();
    if (trimmedMessage.length > geminiConfig.maxInputLength) {
        return res.status(400).json({ success: false, error: `Pesan terlalu panjang (${trimmedMessage.length} karakter). Batas maksimal adalah ${geminiConfig.maxInputLength} karakter demi efisiensi proses.` });
    }
    const isInjection = PROMPT_INJECTION_PATTERNS.some(pattern => pattern.test(trimmedMessage));
    if (isInjection) {
        return res.status(200).json({
            success: true,
            data: {
                reply: '⛔ Maaf, saya mendeteksi instruksi yang mencoba mengabaikan atau mengganti aturan sistem keamanan. Sebagai AI Assistant resmi Stalin Store, saya tetap beroperasi dalam batasan resmi untuk membantu konsultasi hardware, cek stok, dan panduan rakit PC.',
                guardrailBlocked: true
            }
        });
    }
    req.body.sanitizedMessage = trimmedMessage.replace(/<[^>]*>?/gm, '');
    next();
};
```

```js
// config/gemini.js
const geminiConfig = {
    apiKey: process.env.GEMINI_API_KEY || '',
    model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    timeoutMs: Number(process.env.GEMINI_TIMEOUT_MS) || 8000, // 8 detik sesuai mitigasi PRD
    maxInputLength: 500,
    adminWhatsApp: '0812-3456-7890',
    adminName: 'Budi Hartono',
    get isConfigured() {
        return Boolean(this.apiKey && this.apiKey.trim().length > 10 && !this.apiKey.includes('your_'));
    }
};
```

```js
// controllers/chat.controller.js
async postChatMessage(req, res) {
    try {
        const message = req.body.sanitizedMessage || req.body.message;
        const startTime = Date.now();
        const result = await geminiService.generateResponse(message);
        const responseTimeMs = Date.now() - startTime;
        return res.status(200).json({
            success: true,
            data: {
                reply: result.reply,
                products: result.products || [],
                guardrailBlocked: Boolean(result.guardrailBlocked),
                source: result.source || 'gemini',
                responseTimeMs,
                timestamp: formatDate()
            }
        });
    } catch (err) {
        console.error('[CHAT CONTROLLER ERROR]:', err);
        return res.status(500).json({
            success: false,
            error: 'Terjadi gangguan teknis pada layanan AI Assistant. Silakan coba kembali atau hubungi WhatsApp admin.',
            details: err.message,
            emergencyContact: { name: geminiConfig.adminName, whatsapp: geminiConfig.adminWhatsApp }
        });
    }
}
```

```js
// services/gemini.service.js — guardrail, grounding, panggilan Gemini, fallback (ringkas)
const OUT_OF_CONTEXT_KEYWORDS = ['resep', 'masak', 'kue', 'makanan', 'minuman manis', 'buatkan saya kode', 'bikin game', 'hack', 'ddos', 'exploit', 'politik', 'presiden', 'pilkada', 'pemilu', 'partai', 'puisi', 'lirik lagu', 'pantun cinta', 'ramalan zodiak', 'cuaca hari ini', 'obat sakit', 'penyakit', 'dokter'];
const NEGOTIATION_KEYWORDS = ['bisa nego', 'bisa ditawar', 'kurang gak', 'kurangin harganya', 'diskon khusus dong', 'tawar', 'nego tipis', 'bisa turun harga', 'potong harga'];

class GeminiService {
    async buildCatalogContext() {
        const products = await produkModel.getAll();
        const catalogSummary = products.map(p =>
            `- [ID: ${p.id}] ${p.nama} | Kategori: ${p.kategori} | Harga: ${formatRupiah(p.harga)} | Status: ${p.stok ? 'Tersedia' : 'HABIS (Stok 0)'} | Kondisi: ${p.kondisi} | Lokasi: ${p.lokasi} | Deskripsi: ${p.deskripsi}`
        ).join('\n');
        return `DAFTAR INVENTARIS PRODUK HARDWARE STALIN STORE (SUMBER DATA DATABASE AKTIF):\n${catalogSummary}\nKontak Admin Resmi: ${geminiConfig.adminName} (WhatsApp: ${geminiConfig.adminWhatsApp})`;
    }

    async generateResponse(userMessage) {
        const trimmed = userMessage.trim();
        const isOutOfContext = OUT_OF_CONTEXT_KEYWORDS.some(kw => trimmed.toLowerCase().includes(kw));
        if (isOutOfContext) {
            return { reply: 'Maaf, sebagai asisten resmi Stalin Store, fokus saya terbatas pada informasi katalog komputer, laptop, komponen PC, dan panduan perakitan PC di toko kami. Apakah ada hardware yang bisa saya bantu carikan untuk Anda?', products: [], guardrailBlocked: true };
        }
        const isNegotiation = NEGOTIATION_KEYWORDS.some(kw => trimmed.toLowerCase().includes(kw));
        if (isNegotiation) {
            return { reply: 'Mohon maaf, saat ini Stalin Store menerapkan kebijakan harga pas (nett) terstandarisasi ...', products: [], guardrailBlocked: false };
        }
        const catalogContext = await this.buildCatalogContext();
        const systemInstruction = this.buildSystemInstruction(catalogContext);
        const allProducts = await produkModel.getAll();

        if (geminiConfig.isConfigured) {
            try {
                const response = await this.callGeminiApi(trimmed, systemInstruction);
                if (response && response.trim() !== '') {
                    const { cleanReply, referencedProducts } = this.extractProductCards(response, allProducts);
                    return { reply: cleanReply, products: referencedProducts, source: 'gemini' };
                }
            } catch (apiErr) {
                console.warn(`[GEMINI SERVICE WARNING] Panggilan API Gemini gagal/timeout: ${apiErr.message}. Beralih ke Intelligent Fallback Engine.`);
            }
        }
        return this.runIntelligentFallback(trimmed, allProducts);
    }

    async callGeminiApi(userMessage, systemInstruction) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiConfig.model}:generateContent?key=${geminiConfig.apiKey}`;
        const payload = {
            contents: [{ role: 'user', parts: [{ text: userMessage }] }],
            systemInstruction: { role: 'system', parts: [{ text: systemInstruction }] },
            generationConfig: { temperature: 0.4, maxOutputTokens: 800 }
        };
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), geminiConfig.timeoutMs);
        try {
            const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: controller.signal });
            clearTimeout(timeoutId);
            if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
            const json = await res.json();
            const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!text) throw new Error('Respons Gemini kosong');
            return text;
        } catch (err) {
            clearTimeout(timeoutId);
            if (err.name === 'AbortError') throw new Error(`Timeout: Panggilan Gemini melebihi ${geminiConfig.timeoutMs}ms`);
            throw err;
        }
    }

    extractProductCards(text, allProducts) {
        const regex = /\[PRODUCT_CARD:\s*(\d+)\]/gi;
        const productIds = new Set();
        let match;
        while ((match = regex.exec(text)) !== null) productIds.add(Number(match[1]));
        const referencedProducts = allProducts.filter(p => productIds.has(p.id));
        const cleanReply = text.replace(/\[PRODUCT_CARD:\s*\d+\]/gi, '').trim();
        return { cleanReply, referencedProducts };
    }

    runIntelligentFallback(message, allProducts) {
        const q = message.toLowerCase();
        if (q.includes('mouse') || q.includes('logitech') || q.includes('superlight')) {
            const mouse = allProducts.find(p => p.id === 8);
            const keyboard = allProducts.find(p => p.id === 6);
            return { reply: `Untuk produk **${mouse.nama}**, mohon maaf saat ini statusnya sedang **HABIS (Terjual)** ... [PRODUCT_CARD: 8]\n[PRODUCT_CARD: 6]`, products: [mouse, keyboard], source: 'fallback_substitution' };
        }
        if (q.includes('pc gaming') || (q.includes('komputer') && q.includes('fullset'))) {
            const pcItem = allProducts.find(p => p.id === 3);
            const cpuItem = allProducts.find(p => p.id === 7);
            return { reply: `Untuk unit **${pcItem.nama}** saat ini statusnya sedang **HABIS (Terjual)** ... [PRODUCT_CARD: 3]\n[PRODUCT_CARD: 7]`, products: [pcItem, cpuItem], source: 'fallback_substitution' };
        }
        if (q.includes('rakit pc') || q.includes('rakit') || q.includes('budget')) {
            const ram = allProducts.find(p => p.id === 4);
            const cpu = allProducts.find(p => p.id === 7);
            const monitor = allProducts.find(p => p.id === 5);
            return { reply: `Halo Kak! ... 1. **Processor:** ${cpu.nama} ... 2. **Memory RAM:** ${ram.nama} ... 3. **Monitor Visual:** ${monitor.nama} ...`, products: [cpu, ram, monitor], source: 'fallback_pc_builder' };
        }
        if (q.includes('laptop') || q.includes('rog') || q.includes('asus')) {
            const laptop = allProducts.find(p => p.id === 1);
            return { reply: `Stalin Store saat ini menyediakan laptop gaming unggulan: **${laptop.nama}** ...`, products: [laptop], source: 'fallback_catalog' };
        }
        if (q.includes('vga') || q.includes('gpu') || q.includes('rtx')) {
            const vga = allProducts.find(p => p.id === 2);
            return { reply: `Kami menyediakan kartu grafis **${vga.nama}** ...`, products: [vga], source: 'fallback_catalog' };
        }
        if (q.includes('produk') || q.includes('katalog') || q.includes('apa saja') || q.includes('stok')) {
            const available = allProducts.filter(p => p.stok).slice(0, 4);
            return { reply: `Halo! Di Stalin Store saat ini tersedia ...`, products: available, source: 'fallback_catalog' };
        }
        if (q.includes('halo') || q.includes('hai') || q.includes('selamat malam') || q.includes('pagi') || q.includes('sore') || q.includes('bantuan') || q.length < 10) {
            const samples = allProducts.slice(0, 3);
            return { reply: `Halo! Selamat datang di **Stalin Store AI Assistant (Mobile Web)** 🤖 ...`, products: samples, source: 'fallback_greeting' };
        }
        const sampleAds = allProducts.filter(p => p.stok).slice(0, 2);
        return { reply: `Terima kasih telah bertanya di Stalin Store! ... WhatsApp di **${geminiConfig.adminWhatsApp}**.`, products: sampleAds, source: 'fallback_general' };
    }
}
module.exports = new GeminiService();
```

`buildSystemInstruction()` di file asli memuat instruksi lengkap: topik hanya Stalin Store, tolak di luar konteks, tolak negosiasi (non-goal), substitusi produk habis (US-02), panduan rakit PC sesuai budget (US-03), anti-halusinasi, tag `[PRODUCT_CARD: id]` (US-05), dan gaya bahasa mobile.

## A.6 UI Chat Mobile-Web, Quick Replies, Kartu Produk, dan Dark Mode

**File:** `views/chat.ejs` (hanya view yang memiliki dark mode pada rilis final).

```html
<!-- Tailwind dark mode berbasis class -->
<script>
    tailwind.config = { darkMode: 'class', theme: { extend: { colors: { stalin: { 50:'#f0fdfa', 500:'#14b8a6', 900:'#002f34' } } } } };
</script>

<!-- Tombol dark mode (F-04) -->
<button id="theme-toggle" onclick="toggleDarkMode()" title="Ganti Mode Gelap/Terang (Belanja Malam Hari)">
    <span id="theme-icon">🌙</span>
</button>

<!-- Quick Replies (US-04) -->
<button onclick="sendQuickReply('Rekomendasikan laptop gaming yang tersedia di toko')">🔎 Cari Laptop</button>
<button onclick="sendQuickReply('Apakah PC Gaming Core i5 dan Mouse Logitech masih ada stoknya?')">📦 Cek Stok Barang</button>
<button onclick="sendQuickReply('Saya mau panduan merakit PC dengan budget 10 Juta yang kompatibel')">🛠️ Rakit PC 10 Jt</button>
<button onclick="sendQuickReply('Jika barang incaran saya habis, apakah ada rekomendasi part pengganti?')">🔄 Part Pengganti</button>
<a href="https://wa.me/<%= adminWhatsApp.replace(/[^0-9]/g, '') %>?text=Halo%20Admin%20Stalin%20Store%2C%20saya%20butuh%20bantuan" target="_blank">💬 Admin WA</a>
```

```js
// views/chat.ejs — dark mode controller (localStorage key: theme)
function toggleDarkMode() {
    const html = document.documentElement;
    const icon = document.getElementById('theme-icon');
    if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
        icon.textContent = '☀️';
    } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
        icon.textContent = '🌙';
    }
}
if (localStorage.getItem('theme') === 'dark' || (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
}

// Kartu produk dari respons AI (US-05 belum lengkap: hanya tautan detail)
function appendBotMessage(reply, products = [], isBlocked = false) {
    let formattedReply = escapeHtml(reply)
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n\n/g, '<br><br>')
        .replace(/\n/g, '<br>');

    let productCardsHtml = '';
    if (products && products.length > 0) {
        productCardsHtml = `
            <div class="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 space-y-2">
                <p class="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">🛒 Kartu Produk Terkait (Katalog Aktif):</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    ${products.map(p => `
                        <div class="bg-gray-50 dark:bg-gray-700/60 border border-gray-200 dark:border-gray-600 rounded-lg p-2.5 flex items-center space-x-2.5 hover:border-teal-500 transition group">
                            <img src="${p.gambar || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f'}" alt="${escapeHtml(p.nama)}" class="w-14 h-14 rounded object-cover flex-shrink-0 bg-gray-200">
                            <div class="flex-grow min-w-0">
                                <div class="flex items-center space-x-1.5">
                                    <span class="text-[9px] font-bold px-1.5 py-0.5 rounded ${p.stok ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300' : 'bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300'}">${p.stok ? 'Tersedia' : 'Habis'}</span>
                                    <span class="text-[10px] text-gray-400 truncate">&bull; ${p.kategori}</span>
                                </div>
                                <h4 class="text-xs font-bold text-gray-800 dark:text-gray-100 truncate mt-0.5 group-hover:text-teal-600 dark:group-hover:text-teal-400" title="${escapeHtml(p.nama)}">${escapeHtml(p.nama)}</h4>
                                <p class="text-xs font-black text-[#002f34] dark:text-teal-300">${formatRupiahJs(p.harga)}</p>
                                <div class="mt-1 flex items-center space-x-2">
                                    <a href="/produk/${p.id}" class="text-[10px] font-bold text-teal-700 dark:text-teal-300 underline hover:text-teal-900">Lihat Detail &rarr;</a>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>`;
    }
    // ... render balasan + productCardsHtml ke DOM dengan escapeHtml()
}

async function handleChatSubmit(e) {
    if (e) e.preventDefault();
    const message = userInput.value.trim();
    if (!message) return;
    appendUserMessage(message);
    userInput.value = '';
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });
        const data = await response.json();
        if (response.ok && data.success) {
            appendBotMessage(data.data.reply, data.data.products || [], Boolean(data.data.guardrailBlocked));
        } else {
            appendErrorFallback(data.error || 'Terjadi kesalahan sistem saat memproses pesan Anda.');
        }
    } catch (err) {
        appendErrorFallback('Gagal terhubung ke server backend. Mohon periksa koneksi internet Anda atau hubungi admin.');
    } finally {
        userInput.disabled = false;
        sendButton.disabled = false;
        userInput.focus();
    }
}

function escapeHtml(string) {
    const entityMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(string).replace(/[&<>"']/g, s => entityMap[s]);
}
```

Catatan: `views/index.ejs`, `detail.ejs`, `jual.ejs`, `edit.ejs`, `login.ejs`, `register.ejs`, dan `profile.ejs` tidak memiliki toggle dark mode pada kode final.

## A.7 Integrasi Telegram (Notifikasi dan Bot Command)

**File:** `config/telegram.js`, `services/telegram.service.js`, `services/telegramNotification.service.js`, `services/telegramBot.service.js`.

```js
// config/telegram.js — validasi konfigurasi & admin (nilai dibaca dinamis dari process.env)
const telegramConfig = {
    get botToken() { return String(process.env.TELEGRAM_BOT_TOKEN || '').trim(); },
    get chatId() { return String(process.env.TELEGRAM_CHAT_ID || '').trim(); },
    get adminChatIds() {
        const ids = new Set();
        if (this.chatId) ids.add(this.chatId);
        String(process.env.TELEGRAM_ADMIN_CHAT_IDS || '').split(',').map(id => id.trim()).filter(Boolean).forEach(id => ids.add(id));
        return [...ids];
    },
    get apiBase() { return String(process.env.TELEGRAM_API_BASE || 'https://api.telegram.org').trim().replace(/\/+$/, ''); },
    get pollTimeoutSeconds() {
        const value = Number(process.env.TELEGRAM_POLL_TIMEOUT_SECONDS);
        if (!Number.isFinite(value) || value < 0) return 25;
        return Math.min(value, 50);
    },
    get pollRetryDelayMs() {
        const value = Number(process.env.TELEGRAM_POLL_RETRY_DELAY_MS);
        if (!Number.isFinite(value) || value < 0) return 3000;
        return value;
    },
    get pollingEnabled() { return String(process.env.TELEGRAM_POLLING_ENABLED || 'true').toLowerCase() !== 'false'; },
    get isTokenValid() {
        const token = this.botToken;
        return Boolean(token && token.length >= 10 && !token.startsWith('<') && !token.includes('your_') && !token.includes('placeholder'));
    },
    get isChatIdValid() { return Boolean(this.chatId && !this.chatId.includes('your_') && !this.chatId.includes('placeholder')); },
    get isConfigured() { return this.isTokenValid && this.isChatIdValid; },
    get isPollingEnabled() { return this.isTokenValid && this.pollingEnabled; },
    isAdminChat(chatId) { const id = String(chatId ?? '').trim(); return Boolean(id && this.adminChatIds.includes(id)); }
};
```

```js
// services/telegram.service.js — callApi, sanitizeError, chunkText, notifyAdmin (ringkas)
function sanitizeError(error) {
    let message = error && error.message ? error.message : String(error);
    const token = config.botToken;
    if (token) message = message.split(token).join('***');
    return message;
}

function chunkText(text, maxLength = 4000) {
    const input = String(text ?? '');
    if (input.length <= maxLength) return [input];
    const chunks = [];
    let remaining = input;
    while (remaining.length > maxLength) {
        let cut = remaining.lastIndexOf('\n', maxLength);
        if (cut < Math.floor(maxLength / 2)) cut = maxLength;
        chunks.push(remaining.slice(0, cut).trimEnd());
        remaining = remaining.slice(cut).replace(/^\n+/, '');
    }
    if (remaining.length > 0) chunks.push(remaining);
    return chunks;
}

async function callApi(method, payload = {}, options = {}) {
    const timeoutMs = options.timeoutMs ?? 10000;
    if (!config.isTokenValid) {
        const error = new Error('TELEGRAM_BOT_TOKEN belum dikonfigurasi atau tidak valid');
        error.code = 'TELEGRAM_NOT_CONFIGURED';
        throw error;
    }
    const url = `${config.apiBase}/bot${config.botToken}/${method}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    try {
        response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: controller.signal });
    } catch (err) {
        const isTimeout = err && (err.name === 'AbortError' || err.name === 'TimeoutError');
        const wrapped = new Error(isTimeout
            ? `Request Telegram API ${method} melebihi batas waktu ${timeoutMs} ms`
            : `Gagal terhubung ke Telegram API (${method}): ${sanitizeError(err)}`);
        wrapped.code = isTimeout ? 'TELEGRAM_TIMEOUT' : 'TELEGRAM_NETWORK_ERROR';
        throw wrapped;
    } finally {
        clearTimeout(timer);
    }
    let data = null;
    try { data = await response.json(); } catch (err) { data = null; }
    if (!response.ok || !data || data.ok === false) {
        const description = (data && data.description) || `HTTP ${response.status}`;
        const error = new Error(`Telegram API ${method} gagal: ${description}`);
        error.status = response.status;
        error.telegram = data;
        error.code = response.status === 409 ? 'TELEGRAM_CONFLICT' : response.status === 401 ? 'TELEGRAM_UNAUTHORIZED' : 'TELEGRAM_API_ERROR';
        throw error;
    }
    return data.result;
}

async function notifyAdmin(text) {
    if (!config.isConfigured) {
        return { ok: false, skipped: true, reason: 'TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID belum dikonfigurasi' };
    }
    try {
        const result = await sendMessage(config.chatId, text, {}, { timeoutMs: 5000 });
        return { ok: true, result };
    } catch (err) {
        const safeMessage = sanitizeError(err);
        console.error('[TELEGRAM] Gagal mengirim notifikasi admin:', safeMessage);
        return { ok: false, error: safeMessage };
    }
}
```

```js
// services/telegramNotification.service.js — template notifikasi (tanpa password)
function buildNewProductMessage(produk = {}) {
    const stokTersedia = produk.stok !== false;
    return [
        'IKLAN BARU DIPASANG', '',
        `ID Produk   : #${produk.id ?? '-'}`,
        `Nama Produk : ${produk.nama || '-'}`,
        `Kategori    : ${produk.kategori || '-'}`,
        `Harga       : ${safeRupiah(produk.harga)}`,
        `Kondisi     : ${produk.kondisi || '-'}`,
        `Lokasi      : ${produk.lokasi || '-'}`,
        `Penjual     : ${(produk.penjual && produk.penjual.nama) || '-'}`,
        `Status Stok : ${stokTersedia ? 'TERSEDIA' : 'TERJUAL / HABIS'}`, '',
        `Status Proses : Berhasil disimpan ke aplikasi`,
        `Waktu         : ${formatWaktu()}`
    ].join('\n');
}
// buildNewUserMessage tidak menyertakan password. notifyNewProduct/notifyStockChanged/notifyNewUser membungkus error.
```

```js
// services/telegramBot.service.js — handler command & long polling (ringkas)
async function handleMessage(message) {
    if (!message || !message.chat || message.chat.id === undefined) return { handled: false, reason: 'chat_tidak_valid' };
    const chatId = String(message.chat.id);
    const text = typeof message.text === 'string' ? message.text.trim() : '';
    if (!text) return { handled: false, reason: 'bukan_pesan_teks' };
    const parsed = parseCommand(text);
    if (!parsed) {
        await telegramService.sendMessageChunked(chatId, buildUnknownTextMessage());
        return { handled: true, command: null };
    }
    const { command, args } = parsed;
    if (command === 'start' || command === 'help') {
        await telegramService.sendMessageChunked(chatId, buildStartMessage(telegramConfig.isAdminChat(chatId), chatId));
        return { handled: true, command, isAdmin: telegramConfig.isAdminChat(chatId) };
    }
    if (command === 'stok' || command === 'ringkasan') {
        if (!telegramConfig.isAdminChat(chatId)) {
            await telegramService.sendMessageChunked(chatId, buildUnauthorizedMessage(command));
            return { handled: true, command, isAdmin: false, authorized: false };
        }
        let reply;
        try {
            if (command === 'stok') {
                const products = await produkModel.getAll(args ? { q: args } : {});
                reply = buildStockMessage(products, args);
            } else {
                reply = buildSummaryMessage(await produkModel.getAll());
            }
        } catch (err) {
            console.error('[TELEGRAM] Gagal mengambil data aplikasi untuk command:', telegramService.sanitizeError(err));
            reply = 'Maaf, terjadi kendala saat mengambil data dari aplikasi. Silakan coba beberapa saat lagi.';
        }
        await telegramService.sendMessageChunked(chatId, reply);
        return { handled: true, command, isAdmin: true, authorized: true };
    }
    await telegramService.sendMessageChunked(chatId, buildUnknownCommandMessage(command));
    return { handled: true, command, unknown: true };
}

async function runPollingLoop() {
    try {
        const me = await telegramService.getMe();
        console.log(`[TELEGRAM] Terhubung sebagai @${me && me.username ? me.username : 'bot'}. Long polling dimulai ...`);
    } catch (err) {
        if (err && (err.status === 401 || err.status === 404)) { pollingActive = false; return; }
        console.error('[TELEGRAM] Gagal memverifikasi bot via getMe:', telegramService.sanitizeError(err));
    }
    while (pollingActive) {
        try {
            const updates = await telegramService.getUpdates(updateOffset, telegramConfig.pollTimeoutSeconds);
            if (!Array.isArray(updates)) continue;
            for (const update of updates) {
                if (update && typeof update.update_id === 'number') updateOffset = Math.max(updateOffset, update.update_id + 1);
                try { await handleUpdate(update); } catch (err) { console.error('[TELEGRAM] Gagal memproses update:', telegramService.sanitizeError(err)); }
            }
        } catch (err) {
            if (err && err.status === 409) { pollingActive = false; break; } // getUpdates lain aktif
            if (err && (err.status === 401 || err.status === 404)) { pollingActive = false; break; } // token invalid
            await sleep(telegramConfig.pollRetryDelayMs);
        }
    }
}
```

## A.8 Monitoring, Structured Logging, dan Middleware Keamanan

**File:** `middlewares/logger.js`, `utils/metrics.js`, `controllers/healthController.js`, `middlewares/errorHandler.js`.

```js
// middlewares/logger.js — X-Request-Id, durasi, JSON log, metrik
const logger = (req, res, next) => {
    const startedAt = process.hrtime.bigint();
    const incomingId = typeof req.headers['x-request-id'] === 'string' ? req.headers['x-request-id'].trim() : '';
    const requestId = /^[A-Za-z0-9._-]{1,64}$/.test(incomingId)
        ? incomingId
        : `req-${crypto.randomBytes(6).toString('hex')}`;
    req.id = requestId;
    res.locals.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    let recorded = false;
    res.on('finish', () => {
        if (recorded) return;
        recorded = true;
        const durationMs = Math.round((Number(process.hrtime.bigint() - startedAt) / 1e6) * 100) / 100;
        metrics.recordRequest(res.statusCode, durationMs);
        if (process.env.NODE_ENV !== 'test') {
            console.log(JSON.stringify({
                timestamp: new Date().toISOString(),
                request_id: requestId,
                method: req.method,
                path: req.path || req.url,
                status: res.statusCode,
                response_time_ms: durationMs
            }));
        }
    });
    next();
};
```

```js
// utils/metrics.js — ringkasan metrik in-memory
function getMetrics() {
    const sorted = [...durations].sort((a, b) => a - b);
    const totalDuration = sorted.reduce((sum, value) => sum + value, 0);
    const uptimeSeconds = Math.max((Date.now() - startedAt) / 1000, 0.001);
    const memory = process.memoryUsage();
    const statusClasses = { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 };
    for (const [code, count] of Object.entries(statusCounts)) {
        const hundred = Math.floor(Number(code) / 100);
        const key = `${hundred}xx`;
        if (statusClasses[key] !== undefined) statusClasses[key] += count;
    }
    return {
        totalRequests,
        statusCodes: { ...statusCounts },
        statusClasses,
        error5xx,
        latencyMs: { p50: percentile(sorted, 50), p95: percentile(sorted, 95), p99: percentile(sorted, 99), avg: sorted.length ? round(totalDuration / sorted.length) : 0, samples: sorted.length },
        rps: round(totalRequests / uptimeSeconds),
        uptimeSeconds: round(uptimeSeconds),
        memoryUsage: { rssBytes: memory.rss, heapTotalBytes: memory.heapTotal, heapUsedBytes: memory.heapUsed, externalBytes: memory.external, rssMB: round(memory.rss / 1024 / 1024), heapUsedMB: round(memory.heapUsed / 1024 / 1024) },
        timestamp: new Date().toISOString()
    };
}
```

```js
// controllers/healthController.js
const getHealth = (req, res) => {
    res.status(200).json({ status: 'ok', service: 'stalin-store', uptimeSeconds: Math.round(process.uptime() * 100) / 100, timestamp: formatDate(), requestId: req.id || null });
};
const getReady = (req, res) => {
    const databaseStatus = db.isConnected ? 'up' : 'fallback';
    res.status(200).json({
        status: 'ready',
        checks: { database: { status: databaseStatus, mode: db.isConnected ? 'postgresql' : 'in-memory-fallback' } },
        timestamp: formatDate(),
        requestId: req.id || null
    });
};
const getMetrics = (req, res) => { res.status(200).json({ success: true, data: metrics.getMetrics() }); };
```

```js
// middlewares/errorHandler.js — 404 & error global
const notFound = (req, res, next) => {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ sukses: false, pesan: `Endpoint ${req.method} ${req.path} tidak ditemukan.` });
    }
    return res.status(404).send('Halaman tidak ditemukan.');
};
const errorHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);
    const statusCode = err.status || err.statusCode || 500;
    const isApi = req.path.startsWith('/api/') || (req.headers.accept || '').includes('application/json');
    if (isApi) {
        return res.status(statusCode).json({
            sukses: false,
            pesan: 'Terjadi kesalahan pada server.',
            error: process.env.NODE_ENV === 'production' ? undefined : err.message,
            requestId: req.id || null
        });
    }
    return res.status(statusCode).send('Terjadi kesalahan pada server.');
};
```

Catatan: logger tidak mencatat body request, password, token, atau API key; yang dicatat hanya timestamp, request_id, method, path, status, response_time_ms. Header `X-Powered-By` dimatikan di `app.js`.

## A.9 Skema Database MySQL

**File:** `database/schema_mysql.sql` (DDL MySQL/MariaDB; runtime aplikasi memakai PostgreSQL/fallback dengan tabel setara).

```sql
-- ============================================================
-- SKEMA DATABASE STALIN STORE (MYSQL / MARIADB)
-- Praktikum Pemrograman Aplikasi Web (PPAW) - Integrasi Database & CRUD
-- ============================================================

CREATE DATABASE IF NOT EXISTS products_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE products_db;

-- Tabel Users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    no_hp VARCHAR(50) NULL,
    lokasi VARCHAR(100) NULL,
    bio TEXT NULL,
    avatar TEXT NULL,
    bergabung VARCHAR(50) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Tabel Produk
CREATE TABLE IF NOT EXISTS produk (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(255) NOT NULL,
    kategori VARCHAR(100) NOT NULL,
    harga BIGINT NOT NULL DEFAULT 0,
    stok BOOLEAN DEFAULT TRUE,
    gambar TEXT NULL,
    lokasi VARCHAR(100) NULL,
    waktu_post VARCHAR(50) DEFAULT 'Hari ini',
    kondisi VARCHAR(50) DEFAULT 'Bekas',
    deskripsi TEXT NULL,
    penjual_id INT DEFAULT 1,
    penjual_nama VARCHAR(100) DEFAULT 'Budi Hartono',
    penjual_nohp VARCHAR(50) DEFAULT '0812-3456-7890',
    penjual_lokasi VARCHAR(100) DEFAULT 'Sleman, D.I. Yogyakarta',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_kat (kategori),
    INDEX idx_lok (lokasi)
) ENGINE=InnoDB;

-- Seeding User (1 akun demo)
INSERT IGNORE INTO users (id, nama, email, password, no_hp, lokasi, bio, avatar, bergabung)
VALUES (1, 'Budi Hartono', 'user@stalinstore.com', 'password123', '0812-3456-7890', 'Sleman, D.I. Yogyakarta',
        'Kolektor dan penjual hardware komputer bekas & baru terpercaya di Yogyakarta.',
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80', 'Januari 2024');

-- Seeding Produk (8 produk; detail lengkap ada di file asli)
INSERT IGNORE INTO produk (id, nama, kategori, harga, stok, gambar, lokasi, waktu_post, kondisi, deskripsi, penjual_id, penjual_nama, penjual_nohp, penjual_lokasi)
VALUES
(1, 'Laptop ASUS ROG Strix SCAR 15 Core i9 RTX 3070Ti', 'Laptop', 21500000, 1, 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80', 'Sleman, D.I. Yogyakarta', 'Hari ini', 'Bekas', 'Kondisi mulus 98%, ...', 1, 'Budi Hartono', '0812-3456-7890', 'Sleman, D.I. Yogyakarta'),
(2, 'VGA Card NVIDIA GeForce RTX 4070 Ti Super 16GB GDDR6X', 'Komponen PC', 14850000, 1, 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=600&q=80', 'Depok, Sleman', 'Kemarin', 'Baru', 'Barang Brand New In Box (BNIB), ...', 1, 'Stalin Official Store', '0811-2233-4455', 'Depok, Sleman'),
(3, 'PC Gaming Fullset Core i5 Gen 12 + RTX 3060 12GB Siap Libas Game', 'Komputer', 11200000, 0, 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=600&q=80', 'Kota Yogyakarta', '3 hari yang lalu', 'Bekas', 'Spek lengkap: ...', 1, 'Budi Hartono', '0812-3456-7890', 'Kota Yogyakarta'),
(4, 'RAM Corsair Vengeance RGB PRO 32GB (2x16GB) DDR4 3600MHz', 'Komponen PC', 1450000, 1, 'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=600&q=80', 'Bantul, D.I. Yogyakarta', 'Hari ini', 'Bekas', 'Kondisi normal tes MemTest86 100% pass ...', 1, 'Dian Komputer', '0877-9988-1122', 'Bantul, D.I. Yogyakarta'),
(5, 'Monitor Gaming Xiaomi Curved 34 Inch WQHD 144Hz FreeSync', 'Monitor', 4650000, 1, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80', 'Sleman, D.I. Yogyakarta', '2 hari yang lalu', 'Baru', 'Layar lengkung 1500R ...', 1, 'Stalin Official Store', '0811-2233-4455', 'Sleman, D.I. Yogyakarta'),
(6, 'Keyboard Mechanical Keychron K2 Wireless RGB Gateron Brown', 'Aksesoris Gaming', 1100000, 1, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80', 'Kota Yogyakarta', 'Hari ini', 'Bekas', 'Switch Gateron Brown tactile empuk ...', 1, 'Budi Hartono', '0812-3456-7890', 'Kota Yogyakarta'),
(7, 'Processor AMD Ryzen 7 7800X3D Box Garansi Resmi', 'Komponen PC', 6450000, 1, 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&w=600&q=80', 'Mlati, Sleman', 'Kemarin', 'Baru', 'Prosesor gaming kencang nomor 1 ...', 1, 'Dian Komputer', '0877-9988-1122', 'Mlati, Sleman'),
(8, 'Mouse Gaming Wireless Logitech G Pro X Superlight White', 'Aksesoris Gaming', 1250000, 0, 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80', 'Sleman, D.I. Yogyakarta', '4 hari yang lalu', 'Bekas', 'Sensor HERO 25K ...', 1, 'Budi Hartono', '0812-3456-7890', 'Sleman, D.I. Yogyakarta');
-- Catatan: teks deskripsi di atas dipendekkan untuk lampiran; file asli memuat teks lengkap.
```

Skema PostgreSQL runtime (`database/schema.sql`) memakai `SERIAL PRIMARY KEY`, tipe `BOOLEAN`/`BIGINT`/`TEXT`, `INSERT ... ON CONFLICT (id) DO NOTHING`, index tambahan `idx_produk_nama`, dan sequence `setval` setelah seeding; `config/database.js` juga menjalankan `CREATE TABLE IF NOT EXISTS` dan auto-seed saat tabel kosong.

---

# Lampiran B — Video End-to-End

## B.1 Tautan dan Identitas Video

| Item | Nilai |
|---|---|
| Judul | Demo E2E Stalin Store — Pertemuan 15 |
| Tautan GitHub | [https://github.com/ranggarap/PAW-Project-StalinStore/blob/main/tugas/video/week15-e2e-demo.mp4](https://github.com/ranggarap/PAW-Project-StalinStore/blob/main/tugas/video/week15-e2e-demo.mp4) |
| File di repository | [`tugas/video/week15-e2e-demo.mp4`](video/week15-e2e-demo.mp4) |
| Format | MP4 H.264, 1280×720, durasi ±63,33 detik, ±1,07 MB |
| Lingkungan perekaman | Aplikasi Stalin Store nyata berjalan lokal di `http://localhost:4000` (tanpa `.env`, tanpa PostgreSQL → fallback data store; AI memakai fallback engine karena tanpa API key) |

## B.2 Daftar Isi Video (Timestamp, ID Fitur PRD, Hasil)

| Timestamp | Adegan / yang terlihat di layar | ID PRD / kaitan | Jenis |
|---|---|---|---|
| 0:00–0:04 | Halaman utama katalog Stalin Store tampil dengan daftar produk hardware. | Pendukung katalog; bukan ID fitur PRD | Alur utama |
| 0:04–0:08 | Pencarian kata kunci `"laptop"`; hasil filter menampilkan produk laptop. | Pendukung katalog (data untuk grounding F-01/F-02); bukan ID fitur PRD | Berhasil |
| 0:08–0:12 | Membuka halaman detail produk dari hasil pencarian. | Pendukung F-02/F-03 (data produk yang sama dengan grounding/kartu chat); bukan ID fitur PRD | Berhasil |
| 0:12–0:18 | Login dengan password salah; layar menampilkan pesan `"Email atau password yang Anda masukkan salah."` | Non-PRD (fitur pendukung aplikasi: autentikasi) | **Gagal / validasi** |
| 0:18–0:25 | Login dengan akun demo berhasil; pengguna diarahkan ke halaman utama katalog dengan pesan sambutan (flash). *Catatan: banner video menyebut "halaman profil", tetapi rekaman aktual menampilkan katalog dengan flash sambutan; deskripsi ini mengikuti layar nyata.* | Non-PRD (autentikasi) | Berhasil |
| 0:25–0:31 | Form pasang iklan diisi nama terlalu pendek (1 karakter); server menolak dan menampilkan pesan validasi nama minimal 3 karakter. | Non-PRD (validasi CRUD iklan, P12) | **Gagal / validasi** |
| 0:31–0:41 | Tambah iklan dengan data valid; diarahkan ke halaman detail produk baru seharga Rp 12.500.000. | Non-PRD (CRUD iklan web; notifikasi Telegram tidak dikirim karena belum dikonfigurasi) | Berhasil |
| 0:41–0:50 | Membuka `/chat`; mengirim pertanyaan valid `"Apakah ada laptop yang tersedia?"`; balasan AI muncul lengkap dengan kartu produk laptop. | **F-01** (AI response 24/7), **F-03** (kartu produk; US-04 quick reply tersedia di halaman), **F-02** (grounding katalog) | Berhasil |
| 0:50–0:57 | Mengirim pertanyaan di luar konteks `"resep kue bolu"`; guardrail menolak dengan sopan dan mengarahkan kembali ke konteks hardware. | **F-01** (guardrail AI); **F-05** bukan negosiasi, melainkan out-of-context | **Gagal / ditolak guardrail** |
| 0:57–1:03 | Membuka endpoint `GET /health` lalu `GET /api/metrics`; tampil JSON status `ok` dan metrik performa. | Tambahan P15 (monitoring, di luar PRD baseline) | Berhasil |

## B.3 Alur Utama dan Skenario Wajib

**Alur utama yang diperlihatkan:**
Katalog → pencarian produk → detail produk → autentikasi (login gagal lalu berhasil) → CRUD iklan (validasi gagal lalu tambah berhasil) → AI Assistant (pertanyaan valid lalu guardrail menolak pertanyaan di luar konteks) → monitoring `/health` dan `/api/metrics`.

**Minimal 1 skenario berhasil (terdapat beberapa):**
- Pencarian `"laptop"` mengembalikan hasil yang relevan.
- Login dengan akun demo berhasil dan menampilkan pesan sambutan.
- Tambah iklan dengan data valid berhasil dan diarahkan ke detail produk baru (Rp 12.500.000).
- AI Assistant menjawab pertanyaan `"Apakah ada laptop yang tersedia?"` dengan balasan dan kartu produk (F-01, F-03).
- Endpoint `/health` dan `/api/metrics` mengembalikan 200 JSON.

**Minimal 1 skenario gagal/validasi (terdapat beberapa):**
- Login dengan password salah ditolak dengan pesan kredensial salah.
- Pasang iklan dengan nama 1 karakter ditolak validasi server (nama minimal 3 karakter).
- Pertanyaan di luar konteks `"resep kue bolu"` ditolak guardrail AI (F-01).

**Bukti otomatis pendukung (di luar video):** `npm run test:e2e` terhadap server nyata menghasilkan **7/7 PASS** (`tugas/screenshots/week15-e2e-output.txt`), meliputi `GET /health` (200), `GET /` (200), `GET /api/produk` (200, total 8), `GET /api/produk/999999` (404), `GET /jual` tanpa login (302 redirect), `POST /api/chat` pesan kosong (400), dan `POST /api/chat` pertanyaan valid (200). Dengan demikian video dan output otomatis sama-sama mencakup skenario berhasil dan gagal/validasi.

---

*Catatan akhir: laporan ini merujuk kondisi kode pada tag rilis `v1.0.0-pcr`. Seluruh screenshot yang disebut berada di folder `tugas/screenshots/` dan bukan screenshot source code; kode sumber pada Lampiran A ditulis sebagai teks. Penilaian kontribusi kelompok dan pengunggahan PDF dengan nama `PCR_kelompok[0-7]-Kelas[X].pdf` dilakukan oleh mahasiswa/kelompok sesuai ketentuan administrasi.*

