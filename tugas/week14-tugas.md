# Week 14 — Integrasi Telegram Bot pada Stalin Store

## 1. Identitas

- **Nama:** Rangga Fadhilah Akbar
- **NIM:** 20240140211
- **Kelompok:** PPAW — Stalin Store
- **Repository:** `PAW-Project-StalinStore` (lanjutan repository Week 13, tanpa membuat repository baru)
- **Tanggal pengujian:** 20 Desember 2026
- **Lingkungan:** Node.js v22.23.4, Express 5, EJS, Vitest 5, PostgreSQL dengan fallback data store

> **Catatan kejujuran:** Token bot Telegram asli tidak tersedia di lingkungan pengerjaan ini dan tidak ada kredensial yang ditulis ke repository. Karena itu, seluruh pengujian end-to-end pada laporan ini dijalankan terhadap **aplikasi Express Stalin Store sungguhan** yang diarahkan ke **mock Telegram Bot API lokal** melalui `TELEGRAM_API_BASE`. Mock tersebut mengimplementasikan protokol yang sama dengan Bot API: `getMe`, `getUpdates` (long polling), dan `sendMessage`. Tangkapan layar yang disertakan berasal dari hasil simulasi nyata tersebut dan diberi label simulasi — bukan tangkapan layar aplikasi Telegram asli. Langkah verifikasi dengan bot asli tersedia di bagian 8.

---

## 2. Ringkasan implementasi

Integrasi Telegram tidak berdiri sendiri sebagai bot terpisah. Backend aplikasi web memakai **service yang sama** (`services/telegram.service.js` dan `services/telegramNotification.service.js`) untuk dua arah komunikasi:

| Arah | Pemicu | Implementasi |
|---|---|---|
| Aplikasi → Admin | Proses bisnis berhasil: pasang iklan (`POST /jual`, `POST /api/produk`), toggle stok, registrasi akun | Controller memanggil `telegramNotification.service` setelah model berhasil menyimpan data |
| Admin → Aplikasi | Command Telegram `/start`, `/help`, `/stok`, `/ringkasan` | `telegramBot.service` menerima update via long polling lalu mengambil data dari `produkModel` |

Struktur file baru:

```text
config/
  telegram.js                        # Konfigurasi env & daftar admin (tanpa hardcode token)
services/
  telegram.service.js                # Klien Bot API + notifikasi aman + chunking pesan (DRY)
  telegramNotification.service.js    # Template pesan notifikasi proses bisnis (DRY)
  telegramBot.service.js             # Command handler + long polling single-instance
controllers/
  mainController.js                  # Hook notifikasi setelah create produk & toggle stok
  authController.js                  # Hook notifikasi setelah registrasi berhasil
tests/
  unit/config/telegramConfig.test.js
  unit/services/telegramService.test.js
  unit/services/telegramBot.test.js
  integration/telegram.test.js
  telegram-simulation.js             # Simulasi end-to-end dengan mock Bot API lokal
```

### Prinsip DRY (reuse service bersama)

- **Satu klien transport** (`telegram.service.js`) dipakai oleh notifikasi proses bisnis maupun balasan bot command. Tidak ada pemanggilan `fetch` ke Telegram di controller atau di handler command.
- **Satu sumber data** (`produkModel`) dipakai oleh halaman web, REST API, notifikasi, dan command `/stok` serta `/ringkasan`.
- **Satu formatter** (`utils/formatter.js`) dipakai untuk format Rupiah di web dan di pesan Telegram.
- **Satu formatter notifikasi** (`telegramNotification.service.js`) dipakai oleh `mainController` (web & REST API) dan `authController`, sehingga perubahan template cukup dilakukan di satu tempat.
- **Sanitasi token** (`sanitizeError`) dan **pemecahan pesan panjang** (`chunkText`, batas Telegram 4096 karakter) dipusatkan di `telegram.service.js`.

---

## 3. Pembuatan Telegram Bot

### 3.1 Langkah pembuatan bot melalui BotFather

