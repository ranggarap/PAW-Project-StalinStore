# Week 15 — Pengujian Menyeluruh, Monitoring Performa, dan Refactoring Aplikasi

## 1. Identitas Project dan Deskripsi Aplikasi

- **Nama Aplikasi:** Stalin Store
- **Nama:** Rangga Fadhilah Akbar
- **NIM:** 20240140211
- **Kelompok:** PPAW — Stalin Store
- **Repository:** `PAW-Project-StalinStore` (lanjutan repository Week 14, tanpa membuat repository baru)
- **Tanggal pengerjaan/pengujian:** 27 Desember 2026
- **Lingkungan:** Node.js v22.23.4, npm 10.9.9, Express 5, EJS, Vitest 5, PostgreSQL (fallback ke in-memory data store saat PostgreSQL tidak tersedia)

**Deskripsi singkat:** Stalin Store adalah aplikasi marketplace jual-beli komputer dan hardware (laptop, komponen PC, monitor, aksesoris gaming) berbasis Express.js + EJS dengan pola MVC. Fitur utamanya meliputi katalog produk dengan pencarian/filter, autentikasi dan profil pengguna, CRUD iklan produk melalui web dan REST API, AI Assistant berbasis Google Gemini (dengan fallback engine lokal), notifikasi dan bot command Telegram, serta monitoring performa dan structured request logging.

**Teknologi:** Node.js, Express 5, EJS, PostgreSQL (`pg`), Tailwind CSS (CDN), Google Gemini API (opsional), Telegram Bot API (opsional), Vitest, Supertest.

**Screenshot tampilan aplikasi** (dari dokumentasi Week 13 di repository yang sama):

- Halaman utama: [`tugas/screenshots/week13-01-home-light.jpg`](screenshots/week13-01-home-light.jpg)
- Detail produk: [`tugas/screenshots/week13-03-detail-dark.jpg`](screenshots/week13-03-detail-dark.jpg)
- Form pasang iklan: [`tugas/screenshots/week13-04-jual-dark.jpg`](screenshots/week13-04-jual-dark.jpg)
- Halaman login: [`tugas/screenshots/week13-13-login-dark.jpg`](screenshots/week13-13-login-dark.jpg)
- Halaman AI Assistant: [`tugas/screenshots/week13-07-chat-dark.jpg`](screenshots/week13-07-chat-dark.jpg)
- Bukti pengujian Week 15: [`tugas/screenshots/week15-test-output.txt`](screenshots/week15-test-output.txt), [`tugas/screenshots/week15-e2e-output.txt`](screenshots/week15-e2e-output.txt), [`tugas/screenshots/week15-load-test-output.txt`](screenshots/week15-load-test-output.txt), [`tugas/screenshots/week15-metrics-response.json`](screenshots/week15-metrics-response.json), [`tugas/screenshots/week15-request-log-sample.txt`](screenshots/week15-request-log-sample.txt)

---

## 2. Hasil Review Kode Bersama Asisten

Review dilakukan bersama asisten terhadap struktur folder dan kode aplikasi (controller, model, middleware, config, service, route, view) dengan mencatat kondisi awal sebelum perubahan. Hasil review diringkas sebagai berikut:

