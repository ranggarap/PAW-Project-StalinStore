# PPAW Week 11 — Implementasi Unit Testing, Integration Testing & Code Coverage

**Project:** Stalin Store — marketplace hardware bekas/baru (Express 5 + EJS + PostgreSQL dengan fallback data store)
**Repository:** `PAW-Project-StalinStore`
**Test runner:** Vitest + Supertest + `@vitest/coverage-v8`

---

## 1. Ringkasan

Melanjutkan project Week 10 tanpa membuat repository baru. Fitur yang sudah ada dipertahankan, lalu ditambahkan pengujian otomatis untuk:

- utility (`formatRupiah`, `formatDate`, `formatTanggalLokal`),
- middleware (`validateChatInput`, `sessionMiddleware`, `requireAuth`, `logger`),
- model (`produkModel`, `userModel`) baik mode **standalone** maupun mode **PostgreSQL** (query dimock),
- service AI (`gemini.service.js`: guardrail, grounding katalog, ekstraksi kartu produk, fallback engine, pemanggilan REST API Gemini),
- controller web & REST API (`mainController`, `authController`, `chat.controller`),
- alur integrasi endpoint HTTP: katalog/CRUD produk, autentikasi + CRUD web, dan AI Assistant.

Seluruh pengujian dijalankan otomatis melalui Vitest. Pengujian **tidak memerlukan PostgreSQL maupun API key Gemini yang aktif**: aplikasi memakai data store fallback dan Intelligent Fallback Engine.

---

## 2. Struktur folder testing

```text
project/
├── tests/
│   ├── unit/
│   │   ├── config/
│   │   │   └── geminiConfig.test.js
│   │   ├── controllers/
│   │   │   ├── authController.test.js
│   │   │   ├── chat.controller.test.js
│   │   │   └── mainController.test.js
│   │   ├── middlewares/
│   │   │   └── validateChatInput.test.js
│   │   ├── models/
│   │   │   ├── produkModel.test.js
│   │   │   └── userModel.test.js
│   │   ├── services/
│   │   │   └── gemini.service.test.js
│   │   └── utils/
│   │       └── formatter.test.js
│   ├── integration/
│   │   ├── auth.test.js
│   │   ├── chat.test.js
│   │   └── products.test.js
│   ├── fixtures/
│   │   ├── products.js
│   │   └── users.js
│   └── setup/
│       ├── test-setup.js       # konfigurasi awal (NODE_ENV=test)
│       └── mockExpress.js      # helper req/res tiruan untuk unit test controller
├── vitest.config.js
├── package.json
└── tugas/
    ├── week11-tugas.md
    └── screenshots/
        ├── unit-testing.png
        ├── integration-testing.png
        └── code-coverage.png
```

Skrip lama `tests/crud.test.js` tetap disimpan (dapat dijalankan dengan `npm run test:legacy`) tetapi **dikeluarkan dari daftar test Vitest** karena skrip tersebut memanggil `process.exit()` dan `setTimeout()` sendiri.

---

## 3. Cara menjalankan pengujian

```bash
npm install                 # sekali saja, termasuk vitest/supertest/coverage
npm test                    # seluruh unit + integration test
npm run test:unit           # hanya unit test
npm run test:integration    # hanya integration test
npm run test:coverage       # seluruh test + laporan coverage
```

Hasil coverage juga tersedia dalam bentuk HTML di folder `coverage/` (`coverage/index.html`).

---

## 4. Target unit testing

| File test | Unit yang diuji | Kondisi normal | Kondisi error / batas | Mock / stub |
|---|---|---|---|---|
| `utils/formatter.test.js` | `formatRupiah`, `formatDate`, `formatTanggalLokal` | Harga besar, tanggal valid | Input bukan angka, tanggal invalid | — |
| `middlewares/validateChatInput.test.js` | Validasi pesan chat | Sanitasi tag HTML, `next()` dipanggil | Pesan kosong, bukan string, > 500 karakter, prompt injection (EN/ID) | `req`/`res`/`next` tiruan |
| `config/geminiConfig.test.js` | Getter `isConfigured` | API key valid | Key kosong, pendek, placeholder | Mutations nilai `apiKey` |
| `models/produkModel.test.js` | `getAll`, `getById`, `create`, `update`, `delete`, `toggleStok`, `getByUserId`, `count` | CRUD pada data store, filter q/kategori/lokasi | ID invalid, data tidak ada, query DB gagal (fallback) | `db.isConnected` & `db.query` di-*spy* |
| `models/userModel.test.js` | `findByEmail`, `findById`, `createUser`, `updateProfile` | Email case-insensitive, create/update | Email tidak ada, ID invalid, query DB gagal | `db.isConnected` & `db.query` di-*spy* |
| `services/gemini.service.test.js` | `buildCatalogContext`, `buildSystemInstruction`, `extractProductCards`, `generateResponse`, `callGeminiApi`, `runIntelligentFallback` | Substitusi stok habis, PC builder, katalog, sapaan, jawaban Gemini | Topik di luar konteks, nego harga, API gagal/timeout/kosong | `produkModel.getAll`, `callGeminiApi`, `fetch` global, `isConfigured` |
| `controllers/mainController.test.js` | 15 fungsi controller katalog/API | Status API, CRUD API, render EJS, redirect form | Payload invalid, 404, exception model → 500 | `produkModel` di-*spy* |
| `controllers/authController.test.js` | Login, register, logout, profil | Login sukses, register sukses, update profil | Password salah, email duplikat, field kosong, exception | `userModel`, `produkModel` di-*spy* |
| `controllers/chat.controller.test.js` | `postChatMessage`, `getChatPage` | Response sukses + `sanitizedMessage` | Service error → 500 + kontak admin | `geminiService.generateResponse` di-*spy* |