1. Buka Telegram, cari akun resmi **@BotFather**.
2. Kirim perintah `/newbot`.
3. Isi nama bot (contoh: `Stalin Store Notifier`) dan username bot yang berakhiran `bot` (contoh: `stalin_store_notifier_bot`).
4. Simpan **token bot** yang diberikan BotFather. Token tidak boleh di-commit ke repository.
5. Buka bot yang sudah dibuat dan kirim pesan awal (misalnya `/start`) agar bot mengenali percakapan.
6. Dapatkan **Chat ID admin**, misalnya dengan memeriksa update melalui Bot API atau memakai bot pemeriksa chat ID. Chat ID ini menjadi tujuan notifikasi (`TELEGRAM_CHAT_ID`).
7. (Opsional) Tambahkan Chat ID admin lain melalui `TELEGRAM_ADMIN_CHAT_IDS` jika command administratif perlu diakses lebih dari satu orang.

### 3.2 Tangkapan layar BotFather

> **Belum tersedia pada lingkungan pengerjaan ini.** Pembuatan bot melalui BotFather memerlukan akun Telegram pribadi dan tidak dapat dilakukan otomatis dari lingkungan tanpa kredensial. Tangkapan layar palsu tidak dibuat. Setelah bot asli dibuat, letakkan screenshot BotFather pada path berikut lalu referensikan di laporan ini:
>
> `tugas/screenshots/week14-00-botfather.png`

---

## 4. Konfigurasi environment

Konfigurasi terpusat berada di `config/telegram.js` dan dibaca dari file `.env` (sudah masuk `.gitignore`). Contoh variabel tanpa nilai rahasia tersedia di `.env.example`:

```env
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
TELEGRAM_ADMIN_CHAT_IDS=
TELEGRAM_POLLING_ENABLED=true
# TELEGRAM_API_BASE=https://api.telegram.org
```

Penjelasan:

| Variabel | Fungsi | Keamanan / catatan |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Token bot dari BotFather untuk memanggil Bot API | Hanya disimpan di `.env`; tidak pernah ditulis di source code, log, atau pesan error (disanitasi menjadi `***`) |
| `TELEGRAM_CHAT_ID` | Chat ID admin penerima notifikasi | Otomatis dianggap admin pada daftar izin command |
| `TELEGRAM_ADMIN_CHAT_IDS` | Daftar Chat ID admin tambahan, dipisah koma | Opsional; dipakai untuk membatasi command administratif |
| `TELEGRAM_POLLING_ENABLED` | `false` untuk menonaktifkan long polling | Notifikasi tetap dapat dikirim meski polling dimatikan |
| `TELEGRAM_API_BASE` | Override base URL Bot API | Opsional; dipakai untuk pengujian dengan mock lokal (default `https://api.telegram.org`) |

Validasi konfigurasi:

- `isTokenValid` menolak token kosong, terlalu pendek, atau placeholder (`your_...`).
- `isConfigured` mensyaratkan token valid **dan** `TELEGRAM_CHAT_ID` valid agar notifikasi dikirim.
- `isAdminChat(chatId)` hanya mengizinkan Chat ID yang ada di daftar admin; jika daftar kosong, command administratif tertutup untuk semua chat.
- `.env` tidak pernah diunggah; `.env.example` hanya berisi placeholder.

---

## 5. Notifikasi otomatis dari proses bisnis

### 5.1 Proses bisnis yang memicu notifikasi

| Proses bisnis | Endpoint / aksi | Saat notifikasi dikirim | Pesan |
|---|---|---|---|
| Pasang iklan produk baru (web) | `POST /jual` (`mainController.postJualProduk`) | Setelah `produkModel.create` berhasil | `IKLAN BARU DIPASANG` |
| Tambah produk (REST API) | `POST /api/produk` (`mainController.createProdukAPI`) | Setelah `produkModel.create` berhasil | `IKLAN BARU DIPASANG` |
| Ubah status stok | `POST /produk/:id/toggle-stok` (`mainController.postToggleStok`) | Setelah `produkModel.toggleStok` mengembalikan produk terbaru | `STATUS STOK PRODUK DIPERBARUI` |
| Registrasi pengguna baru | `POST /register` (`authController.postRegister`) | Setelah `userModel.createUser` berhasil | `PENGGUNA BARU TERDAFTAR` (password tidak pernah disertakan) |

Prinsip yang diterapkan:

1. **Hanya setelah proses berhasil.** Jika validasi gagal (`400`) atau model melempar error, notifikasi tidak dipanggil.
2. **Tidak memblokir/menggagalkan bisnis.** `notifyAdmin()` membungkus seluruh panggilan dengan `try/catch`, memiliki batas waktu 5 detik, dan mengembalikan `{ ok: false }` alih-alih melempar error. Controller tetap mengirim redirect/response sukses.
3. **Tidak membocorkan kredensial.** URL Bot API mengandung token, tetapi semua pesan error disanitasi sebelum dicatat ke log.
4. **Tetap berjalan saat Telegram belum dikonfigurasi.** `notifyAdmin()` mengembalikan `{ skipped: true }` tanpa memanggil jaringan.

Contoh isi notifikasi:

```text
IKLAN BARU DIPASANG

ID Produk   : #9
Nama Produk : Keyboard Mechanical Simulasi Telegram Week14
Kategori    : Aksesoris Gaming
Harga       : Rp 875.000
Kondisi     : Baru
Lokasi      : Sleman, D.I. Yogyakarta
Penjual     : Budi Hartono
Status Stok : TERSEDIA

Status Proses : Berhasil disimpan ke aplikasi
Waktu         : 20 Des 2026, 19.24
```

### 5.2 Bukti pengujian notifikasi

![Simulasi notifikasi proses bisnis web ke Telegram](screenshots/week14-01-simulasi-notifikasi.png)

*Gambar 1 — Simulasi nyata: login admin, `POST /jual` memasang produk baru, backend mengirim `sendMessage` ke chat admin **setelah** produk tersimpan, lalu produk dapat dibaca lewat `GET /api/produk/9` (HTTP 200). Banner oranye menandai bahwa ini simulasi Bot API lokal, bukan tangkapan layar aplikasi Telegram asli.*

Transcript lengkap: `tugas/screenshots/week14-telegram-simulation-output.txt`.

---

## 6. Bot command dan long polling

### 6.1 Daftar command

| Command | Akses | Data yang diambil | Perilaku |
|---|---|---|---|
| `/start` dan `/help` | Semua pengguna | Status admin berdasarkan Chat ID + jumlah command | Menampilkan panduan, daftar command, Chat ID pengirim, dan status akses |
| `/stok` atau `/stok <kata kunci>` | **Admin saja** | `produkModel.getAll({ q })` | Memisahkan produk `TERSEDIA` dan `HABIS / TERJUAL`, menampilkan harga, kategori, kondisi, lokasi, serta ringkasan jumlah |
| `/ringkasan` | **Admin saja** | `produkModel.getAll()` | Menampilkan total produk, tersedia, terjual, total nilai katalog, nilai stok tersedia, rata-rata harga, dan sebaran per kategori |
| Command tidak dikenal | Semua pengguna | — | Membalas bahwa command tidak dikenal dan mengarahkan ke `/start` |
| Teks non-command | Semua pengguna | — | Mengarahkan ke `/start` |

Keamanan command:

- Command administratif (`/stok`, `/ringkasan`) diperiksa dengan `telegramConfig.isAdminChat(chatId)` sebelum data diambil. Chat non-admin menerima `Akses ditolak` dan `produkModel.getAll` tidak dipanggil (diuji di unit test).
- Tidak ada query SQL yang dibangun dari input command; input `kata kunci` diteruskan sebagai parameter terikat ke `produkModel.getAll` (query parameterized `ILIKE $n`).
- Pesan panjang dipecah otomatis per 4000 karakter agar tidak melewati batas 4096 karakter Telegram.

### 6.2 Long polling

Implementasi long polling berada di `services/telegramBot.service.js`:

- Aplikasi memanggil `getUpdates` dengan `timeout` (default 25 detik, dapat diubah lewat `TELEGRAM_POLL_TIMEOUT_SECONDS`) dan `allowed_updates: ["message"]`.
- `offset` disimpan di memori dan maju ke `update_id + 1` setelah update diterima, sehingga update yang sama tidak diproses ulang.
- **Satu proses polling per bot token:**
  - Di dalam satu proses, `startPolling()` mengembalikan promise yang sama bila dipanggil berulang (`pollingActive && pollingPromise`), jadi tidak ada dua loop berjalan.
  - Bila Telegram membalas HTTP **409 Conflict** (indikasi ada poller lain dengan token yang sama), polling dihentikan dan dicatat ke log agar tidak saling berebut update.
  - Token tidak valid (HTTP 401/404) juga menghentikan polling.