| No | Area | Temuan | Rekomendasi |
|---|---|---|---|
| 1 | Struktur root | Terdapat duplikat file di root: `auth.js`, `logger.js`, `chat.ejs`, `detail.ejs`, `index.ejs` yang isinya sama dengan file di `middlewares/` dan `views/`. | Hapus file duplikat, gunakan hanya file di folder yang benar. |
| 2 | Controller | Terdapat `controllers/authController - Copy.js` yang tidak dipakai route mana pun. | Hapus file copy dan bersihkan exclude di konfigurasi coverage. |
| 3 | Dokumentasi | Folder `uml/` berada di root dan bercampur dengan kode aplikasi. | Pindahkan ke `docs/uml/` agar struktur project lebih rapi. |
| 4 | Formatter / utils | Fungsi `formatDbRow` masih berada di `models/produkModel.js`, padahal fungsinya memformat data. | Pindahkan ke `utils/formatter.js` (digabung bersama `formatUserRow`) agar model fokus pada akses data. |
| 5 | Seeder | Data kategori ada di dalam kode tanpa folder seeder yang jelas. | Tambahkan `seeder/categories.seed.js`. |
| 6 | Konfigurasi environment | Pembacaan `.env` diduplikasi di `config/database.js`, `config/gemini.js`, `config/telegram.js`, dan `PORT`/session key masih hardcode di `config/appConfig.js`. | Pusatkan pemuatan `.env` di `config/env.js`; baca `PORT` dan `SESSION_SECRET` dari environment dengan fallback aman. |
| 7 | Logging & monitoring | Logger hanya mencatat teks `[timestamp] METHOD URL - status`; belum ada `X-Request-Id`, durasi, metrik, dan endpoint `/health`, `/ready`, `/api/metrics`. | Buat structured JSON logger + `X-Request-Id` + `utils/metrics.js` + endpoint monitoring. |
| 8 | Penanganan error | Belum ada middleware 404 dan error handler global; endpoint API yang tidak ada mengembalikan respons default non-JSON. | Tambahkan `middlewares/errorHandler.js` untuk 404 dan error global. |
| 9 | Kebersihan kode | Import tidak terpakai di `controllers/mainController.js` (`parseHarga`, `sanitizeText`, `stripHtmlTags`). | Hapus import yang tidak terpakai. |
| 10 | Sampah repository | Folder `coverage/` tidak boleh masuk repository. | Pastikan `coverage/` ada di `.gitignore` dan tidak di-track (sudah terkonfirmasi `git ls-files coverage` kosong). |

### Kondisi Sebelum dan Sesudah Perbaikan

**a. Duplikasi file root (`logger.js` di root vs `middlewares/logger.js`)**

Sebelum — ada dua file identik di root dan di folder yang benar:

```text
auth.js          (duplikat middlewares/auth.js)
logger.js        (duplikat middlewares/logger.js)
chat.ejs         (duplikat views/chat.ejs)
detail.ejs       (duplikat views/detail.ejs)
index.ejs        (duplikat views/index.ejs)
controllers/authController - Copy.js
```

Sesudah — file duplikat dihapus, hanya file di folder yang benar yang dipakai:

```text
middlewares/auth.js
middlewares/logger.js
views/chat.ejs
views/detail.ejs
views/index.ejs
```

**b. Helper formatter di model**

Sebelum (`models/produkModel.js`) — fungsi formatter ikut berada di dalam model:

```js
function formatDbRow(row) {
    if (!row) return null;
    return {
        id: row.id,
        nama: row.nama,
        // ...
    };
}
// dipakai sebagai result.rows.map(formatDbRow)
```

Sesudah — formatter dipindahkan ke `utils/formatter.js` dan di-import oleh model:

```js
// utils/formatter.js
const formatProdukRow = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        nama: row.nama,
        // ...
    };
};

module.exports = { formatRupiah, formatDate, formatTanggalLokal, formatUserRow, formatProdukRow };
```

```js
// models/produkModel.js
const db = require('../config/database');
const { formatProdukRow } = require('../utils/formatter');
// ...
return result.rows.map(formatProdukRow);
```

**c. Pemuatan `.env` terduplikasi**

Sebelum — blok pembacaan `.env` yang sama ditulis berulang di `config/database.js`, `config/gemini.js`, dan `config/telegram.js`, serta nilai sensitif masih hardcode:

```js
// config/appConfig.js
module.exports = {
    port: process.env.PORT || 5173,
    secretKey: "stalin-store-secure-session-key",
    // ...
};
```

Sesudah — satu modul `config/env.js` dipakai semua modul konfigurasi, dan nilai dibaca dari environment:

```js
// config/env.js
function loadEnv() { /* memuat .env satu kali */ }
loadEnv();
module.exports = { loadEnv };
```

```js
// config/appConfig.js
require('./env');
module.exports = {
    port: Number(process.env.PORT) || 5173,
    secretKey: process.env.SESSION_SECRET || "stalin-store-secure-session-key",
    // ...
};
```

**d. Logger dan monitoring**

Sebelum (`middlewares/logger.js`):

```js
const logger = (req, res, next) => {
    const timestamp = formatDate();
    res.on('finish', () => {
        console.log(`[${timestamp}] ${req.method} ${req.originalUrl || req.url} - ${res.statusCode}`);
    });
    next();
};
```

Sesudah (`middlewares/logger.js`) — structured JSON log, `X-Request-Id`, pengukuran durasi, dan pencatatan metrik:

