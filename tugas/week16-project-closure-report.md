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