Catatan teknis: karena project berformat **CommonJS**, modul aplikasi diambil di dalam test melalui `createRequire(import.meta.url)`. Hal ini memastikan `spy`/`mock` diterapkan pada instance modul yang sama dengan yang dipakai controller/service (bukan salinan hasil transformasi Vite).

---

## 5. Target integration testing

| File test | Alur yang diuji | Interaksi komponen | Kasus berhasil | Kasus gagal |
|---|---|---|---|---|
| `products.test.js` | REST API produk | route → controller → model → response JSON | `GET /api/status`, `GET/POST/PUT/DELETE /api/produk` | 400 payload invalid, 404 ID tidak ada |
| `auth.test.js` | Autentikasi & CRUD web | session middleware → `requireAuth` → controller → model → view EJS | login sukses → `/profile` → `/jual` → logout; create → detail → edit → toggle → delete | redirect ke `/login` saat belum login, password salah, email duplikat |
| `chat.test.js` | AI Assistant | route → `validateChatInput` → controller → service → katalog → response JSON | rekomendasi laptop, panduan rakit PC, halaman `/chat` | pesan kosong/>500 char → 400; prompt injection & topik luar konteks → guardrail aktif |

Permintaan HTTP dikirim dengan **Supertest** (`request(app)` / `request.agent(app)`) sehingga cookie session terjaga antar request tanpa membuka port server. Data uji dibuat dan dihapus kembali di dalam test (`afterAll` / alur CRUD), sehingga data aplikasi utama tidak rusak.

---

## 6. Hasil eksekusi pengujian

### Screenshot 1 — Unit Testing

`npm run test:unit -- --reporter=verbose` — 9 file test, **116 test passed** (beberapa baris output dipangkas agar mudah dibaca; ringkasan tetap menampilkan total seluruh test).

![Hasil unit testing](screenshots/unit-testing.png)

### Screenshot 2 — Integration Testing

`npm run test:integration -- --reporter=verbose` — 3 file test, **25 test passed**. Tampak log request HTTP (`GET /api/status - 200`, `POST /api/chat - 400`, `POST /produk/9/delete - 302`, dll.) yang membuktikan interaksi route → controller → model → response.

![Hasil integration testing](screenshots/integration-testing.png)

### Screenshot 3 — Code Coverage

`npm run test:coverage` — 12 file test, **141 test passed**, laporan coverage V8.

![Hasil code coverage](screenshots/code-coverage.png)

---

## 7. Hasil code coverage

| Jenis coverage | Persentase | Cakupan |
|---|---:|---|
| Statements | **92,81 %** | 646 / 696 |
| Branches | **88,63 %** | 382 / 431 |
| Functions | **92,3 %** | 84 / 91 |
| Lines | **93,68 %** | 608 / 649 |

Cakupan per area:

| Area | Stmts | Branch | Funcs | Lines |
|---|---:|---:|---:|---:|
| Controllers | 100 % | 95,69 % | 100 % | 100 % |
| Middlewares | 98,52 % | 85,71 % | 100 % | 100 % |
| Models | 92,79 % | 88,08 % | 100 % | 93,75 % |
| Services | 91,17 % | 96,55 % | 83,33 % | 94,18 % |

**Bagian yang belum tercakup:**

- `app.js` (baris 32–44, 52): fungsi `startServer()` sengaja tidak dijalankan saat test agar Vitest/Supertest tidak membuka port `5173` dan tidak membuka koneksi PostgreSQL. Bootstrap server memang bukan target unit/integration test.
- `config/gemini.js`: cabang pembacaan `.env` (baris 1–13) tidak dieksekusi karena file `.env` tidak ada di lingkungan test; logika `isConfigured` sudah diuji terpisah.
- Cabang `catch` pada jaringan DB tertentu di model serta beberapa cabang fallback AI (mis. respons Gemini kosong) sudah memiliki test, namun masih ada beberapa baris defensif yang jarang tercapai.

Perbaikan yang dilakukan setelah melihat laporan pertama: menambah unit test konfigurasi Gemini, memakai `createRequire` agar mock benar-benar mengenai modul CommonJS, serta mengecualikan file cadangan `controllers/authController - Copy.js` dari perhitungan coverage.

---

## 8. Perubahan kode pendukung

- `app.js`: `startServer()` kini dipanggil hanya bila `process.env.NODE_ENV !== 'test'`. Aplikasi normal (`npm start`) tidak berubah.
- `package.json`: script `test`, `test:unit`, `test:integration`, `test:watch`, `test:coverage`, dan `test:legacy`.
- `vitest.config.js`: konfigurasi runner, environment Node, setup file, pemisahan include/exclude, dan coverage provider V8.
- `tests/setup/test-setup.js`: menandai mode test dan meredam log error dari skenario negatif yang memang diuji.

---

## 9. Commit

Perubahan dikerjakan dengan commit bertanda `Week11`:

```text
Week11(test): configure vitest, code coverage, fixtures, and test scripts
Week11(test): implement unit testing for utils, middlewares, models, services, and controllers
Week11(test): add integration testing for products, auth, and AI chat endpoints
Week11(test): document test results with screenshots
```

> Test Your Code, Trust Your Application.
