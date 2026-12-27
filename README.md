# Stalin Store

Stalin Store adalah aplikasi marketplace jual-beli komputer dan hardware (laptop, komponen PC, monitor, aksesoris gaming) berbasis **Express.js + EJS (MVC)** dengan database **PostgreSQL**. Aplikasi menyediakan katalog produk, autentikasi pengguna, CRUD iklan produk, REST API JSON, AI Assistant berbasis Google Gemini (dengan fallback engine lokal), integrasi notifikasi & bot command Telegram, serta monitoring performa dan structured request logging.

Aplikasi tetap dapat berjalan dalam **mode standalone (in-memory fallback)** ketika PostgreSQL tidak tersedia, sehingga seluruh fitur utama dan pengujian tetap dapat dijalankan.

## Fitur Utama

- **Katalog produk**: halaman utama dengan pencarian (`q`) serta filter kategori dan lokasi (`GET /`), halaman detail produk (`GET /produk/:id`).
- **Autentikasi & profil**: registrasi, login, logout, session, dan pembaruan profil (`/login`, `/register`, `/logout`, `/profile`).
- **CRUD iklan produk (web)**: pasang iklan, edit, hapus, dan toggle status stok (`/jual`, `/produk/:id/edit`, `/produk/:id/delete`, `/produk/:id/toggle-stok`).
- **REST API CRUD**: endpoint JSON untuk status server dan operasi produk (`/api/status`, `/api/produk`).
- **AI Assistant**: halaman `/chat` dan endpoint `POST /api/chat` dengan validasi input, guardrail prompt injection, grounding katalog, serta fallback engine bila `GEMINI_API_KEY` belum dikonfigurasi.
- **Integrasi Telegram**: notifikasi otomatis untuk iklan baru, perubahan stok, dan registrasi pengguna; bot command `/start`, `/help`, `/stok`, `/ringkasan` melalui long polling.
- **Monitoring & logging (Week 15)**: header `X-Request-Id`, structured JSON request log, endpoint `/health`, `/ready`, `/api/metrics` (latensi p50/p95/p99, total request, status HTTP, error 5xx, penggunaan memori).
- **Pengujian & load testing**: unit/integration test dengan Vitest + Supertest, smoke test E2E terhadap server berjalan, dan script load testing HTTP berbasis Node.js.

## Teknologi dan Dependency

**Runtime**
- Node.js v22+ (memanfaatkan `fetch` dan `process.loadEnvFile` bila tersedia)
- Express `^5.3.0`
- EJS `^7.0.2`
- PostgreSQL driver `pg` `^8.13.1`
- Tailwind CSS (CDN) untuk tampilan halaman EJS

**Pengujian**
- Vitest `^5.1.2`
- Supertest `^7.3.2`
- `@vitest/coverage-v8` `^5.1.2`

Catatan: daftar dependency aktual dapat dilihat di `package.json`. Token Telegram dan API key Gemini dibaca dari environment variable, bukan di-hardcode.

## Struktur Folder

```text
.
├── app.js                      # Entry point Express, middleware global, startServer()
├── config/
│   ├── env.js                  # Pemuatan .env terpusat
│   ├── appConfig.js            # Konfigurasi aplikasi (PORT, SESSION_SECRET, kategori, lokasi)
│   ├── database.js             # Pool PostgreSQL + status koneksi
│   ├── gemini.js               # Konfigurasi Google Gemini
│   └── telegram.js             # Konfigurasi Telegram Bot
├── controllers/
│   ├── mainController.js       # Halaman web + REST API produk
│   ├── authController.js       # Login, register, logout, profil
│   ├── chat.controller.js      # Halaman & API AI Assistant
│   └── healthController.js     # /health, /ready, /api/metrics
├── middlewares/
│   ├── auth.js                 # Session middleware & requireAuth
│   ├── logger.js               # X-Request-Id, durasi request, structured log, metrik
│   ├── errorHandler.js         # 404 & error handler global
│   └── validateChatInput.js    # Validasi & guardrail input chat
├── models/
│   ├── produkModel.js          # Query produk + fallback in-memory
│   └── userModel.js            # Query user + fallback in-memory
├── services/
│   ├── gemini.service.js       # Integrasi Gemini, guardrail, fallback engine
│   ├── telegram.service.js     # Klien Telegram Bot API
│   ├── telegramNotification.service.js
│   └── telegramBot.service.js  # Command handler + long polling
├── routes/
│   ├── index.js                # Route web, REST API, monitoring
│   └── chat.routes.js          # Route AI Assistant
├── utils/
│   ├── formatter.js            # formatRupiah, formatDate, formatUserRow, formatProdukRow
│   ├── validator.js            # Validasi & sanitasi input server-side
│   └── metrics.js              # Pencatat metrik in-memory
├── views/                      # Template EJS (index, detail, jual, edit, login, register, profile, chat)
├── scripts/
│   ├── e2eSmoke.js             # Smoke test E2E terhadap server berjalan
│   └── loadTest.js             # Script load testing HTTP
├── seeder/
│   └── categories.seed.js      # Data kategori untuk seed database
├── database/                   # Skema/seed SQL
├── tests/                      # Unit test, integration test, fixtures, simulasi
├── docs/                       # Dokumen UML (structural & behavior)
├── tugas/                      # Laporan praktikum mingguan + screenshot
└── .env.example                # Contoh konfigurasi environment
```

## Persyaratan dan Konfigurasi Environment

1. Node.js v22 atau lebih baru.
2. PostgreSQL (opsional; bila tidak tersedia aplikasi otomatis memakai in-memory fallback).
3. Salin `.env.example` menjadi `.env`, lalu sesuaikan nilainya. File `.env` sudah di-ignore oleh Git.