- Gangguan jaringan biasa tidak menghentikan bot: loop menunggu `TELEGRAM_POLL_RETRY_DELAY_MS` (default 3000 ms) lalu mencoba lagi.
- Error saat memproses satu update ditangkap per-update sehingga update lain tetap diproses.

### 6.3 Bukti command

![Simulasi bot command melalui long polling](screenshots/week14-02-simulasi-bot-command.png)

*Gambar 2 — Simulasi nyata long polling: update `/start`, `/stok`, `/stok laptop`, `/ringkasan`, `/stok` dari chat non-admin (`999999`), dan `/tidakada` diproses. Respons `/stok` dan `/ringkasan` berisi data katalog aplikasi (termasuk produk yang baru dibuat pada Gambar 1), sedangkan chat non-admin ditolak.*

---

## 7. Pengujian

### 7.1 Pengujian otomatis

Perintah:

```bash
npm test
npm run test:telegram-simulation
```

Hasil `npm test`:

- **16 file test, 181 test lulus** (sebelumnya 12 file / 141 test, ditambah **4 file / 40 test baru** untuk Telegram).
- Rincian test Telegram:
  - `telegramConfig.test.js` — 5 test: default, placeholder, konfigurasi valid, daftar admin, override env.
  - `telegramService.test.js` — 10 test: skip saat belum dikonfigurasi, `sendMessage`, `notifyAdmin` sukses/gagal jaringan/HTTP error, `getUpdates`, `getMe`, `chunkText`, `sanitizeError`.
  - `telegramBot.test.js` — 18 test: parsing command, `/start`, `/help`, `/stok`, filter kata kunci, `/ringkasan`, penolakan non-admin, katalog kosong, error model, command tidak dikenal, `handleUpdate`, single-instance polling, penghentian saat 409.
  - `telegram.test.js` (integrasi HTTP) — 7 test: notifikasi `POST /api/produk`, validasi gagal tidak mengirim notifikasi, alur web `/jual`, toggle stok, registrasi tanpa password, ketahanan saat jaringan gagal, ketahanan saat HTTP 500.

Output test tersimpan di:

- `tugas/screenshots/week14-telegram-tests-output.txt` (verbose, 40 test Telegram)
- `tugas/screenshots/week14-full-test-output.txt` (seluruh suite)

### 7.2 Pengujian end-to-end simulasi Bot API

`tests/telegram-simulation.js` menjalankan aplikasi Express sungguhan sebagai child process pada port `5187` dan mock Telegram Bot API lokal. Hasil nyata dari eksekusi:

| Skenario | Hasil | Bukti |
|---|---|---|
| Login admin lalu `POST /jual` | `302 /produk/9`, produk tersimpan, `sendMessage` terkirim ke chat `100001` | Gambar 1, transcript |
| `GET /api/produk/9` setelahnya | `200`, data produk terbaca | Gambar 1 |
| `/start` dari admin | Respons panduan + `Status akses : ADMIN` | Gambar 2 |
| `/stok` dari admin | Data 9 produk (7 tersedia, 2 habis) diambil dari backend | Gambar 2 |
| `/stok laptop` dari admin | Filter berjalan: 1 produk Laptop ditemukan | Gambar 2 |
| `/ringkasan` dari admin | Total 9 produk, nilai katalog `Rp 63.325.000`, sebaran 5 kategori | Gambar 2 |
| `/stok` dari chat `999999` | Ditolak, tidak ada data katalog yang dikirim | Gambar 2 |
| `/tidakada` dari admin | Dibalas panduan `/start` untuk command tidak dikenal | Gambar 2 |
| `POST /api/produk` saat Telegram disimulasikan HTTP 500 | Aplikasi tetap membalas `201`, produk tersimpan dan dapat diakses `200`; log mencatat kegagalan tanpa token | Gambar 3 |
| Polling | `getMe=1`, `getUpdates=7`, hanya satu loop aktif; `sendMessage=8` (7 sukses + 1 gagal disimulasikan) | Transcript |

![Simulasi ketahanan saat notifikasi gagal](screenshots/week14-03-simulasi-ketahanan.png)

