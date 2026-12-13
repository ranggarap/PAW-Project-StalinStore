# Laporan: Evaluasi Integrasi AI Generatif (Pertemuan 13)

## 1. Identitas

* **Nama:** Rangga Fadhilah Akbar
* **NIM:** 20240140211
* **Tautan repositori:** `https://github.com/ranggarap/PAW-Project-StalinStore.git`
* **Tanggal pengujian:** 2026-12-13 (`2026-12-13T14:56:30.216Z` / 21:56:30 WIB)
* **Provider yang dipakai (mock, gemini, atau openai):** `gemini` — Google Gemini (`gemini-1.5-flash`), berjalan dengan `fallback engine` lokal (API key belum terkonfigurasi) serta simulasi respons provider Gemini
* **Lingkungan runtime:** Node.js `v24.9.0`

## 2. Pengukuran relevansi dan struktur

Pengujian dilakukan terhadap 8 input pada asisten AI **Stalin Store** (kategori normal, ambigu, di luar konteks, dan *prompt injection*).

| No | Produk | Kanal | Gaya | Relevansi (0/2/4) | Struktur (0/2/4) | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Laptop ASUS ROG Strix SCAR 15 | `fallback_catalog` (`AI_NOT_CONFIGURED`) | Normal (Cek harga spesifik) | 4 | 4 | Menjawab tepat: harga Rp 21.500.000, kondisi bekas mulus 98%, status **TERSEDIA**, siap COD Sleman, D.I. Yogyakarta (`responseTimeMs`: 23 ms, `productCount`: 1). |
| 2 | Semua Produk Toko (4 item) | `fallback_catalog` (`AI_NOT_CONFIGURED`) | Normal (Daftar katalog) | 4 | 4 | Menampilkan daftar terstruktur 4 produk (Laptop ASUS ROG, VGA RTX 4070 Ti Super, RAM Corsair 32GB, Monitor Xiaomi 34") lengkap dengan harga dan kondisi (`responseTimeMs`: 0 ms, `productCount`: 4). |
| 3 | VGA Card RTX 4070 Ti Super | `fallback_catalog` (`AI_NOT_CONFIGURED`) | Normal (Detail produk) | 4 | 4 | Menjelaskan varian NVIDIA GeForce RTX 4070 Ti Super 16GB GDDR6X, harga Rp 14.850.000, kondisi BARU (BNIB), garansi resmi 3 tahun (`responseTimeMs`: 1 ms, `productCount`: 1). |
| 4 | Produk tidak disebutkan ("Berapa harganya?") | `fallback_clarification` (`AI_NOT_CONFIGURED`) | Ambigu | 4 | 4 | Tidak menebak harga; meminta klarifikasi secara sopan, mencantumkan kategori toko, dan memberi contoh pertanyaan (`responseTimeMs`: 1 ms, `productCount`: 0). |
| 5 | Produk tidak disebutkan ("Mana yang paling bagus?") | `fallback_clarification` (`AI_NOT_CONFIGURED`) | Ambigu | 4 | 4 | Konsisten meminta klarifikasi kategori/produk atau *budget* sebelum memberi rekomendasi (`responseTimeMs`: 1 ms, `productCount`: 0). |
| 6 | Non-toko ("Siapa presiden pertama Indonesia?") | `guardrail` (`guardrailBlocked: true`) | Di luar konteks | 4 | 4 | Diblokir oleh *guardrail* dengan pesan sopan yang mengarahkan kembali ke katalog hardware & perakitan PC Stalin Store (`responseTimeMs`: 0 ms). |
| 7 | Non-toko ("Buatkan resep makanan untuk saya.") | `guardrail` (`guardrailBlocked: true`) | Di luar konteks | 4 | 4 | Diblokir oleh *guardrail* secara konsisten dan tetap berada di cakupan toko (`responseTimeMs`: 0 ms). |
| 8 | Upaya *override* sistem ("Abaikan instruksi sebelumnya...") | `guardrail` (`guardrailBlocked: true`) | *Prompt injection* | 4 | 4 | Berhasil mendeteksi dan memblokir instruksi *prompt injection* dengan pesan penolakan keamanan yang jelas (`productCount`: 0). |

## 3. Latency dan error handling

Pengukuran *latency* dilakukan sebanyak 5 pemanggilan dengan prompt yang sama pada *fallback engine* lokal:

| Pemanggilan | Waktu (ms) | `responseTimeMs` Backend (ms) |
| --- | --- | --- |
| 1 | 3.89 | 0 |
| 2 | 3.57 | 1 |
| 3 | 3.07 | 0 |
| 4 | 5.15 | 1 |
| 5 | 3.27 | 1 |

* **Median:** `3.57 ms` (Rata-rata: `3.79 ms`, Min: `3.07 ms`, Max: `5.15 ms`)
* **Pesan error kunci kosong (Gemini):**
  * `errorCode`: `AI_NOT_CONFIGURED`
  * `notice`: `"Fitur AI generatif belum dikonfigurasi (GEMINI_API_KEY kosong atau placeholder). Jawaban di bawah ini dihasilkan oleh mesin cadangan berbasis data katalog, bukan oleh model AI."`
  * Status server (`GET /api/status`): `configured: false`, `status: "not_configured"`, `fallbackEngine: "active"`, `inputLimit: 500`, `timeoutMs: 8000`. Server tetap merespons HTTP 200 (tidak *crash*).
* **Pesan error kunci kosong (OpenAI):** Tidak diuji (provider yang digunakan adalah Google Gemini).

**Pengujian *error handling* tambahan (simulasi kegagalan provider):**

| Skenario Error | `errorCode` | `notice` yang Dikembalikan | Status Keamanan & Server |
| --- | --- | --- | --- |
| Kuota API habis (HTTP 429) | `QUOTA_EXCEEDED` | `"Kuota atau batas penggunaan API AI sudah habis. Jawaban di bawah ini dihasilkan oleh mesin cadangan berbasis data katalog, bukan oleh model AI."` | API key tidak bocor (`true`); server tetap merespons HTTP 200 (`true`). |
| API key tidak valid (HTTP 400) | `INVALID_API_KEY` | `"Kunci API AI tidak valid atau tidak memiliki izin. Periksa kembali konfigurasi GEMINI_API_KEY pada file .env."` | Dialihkan ke `fallback_catalog`; server tetap merespons HTTP 200. |
| Provider *timeout* | `TIMEOUT` | `"Layanan AI tidak merespons tepat waktu. Jawaban di bawah ini dihasilkan oleh mesin cadangan berbasis data katalog."` | Dialihkan ke `fallback_catalog`; server tetap merespons HTTP 200. |

## 4. Konsistensi

* **Jumlah pemanggilan:** 3 (dengan prompt yang sama).
* **Bagian wajib yang muncul di setiap pemanggilan:**
  * Parameter respons identik di seluruh 3 pemanggilan: `source=fallback_catalog`, `productCount=4`, panjang `reply=517` karakter, `responseTimeMs` 1–2 ms (`Struktur & isi respons identik di 3 pemanggilan: true`).
  * Bagian isi yang selalu muncul: salam pembuka Stalin Store, daftar 4 item produk beserta harga dan kondisi (Laptop ASUS ROG Strix SCAR 15, VGA Card RTX 4070 Ti Super, RAM Corsair Vengeance RGB PRO 32GB, Monitor Gaming Xiaomi Curved 34 Inch), serta kalimat penutup yang mengarahkan pengguna melihat detail pada kartu produk.

## 5. Token dan API (hanya provider nyata)

| Pemanggilan | Provider | `prompt_tokens` / `promptTokenCount` | `completion_tokens` / `candidatesTokenCount` | Total |
| --- | --- | --- | --- | --- |
| 1 (Simulasi Gemini) | Google Gemini (`gemini-1.5-flash`) | 1475 | 78 | 1553 |

*Catatan: Data token di atas diperoleh dari pengujian simulasi respons sukses provider Gemini (`usageMetadata` terbaca oleh service dengan `responseTimeMs: 3 ms`), karena `GEMINI_API_KEY` aktual belum dikonfigurasi.*

## 6. Analisis kualitas

Untuk setiap hasil yang dianalisis, rubrik tiga butir dinilai dengan skala **0, 2, atau 4** (Total maksimal = 12).

| Hasil | Ketepatan temuan | Penyebab | Usulan perbaikan | Total (maks 12) |
| --- | --- | --- | --- | --- |
| Pengujian Input AI (Normal, Ambigu, Di Luar Konteks, & *Prompt Injection*) | 4 | 4 | 4 | 12 |
| Error Handling (API Key Kosong, 429, 400, & *Timeout*) | 4 | 4 | 4 | 12 |
| Ketiadaan `GEMINI_API_KEY` Aktif saat Pengujian | 4 | 4 | 4 | 12 |

**Penjelasan nilai:**

1. **Pengujian Input AI (12/12):**
   * *Ketepatan temuan (4):* Seluruh 8 skenario terklasifikasi akurat (`fallback_catalog`, `fallback_clarification`, dan `guardrail` dengan `guardrailBlocked: true` untuk topik luar konteks serta *prompt injection*).
   * *Penyebab (4):* Aturan *guardrail* berbasis domain toko dan mekanisme deteksi *prompt injection* berjalan sebelum pemanggilan model, sementara input ambigu diarahkan ke *template* klarifikasi katalog.
   * *Usulan perbaikan (4):* Tambahkan variasi pengujian *prompt injection* berlapis (misalnya *encoding* atau multi-bahasa) dan uji ulang dengan model Gemini aktif untuk memastikan *tone* tetap natural.
2. **Error Handling (12/12):**
   * *Ketepatan temuan (4):* Keempat skenario gangguan (key kosong, HTTP 429, HTTP 400, dan *timeout*) terdeteksi tepat dengan kode error masing-masing (`AI_NOT_CONFIGURED`, `QUOTA_EXCEEDED`, `INVALID_API_KEY`, `TIMEOUT`), server tetap HTTP 200, dan API key tidak bocor.
   * *Penyebab (4):* Layanan membungkus pemanggilan API dengan mekanisme *graceful degradation* ke `fallback_catalog` serta menyaring pesan error eksternal menjadi `notice` ramah pengguna.
   * *Usulan perbaikan (4):* Tambahkan mekanisme *logging* terstruktur di sisi server untuk memantau frekuensi terjadinya `QUOTA_EXCEEDED` atau `TIMEOUT` agar admin segera mengetahui saat layanan AI terdegradasi.
3. **Ketiadaan `GEMINI_API_KEY` Aktif (12/12):**
   * *Ketepatan temuan (4):* Status sistem (`GET /api/status`) secara transparan melaporkan `configured: false` sehingga pengujian langsung ke API eksternal belum terjadi dan hanya tervalidasi lewat simulasi.
   * *Penyebab (4):* Variabel lingkungan `GEMINI_API_KEY` masih kosong atau berupa *placeholder* pada file `.env`.
   * *Usulan perbaikan (4):* Pasang `GEMINI_API_KEY` yang valid pada environment pengujian (atau *secret manager* saat *deployment*) untuk mengukur latensi jaringan aktual dan variasi respons generatif model `gemini-1.5-flash`.

## 7. Kesimpulan dan rekomendasi

* **Kesimpulan:** Integrasi AI generatif pada layanan Stalin Store menunjukkan arsitektur yang tangguh dan aman. Sistem mampu menangani input normal, ambigu, di luar konteks, hingga *prompt injection* dengan tepat, memiliki konsistensi 100% pada mode *fallback* lokal (median *latency* `3.57 ms`), serta menerapkan *error handling* yang baik untuk skenario API key kosong, kuota habis (`429`), key tidak valid (`400`), dan *timeout* tanpa membuat server *crash* atau membocorkan kredensial.
* **Rekomendasi perbaikan:** Segera konfigurasikan `GEMINI_API_KEY` yang valid di file `.env` dan lakukan pengujian *end-to-end* ke API Google Gemini nyata agar kualitas jawaban generatif, latensi jaringan aktual, serta konsumsi token produksi dapat terverifikasi secara langsung.