```js
const logEntry = {
    timestamp: new Date().toISOString(),
    request_id: requestId,
    method: req.method,
    path: req.path || req.url,
    status: res.statusCode,
    response_time_ms: durationMs
};
console.log(JSON.stringify(logEntry));
```

---

## 3. Minimal Dua Sesi Refactoring

### Refactoring Pertama — Perapian struktur project, helper, dan dokumen

- **Commit:** `Week15(review): review application code with assistant`
- **Bagian yang diperbaiki:** root duplicate files, `controllers/authController - Copy.js`, `uml/` → `docs/uml/`, `formatDbRow` → `formatProdukRow` di `utils/formatter.js`, `formatUserRow` di `models/userModel.js`, `seeder/categories.seed.js`, JSDoc awal pada `utils/formatter.js` dan `controllers/authController.js`, pembersihan exclude copy controller di `vitest.config.js`.
- **Alasan:** Berdasarkan temuan review: duplikasi file membingungkan developer lain, formatter bercampur dengan akses data, folder UML tidak terorganisir, dan file copy tidak terpakai.
- **Hasil:** Struktur folder lebih rapi dan konsisten, model hanya berisi logika akses data, formatter terpusat di `utils/formatter.js`, serta seluruh test lama tetap lulus (16 file / 181 test).

### Refactoring Kedua — Konfigurasi env, error handling, logging, dan monitoring

- **Commit:** `Week15(refactor): improve application structure and error handling`
- **Bagian yang diperbaiki:**
  - Menambahkan `config/env.js` sebagai pemuat `.env` terpusat.
  - Mengubah `config/appConfig.js`, `config/database.js`, `config/gemini.js`, `config/telegram.js` agar memakai modul tersebut.
  - Menambahkan `utils/metrics.js` (total request, status code, error 5xx, p50/p95/p99, RPS, memory usage).
  - Menulis ulang `middlewares/logger.js` menjadi structured logger JSON + `X-Request-Id` + pencatat metrik.
  - Menambahkan `controllers/healthController.js` dengan endpoint `GET /health`, `GET /ready`, `GET /api/metrics`.
  - Menambahkan `middlewares/errorHandler.js` (404 JSON untuk `/api/*`, 404 teks untuk halaman web, error handler global).
  - Memperbarui `app.js` (`require('./config/env')` di paling awal, `app.disable('x-powered-by')`, pemasangan `notFound` dan `errorHandler`), `routes/index.js` (mount endpoint monitoring), dan membersihkan import tidak terpakai di `controllers/mainController.js`.
- **Alasan:** Berdasarkan review: konfigurasi environment terduplikasi, logging belum memberikan informasi yang cukup untuk observability, belum ada monitoring performa, dan penanganan error 404/500 belum terpusat.
- **Hasil:** Aplikasi tetap berjalan dengan perilaku fitur yang sama, seluruh test lulus (16 file / 181 test saat itu), dan sekarang memiliki monitoring serta logging terstruktur sesuai ketentuan Week 15.

**Bukti perubahan:** commit `937ec3c` dan `af8b106` pada branch `main` repository ini.

---

## 4. Hasil Pengujian Ulang Setelah Refactoring

Setelah kedua sesi refactoring, dilakukan pengujian ulang terhadap fitur yang terdampak:

| Pengujian | Cakupan | Hasil |
|---|---|---|
| `npm test` (Vitest) setelah refactor pertama | Unit + integration test | **LULUS** — 16 file, 181 test |
| `npm test` (Vitest) setelah refactor kedua | Unit + integration test | **LULUS** — 16 file, 181 test |
| `npm test` setelah menambah test Week 15 | Unit test metrik + integration test monitoring (`/health`, `/ready`, `/api/metrics`, `X-Request-Id`, 404 API/web) | **LULUS** — 18 file, 192 test (output lengkap: [`week15-test-output.txt`](screenshots/week15-test-output.txt)) |
| `npm run test:e2e` pada server nyata (`PORT=4000`) | 7 skenario E2E berhasil & gagal | **7/7 PASS** |
| `node scripts/loadTest.js` pada server nyata | 200 request `/health` + 200 request `/` dengan concurrency 20 | **400/400 sukses (HTTP 200)**, 0 gagal, 0 timeout |
| Pengecekan data & respons | Respons API, halaman web, redirect auth, validasi input chat, error 404 | Berjalan sesuai harapan, tidak ada error yang mengganggu penggunaan |