*Gambar 3 — Simulasi kegagalan Telegram (HTTP 500): respons bisnis tetap `201`, produk tetap tersimpan, dan error dicatat di log aplikasi tanpa membocorkan token.*

### 7.3 Analisis kendala dan batasan

1. **Kredensial Telegram asli tidak tersedia.** Pengujian tidak dapat memverifikasi koneksi ke `api.telegram.org`, tampilan chat asli di aplikasi Telegram, maupun tangkapan layar BotFather. Mock lokal memverifikasi seluruh logika aplikasi dan format protokol Bot API, tetapi bukan bukti konektivitas jaringan nyata. Solusi: isi `.env` dengan token dan Chat ID asli lalu jalankan verifikasi bagian 7.4.
2. **Batas 4096 karakter Telegram.** Daftar stok yang panjang berpotensi melewati batas. Ditangani dengan `chunkText` yang memecah pesan per 4000 karakter pada batas baris, dan pembatasan jumlah produk yang ditampilkan per bagian (15 tersedia / 10 habis) dengan keterangan sisa produk.
3. **Polling ganda.** Dua proses aplikasi dengan token yang sama akan memicu HTTP 409. Selain guard single-instance di dalam proses, loop sengaja berhenti saat 409 agar tidak terjadi perebutan update tanpa henti.
4. **Latensi notifikasi.** Panggilan notifikasi dibatasi 5 detik. Pada kondisi normal Telegram merespons cepat; pada gangguan, respons bisnis tetap berhasil meski tertunda maksimal sekitar 5 detik. Untuk produksi dengan trafik tinggi, pengiriman bisa dipindahkan ke antrean latar (background queue).
5. **Data command mengikuti sumber aktif aplikasi.** Pada simulasi, aplikasi berjalan dengan fallback data store (tanpa PostgreSQL). Karena command memakai `produkModel` yang sama dengan halaman web, perilaku identik ketika PostgreSQL terhubung.

### 7.4 Verifikasi dengan bot Telegram asli (langkah lanjutan)

1. Buat bot di BotFather dan simpan token serta Chat ID admin.
2. Salin `.env.example` menjadi `.env`, lalu isi:
   ```env
   TELEGRAM_BOT_TOKEN=<token dari BotFather>
   TELEGRAM_CHAT_ID=<chat id admin>
   TELEGRAM_ADMIN_CHAT_IDS=<opsional, pisahkan dengan koma>
   ```
3. Jalankan `npm start`. Log server harus menampilkan `Status Telegram Bot : Long Polling aktif` dan `[TELEGRAM] Terhubung sebagai @username_bot. Long polling dimulai...`.
4. Buka web, login, lalu pasang iklan melalui `/jual`. Periksa pesan `IKLAN BARU DIPASANG` masuk ke chat admin.
5. Kirim `/start`, `/stok`, `/stok laptop`, dan `/ringkasan` dari akun admin; kirim `/stok` dari akun lain untuk memastikan penolakan.
6. Ambil screenshot BotFather, chat notifikasi, dan chat command dari aplikasi Telegram asli, lalu simpan di `tugas/screenshots/` dan perbarui bagian 3.2 serta gambar 1–2.

---

## 8. Kesimpulan

- Integrasi Telegram sudah terhubung dengan proses bisnis aplikasi: notifikasi dikirim hanya setelah produk/akun berhasil dibuat atau stok berhasil diubah, dan kegagalan Telegram tidak pernah menggagalkan proses bisnis.
- Command `/stok` (dengan filter kata kunci) dan `/ringkasan` mengambil data nyata dari backend melalui `produkModel`, dengan pembatasan akses admin berdasarkan Chat ID.
- Long polling menerima update tanpa webhook publik, dengan offset yang maju benar dan penanganan single-instance/409.
- Prinsip DRY diterapkan melalui service transport, template notifikasi, model, dan formatter yang dipakai bersama antara web, REST API, dan bot.
- Seluruh 181 test otomatis lulus dan simulasi end-to-end berhasil. Satu-satunya langkah yang belum dapat dilakukan tanpa akun Telegram pribadi adalah pengujian terhadap bot asli dan pengambilan screenshot BotFather/aplikasi Telegram asli; langkah verifikasinya sudah didokumentasikan di bagian 7.4.