```env
# Port server Express (default 5173 bila PORT tidak diisi)
PORT=4000

# Koneksi PostgreSQL (opsional bila memakai fallback)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=products_db
DB_USER=postgres
DB_PASS=postgres

# Secret key session
SESSION_SECRET=ganti-dengan-secret-anda

# Google Gemini (opsional; bila kosong memakai fallback engine)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash
GEMINI_TIMEOUT_MS=8000

# Telegram Bot (opsional)
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
TELEGRAM_ADMIN_CHAT_IDS=
TELEGRAM_POLLING_ENABLED=true
# TELEGRAM_API_BASE=https://api.telegram.org
```

- `SESSION_SECRET`, `GEMINI_API_KEY`, dan token Telegram **tidak boleh** di-commit.
- Bila PostgreSQL gagal terhubung, aplikasi menampilkan peringatan dan berjalan dengan data store in-memory.
- Bila `GEMINI_API_KEY` kosong/tidak valid, AI Assistant memakai Intelligent Fallback Engine.
- Bila token/chat ID Telegram kosong, notifikasi tidak dikirim dan bot tidak melakukan polling.

## Instalasi dan Menjalankan Aplikasi

```bash
# Install dependency
npm install

# Salin konfigurasi environment
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env

# Jalankan server
npm start

# Mode development (auto reload)
npm run dev
```

Server default berjalan di `http://localhost:5173` (atau sesuai `PORT` pada `.env`). Contoh dengan `PORT=4000`: `http://localhost:4000`.

Akun contoh pada fallback data store: `user@stalinstore.com` / `password123`.

## Endpoint Aplikasi

### Halaman Web
| Method | Path | Keterangan |
|---|---|---|
| GET | `/` | Halaman utama katalog produk |
| GET | `/produk/:id` | Detail produk |
| GET | `/jual` | Form pasang iklan (perlu login) |
| POST | `/jual` | Simpan produk baru (perlu login) |
| GET | `/produk/:id/edit` | Form edit produk (perlu login) |
| POST | `/produk/:id/edit` | Simpan perubahan produk (perlu login) |
| POST | `/produk/:id/delete` | Hapus produk (perlu login) |
| POST | `/produk/:id/toggle-stok` | Toggle status stok (perlu login) |
| GET | `/login`, `/register` | Halaman login & registrasi |
| POST | `/login`, `/register` | Proses login & registrasi |
| GET | `/logout` | Logout |
| GET | `/profile` | Halaman profil (perlu login) |
| POST | `/profile` | Update profil (perlu login) |
| GET | `/chat` | Halaman AI Assistant |

### REST API
| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/status` | Status server dan database |
| GET | `/api/produk` | Daftar produk (mendukung `q`, `kategori`, `lokasi`) |
| GET | `/api/produk/:id` | Detail produk |
| POST | `/api/produk` | Tambah produk baru |
| PUT | `/api/produk/:id` | Update produk (partial) |
| DELETE | `/api/produk/:id` | Hapus produk |
| POST | `/api/chat` | Kirim pesan ke AI Assistant |

### Monitoring (Week 15)
| Method | Path | Keterangan |
|---|---|---|
| GET | `/health` | Liveness proses aplikasi |
| GET | `/ready` | Readiness aplikasi + status database (`up`/`fallback`) |
| GET | `/api/metrics` | Ringkasan metrik: total request, status, 5xx, p50/p95/p99, RPS, memori |

Setiap respons menyertakan header `X-Request-Id` (diteruskan bila klien mengirim ID valid). Log request berformat JSON:

```json
{"timestamp":"2026-12-27T14:36:11.392Z","request_id":"req-776827f0b377","method":"GET","path":"/","status":200,"response_time_ms":12.94}
```

Log tidak mencatat body request, password, token, atau API key.

## Pengujian

```bash
# Unit + integration test (Vitest, 18 file / 192 test)
npm test

# Hanya unit / integration
npm run test:unit
npm run test:integration

# Coverage (hasil di folder coverage/, tidak di-commit)
npm run test:coverage

# E2E smoke test terhadap server yang sedang berjalan
# Jalankan server terlebih dahulu (misalnya PORT=4000 npm start)
$env:E2E_BASE_URL='http://localhost:4000'; npm run test:e2e

# Load testing terhadap server berjalan
node scripts/loadTest.js --url=http://localhost:4000 --requests=200 --concurrency=20 --endpoints=/health,/

# Simulasi Telegram dengan mock Bot API lokal
npm run test:telegram-simulation
```

Contoh hasil load testing (200 request/endpoint, concurrency 20, target `http://localhost:4000`):

| Endpoint | p50 | p95 | p99 | RPS | HTTP Status |
|---|---|---|---|---|---|
| `/health` | 28.78 ms | 40.62 ms | 47.87 ms | 564.27 | 200: 200 |
| `/` | 157.27 ms | 195.61 ms | 198.32 ms | 122.37 | 200: 200 |

## Dokumentasi

- Laporan praktikum mingguan ada di folder [`tugas/`](tugas/), termasuk laporan Week 15 di [`tugas/week15-tugas.md`](tugas/week15-tugas.md).
- Diagram UML (structural & behavior) ada di folder [`docs/uml/`](docs/uml/).
- Bukti output pengujian, load testing, metrik, dan contoh log Week 15 ada di [`tugas/screenshots/`](tugas/screenshots/).
- Video screen recording E2E Testing Week 15 ada di [`tugas/video/week15-e2e-demo.mp4`](tugas/video/week15-e2e-demo.mp4).