Hasil detail E2E (lihat [`tugas/screenshots/week15-e2e-output.txt`](screenshots/week15-e2e-output.txt)):

```text
PASS | GET /health | status=200
PASS | GET / (halaman utama) | status=200
PASS | GET /api/produk | status=200 total=8
PASS | GET /api/produk/999999 (gagal 404) | status=404
PASS | GET /jual tanpa login (redirect) | status=302
PASS | POST /api/chat pesan kosong (gagal 400) | status=400
PASS | POST /api/chat pertanyaan valid (sukses 200) | status=200

SEMUA SKENARIO E2E LULUS
```

**Status:** Tidak ditemukan error yang mengganggu aplikasi. Satu-satunya peringatan saat startup adalah kegagalan autentikasi PostgreSQL (`password authentication failed for user "postgres"`) karena tidak ada `.env`/kredensial PostgreSQL di lingkungan pengujian; aplikasi otomatis beralih ke mode standalone data store dan seluruh fitur/pengujian berjalan normal.

---

## 5. Link Video End-to-End Testing

**Tautan video (GitHub):** [https://github.com/ranggarap/PAW-Project-StalinStore/blob/main/tugas/video/week15-e2e-demo.mp4](https://github.com/ranggarap/PAW-Project-StalinStore/blob/main/tugas/video/week15-e2e-demo.mp4)

**File video di repository:** [`tugas/video/week15-e2e-demo.mp4`](video/week15-e2e-demo.mp4) (± 63 detik, 1280×720, 1.07 MB).

Video merupakan screen recording aplikasi Stalin Store yang dijalankan sungguhan (`PORT=4000`) dan menampilkan rangkaian skenario berikut:

1. Halaman utama katalog dan pencarian produk `"laptop"`.
2. Membuka halaman detail produk.
3. **Login gagal** dengan password salah — pesan `"Email atau password yang Anda masukkan salah."` tampil.
4. **Login berhasil** dengan akun demo — diarahkan ke halaman profil.
5. **Validasi gagal** saat pasang iklan dengan nama terlalu pendek — server menolak dan menampilkan pesan error.
6. **Tambah iklan berhasil** dengan data valid — diarahkan ke halaman detail produk baru.
7. AI Assistant: pertanyaan valid seputar laptop mendapat respons berhasil, lalu pertanyaan di luar konteks (`"resep kue bolu"`) ditolak oleh guardrail.
8. Monitoring: halaman `GET /health` dan `GET /api/metrics` menampilkan status serta metrik performa aplikasi.

Skenario E2E otomatis yang dijalankan terhadap server nyata tersedia di [`scripts/e2eSmoke.js`](../scripts/e2eSmoke.js) dan outputnya di [`tugas/screenshots/week15-e2e-output.txt`](screenshots/week15-e2e-output.txt).

---

## 6. Konfigurasi dan Hasil Load Testing

**Script:** [`scripts/loadTest.js`](../scripts/loadTest.js) (Node.js murni, memakai modul bawaan `http`/`https`, keep-alive agent, tanpa library eksternal).

**Konfigurasi pengujian:**

| Parameter | Nilai |
|---|---|
| Target URL | `http://localhost:4000` (server Express nyata yang sedang berjalan) |
| Endpoint | `/health` dan `/` |
| Jumlah request | 200 request per endpoint (total 400 request) |
| Concurrency | 20 |
| Timeout per request | 5000 ms |
| Perintah | `node scripts/loadTest.js --url=http://localhost:4000 --requests=200 --concurrency=20 --endpoints=/health,/` |

**Hasil pengujian** (lihat [`tugas/screenshots/week15-load-test-output.txt`](screenshots/week15-load-test-output.txt)):

| Endpoint | p50 | p95 | p99 | RPS | HTTP Status |
|---|---|---|---|---|---|
| `/health` | 28.78 ms | 40.62 ms | 47.87 ms | 564.27 | 200: 200 |
| `/` | 157.27 ms | 195.61 ms | 198.32 ms | 122.37 | 200: 200 |

Rekap per endpoint dari script:

```text
- /health: requests=200, sukses=200, gagal=0, durasi=0.35s, error=-
- /: requests=200, sukses=200, gagal=0, durasi=1.63s, error=-
```

Catatan: `/health` lebih cepat karena hanya mengembalikan JSON status proses, sedangkan `/` merender halaman EJS katalog lengkap. Seluruh 400 request load test berhasil dengan HTTP 200, tanpa timeout atau error koneksi.

---

## 7. Analisis Log, Error, dan Kendala

### 7.1 Status pengujian

Selama pengujian Week 15, server nyata dijalankan pada `PORT=4000` tanpa `.env` dan tanpa PostgreSQL aktif. Server tetap melayani request melalui fallback in-memory data store.

### 7.2 Rekapitulasi HTTP status

Snapshot `GET /api/metrics` diambil setelah E2E test, load testing, dan pengecekan halaman (`tugas/screenshots/week15-metrics-response.json`):

| Status | Jumlah | Keterangan |
|---|---|---|
| 200 OK | 405 | Request berhasil (load test `/health` 200, `/` 200, E2E sukses, cek health/metrics). |
| 302 Found | 1 | Redirect dari `GET /jual` tanpa login ke `/login?redirect=...` (skenario E2E gagal/terlindungi). |
| 400 Bad Request | 1 | Validasi `POST /api/chat` dengan pesan kosong (skenario E2E gagal). |
| 404 Not Found | 1 | `GET /api/produk/999999` produk tidak ada (skenario E2E gagal). |
| 5xx | 0 | Tidak ada server error. |
| Timeout | 0 | Tidak ada request yang melewati batas waktu. |
| Gagal terhubung | 0 | Tidak ada error koneksi pada load testing. |
| **Total request tercatat** | **408** | Termasuk request tambahan ke `/health` dan `/api/metrics` sebelum snapshot. |

Metrik lain pada snapshot tersebut:

- Latensi keseluruhan (408 sampel): p50 `3.56 ms`, p95 `9.37 ms`, p99 `12.94 ms`, rata-rata `4.14 ms`.
- RPS rata-rata sejak server mulai: `14.1`.
- Memory usage: RSS `75.18 MB` (`78,827,520` byte), heapUsed `16.79 MB` (`17,602,800` byte).
- Uptime saat snapshot: `28.93` detik.
- `error5xx`: `0`.

### 7.3 Contoh structured request log

Dari `tugas/screenshots/week15-request-log-sample.txt` (format JSON per baris, tanpa password/token/API key):

```json
{"timestamp":"2026-12-27T14:36:11.392Z","request_id":"req-776827f0b377","method":"GET","path":"/","status":200,"response_time_ms":12.94}
{"timestamp":"2026-12-27T14:36:12.997Z","request_id":"req-6c46aab4e0be","method":"GET","path":"/","status":200,"response_time_ms":6.76}
{"timestamp":"2026-12-27T14:36:18.696Z","request_id":"req-28dd3cbdba48","method":"GET","path":"/api/metrics","status":200,"response_time_ms":2.17}
```

### 7.4 Error berulang dan kendala

1. **Kegagalan koneksi PostgreSQL saat startup:** `password authentication failed for user "postgres"`. Muncul satu kali saat inisialisasi karena tidak ada `.env`/kredensial PostgreSQL di lingkungan pengujian. Aplikasi menangani dengan berpindah ke Mode Standalone Data Store; `/ready` melaporkan `database.status: "fallback"`. Tidak memengaruhi request.
2. **Google Gemini tidak terkonfigurasi:** `GEMINI_API_KEY` kosong, sehingga AI Assistant memakai Intelligent Fallback Engine. Request `POST /api/chat` tetap mengembalikan 200 untuk pertanyaan valid dan 400 untuk pesan kosong.
3. **Telegram tidak terkonfigurasi:** `TELEGRAM_BOT_TOKEN`/`TELEGRAM_CHAT_ID` kosong, sehingga bot tidak melakukan polling dan notifikasi tidak dikirim; proses bisnis tetap berjalan normal.
4. **Tidak ada error 5xx, timeout, atau koneksi gagal** selama load testing dan E2E. Pengujian berjalan tanpa error pada aplikasi.

---

## 8. Implementasi JSDoc

JSDoc ditambahkan/diperbarui pada fungsi-fungsi penting berikut:

- `utils/formatter.js`: `formatRupiah`, `formatDate`, `formatTanggalLokal`, `formatUserRow`, `formatProdukRow`.
- `utils/metrics.js`: `round`, `percentile`, `recordRequest`, `getMetrics`, `resetMetrics`.
- `utils/validator.js`: `sanitizeText`, `stripHtmlTags`, `parseHarga`, `validateProdukInput`, `validateRegisterInput`, `validateProfileInput`.
- `middlewares/logger.js`: `generateRequestId`, middleware `logger`.
- `middlewares/errorHandler.js`: `notFound`, `errorHandler`.
- `controllers/mainController.js`: `getHomePage`, `getDetailProduk`, `postJualProduk`, `getProdukAPI`, `createProdukAPI`, `updateProdukAPI`, dll.
- `controllers/authController.js`: `postLogin`, `postRegister`, `postUpdateProfile`, dll.
- `controllers/chat.controller.js`: `postChatMessage`.
- `controllers/healthController.js`: `getHealth`, `getReady`, `getMetrics`.
- `models/produkModel.js`: `getAll`, `getById`, `create`, `update`, `delete`, `toggleStok`, `getByUserId`, `count`.
- `models/userModel.js`: `findByEmail`, `createUser`, `updateProfile`.
- `config/env.js`: `loadEnv`.
- `scripts/e2eSmoke.js` dan `scripts/loadTest.js`: fungsi-fungsi utama.

**Contoh implementasi JSDoc di aplikasi** (`models/produkModel.js`):

```js
/**
 * READ DETAIL: Mengambil satu data produk berdasarkan ID.
 * @param {number|string} id - ID produk.
 * @returns {Promise<Object|null>} Data produk atau null bila tidak ditemukan.
 */
async getById(id) {
    const numId = Number(id);
    if (isNaN(numId)) return null;
    // implementasi query database dengan fallback in-memory
}
```

Contoh lainnya (`utils/metrics.js`):

```js
/**
 * Mencatat satu request yang selesai diproses.
 * @param {number} statusCode - HTTP status code respons.
 * @param {number} durationMs - Durasi pemrosesan request dalam milidetik.
 * @returns {void}
 */
function recordRequest(statusCode, durationMs) {
    // menambah total request, status code, error 5xx, dan sampel durasi
}
```

---

## 9. Ringkasan Perubahan README.md dan Dokumentasi Aplikasi

`README.md` ditulis ulang agar sesuai dengan kondisi aplikasi saat ini (sebelumnya hanya berisi kumpulan gambar/screenshot dan catatan singkat Telegram/UML). Perubahan utama:

- **Nama aplikasi dan deskripsi** Stalin Store beserta ringkasan fitur utama yang benar-benar tersedia.
- **Fitur utama:** katalog dengan filter, auth/profil, CRUD web, REST API, AI Assistant + fallback, integrasi Telegram, monitoring/logging Week 15, pengujian dan load testing.
- **Teknologi dan dependency:** Express 5, EJS 7, `pg`, Vitest, Supertest, `@vitest/coverage-v8` sesuai `package.json`.
- **Struktur folder:** penjelasan isi folder `config`, `controllers`, `middlewares`, `models`, `services`, `routes`, `utils`, `views`, `scripts`, `seeder`, `database`, `tests`, `docs`, dan `tugas`.
- **Persyaratan dan konfigurasi environment:** tabel/daftar variabel dari `.env.example` (`PORT`, `DB_*`, `SESSION_SECRET`, `GEMINI_*`, `TELEGRAM_*`) beserta perilaku fallback bila PostgreSQL/Gemini/Telegram tidak dikonfigurasi.
- **Perintah instalasi dan menjalankan aplikasi:** `npm install`, `npm start`, `npm run dev`.
- **Daftar endpoint aktual:** halaman web, REST API (`/api/status`, `/api/produk`, `/api/chat`), dan monitoring (`/health`, `/ready`, `/api/metrics`) beserta penjelasan `X-Request-Id` dan format structured log JSON.
- **Informasi pengujian:** `npm test`, `npm run test:unit`, `npm run test:integration`, `npm run test:coverage`, `npm run test:e2e`, load test dengan `scripts/loadTest.js`, dan `npm run test:telegram-simulation`, termasuk contoh hasil load testing.
- **Dokumentasi:** tautan ke `tugas/week15-tugas.md`, `docs/uml/`, dan bukti output pengujian di `tugas/screenshots/`.

Selain README, `.env.example` diperbarui untuk mencantumkan variabel opsional Gemini (`GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_TIMEOUT_MS`) agar selaras dengan `config/gemini.js`.

Dokumentasi ini sesuai dengan kondisi aplikasi saat ini; tidak ada fitur, endpoint, perintah, atau konfigurasi yang tidak tersedia yang dicantumkan.
