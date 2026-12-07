# Diagram Behavior — Stalin Store

Dokumen ini memuat diagram UML **behavioral** untuk project **Stalin Store**, yaitu marketplace jual-beli hardware komputer berbasis **Express 5 + EJS + PostgreSQL** dengan fitur **AI Assistant (Google Gemini + fallback engine)**.

## Pembagian PJ (Penanggung Jawab)

| No | Jenis Diagram | PJ | NIM | Lingkup Tanggung Jawab |
|---|---|---|---|---|
| 1 | Use Case Diagram | Rangga Fadhilah Akbar | 20240140211 | Memetakan aktor, use case utama, dan relasi include/extend |
| 2 | Sequence Diagram | Andy Zaky Zein | 20240140209 | Memetakan alur request/response chat AI dari browser sampai database |

> **PJ** bertanggung jawab atas kebenaran isi diagram, konsistensi dengan implementasi kode, dan penjelasan diagram saat presentasi kelompok.

---

## 1. Use Case Diagram

**PJ:** Rangga Fadhilah Akbar (20240140211)

### Aktor
| Aktor | Deskripsi |
|---|---|
| Pengunjung / Pembeli | Pengguna yang melihat katalog, mencari produk, melihat detail, dan memakai chat AI. |
| User / Penjual | Pengguna terautentikasi yang mengelola profil dan iklan produk. |
| Admin Toko | Pengelola yang memoderasi produk dan menangani eskalasi dari chat. |
| AI Assistant (Gemini) | Aktor sistem yang menjawab pertanyaan katalog, cek stok, rekomendasi, dan panduan rakit PC. |

### Diagram (Mermaid)

```mermaid
flowchart LR
    %% ===== AKTOR =====
    P([Pengunjung / Pembeli])
    U([User / Penjual])
    A([Admin Toko])
    AI([AI Assistant Gemini])

    %% ===== SISTEM =====
    subgraph SISTEM["Stalin Store (Express + EJS)"]
        UC1([Melihat katalog produk])
        UC2([Mencari & memfilter produk])
        UC3([Melihat detail produk])
        UC4([Registrasi akun])
        UC5([Login / Logout])
        UC6([Mengelola profil])
        UC7([Memasang iklan produk])
        UC8([Mengedit / menghapus produk])
        UC9([Mengubah status stok])
        UC10([Konsultasi chat AI])
        UC11([Cek stok & rekomendasi produk])
        UC12([Panduan rakit PC sesuai budget])
        UC13([Validasi input & sanitasi])
    end

    %% ===== RELASI AKTOR =====
    P --> UC1
    P --> UC2
    P --> UC3
    P --> UC4
    P --> UC5
    P --> UC10

    U --> UC5
    U --> UC6
    U --> UC7
    U --> UC8
    U --> UC9

    A --> UC8
    A --> UC9

    AI --> UC11
    AI --> UC12

    %% ===== RELASI ANTAR USE CASE =====
    UC10 -.->|include| UC11
    UC10 -.->|include| UC12
    UC7 -.->|include| UC13
    UC8 -.->|include| UC13
    UC4 -.->|include| UC13
```

### Skenario utama
1. **Pengunjung** membuka katalog, mencari produk berdasarkan kata kunci/kategori/lokasi, lalu melihat detail produk.
2. **User** melakukan registrasi/login, mengelola profil, dan memasang iklan produk baru.
3. **Pengunjung** berkonsultasi dengan **AI Assistant** untuk cek stok, rekomendasi produk pengganti, atau panduan rakit PC.
4. **AI Assistant** membaca data katalog dari database dan mengembalikan rekomendasi beserta kartu produk.
5. **Admin** dapat mengedit/menghapus produk dan mengubah status stok.

### Aturan bisnis yang tercermin
- Harga produk wajib berupa angka valid dan dibatasi (minimal Rp 1.000, maksimal Rp 2.000.000.000).
- AI Assistant hanya menjawab topik hardware Stalin Store (guardrail konteks).
- AI Assistant menolak negosiasi harga (non-goal PRD).
- Semua input dari pengguna melewati validasi dan sanitasi server-side.

---

## 2. Sequence Diagram — Alur Chat AI

**PJ:** Andy Zaky Zein (20240140209)

### Tujuan
Menunjukkan alur data dari input pengguna pada halaman chat, proses validasi di middleware, pemanggilan service AI, pembacaan katalog dari database, sampai respons ditampilkan kembali di browser.

### Diagram (Mermaid)

```mermaid
sequenceDiagram
    autonumber
    actor User as Pengguna
    participant View as chat.ejs (Browser)
    participant Route as routes/chat.routes.js
    participant MW as validateChatInput
    participant Ctrl as chat.controller.js
    participant Svc as gemini.service.js
    participant Model as produkModel.js
    participant DB as PostgreSQL

    User->>View: Ketik pesan & klik kirim
    View->>Route: POST /api/chat { message }
    Route->>MW: Validasi & sanitasi input

    alt Pesan kosong / bukan string
        MW-->>View: 400 { success: false, error }
    else Pesan > 500 karakter
        MW-->>View: 400 { success: false, error }
    else Terdeteksi prompt injection
        MW-->>View: 200 { guardrailBlocked: true }
    else Pesan valid
        MW->>Ctrl: next() + sanitizedMessage
        Ctrl->>Svc: generateResponse(message)
        Svc->>Model: getAll()
        Model->>DB: SELECT * FROM produk (parameterized query)
        DB-->>Model: rows
        Model-->>Svc: daftar produk
        Svc-->>Ctrl: { reply, products, source }
        Ctrl-->>View: 200 { success: true, data }
        View->>View: escapeHtml(reply) + render kartu produk
        View-->>User: Tampilkan jawaban AI
    end
```

### Penjelasan alur
1. **Pengguna** mengetik pesan di `views/chat.ejs` dan mengirim melalui `fetch('/api/chat')`.
2. **Route** `POST /api/chat` memanggil middleware `validateChatInput`.
3. **Middleware** memeriksa input kosong, tipe data, panjang maksimal 500 karakter, dan pola prompt injection.
4. Jika valid, middleware menyimpan `sanitizedMessage` (tag HTML dihapus) dan meneruskan request ke controller.
5. **Controller** memanggil `gemini.service.generateResponse()`.
6. **Service** membangun konteks katalog dari `produkModel.getAll()`; query database memakai **parameterized query** (`$1`, `$2`, ...).
7. **Service** memanggil Gemini API jika API key tersedia; jika gagal/timeout, service beralih ke **Intelligent Fallback Engine** berbasis data katalog.
8. **Controller** mengembalikan JSON `{ reply, products, guardrailBlocked, source }`.
9. **Browser** menampilkan pesan dengan `escapeHtml()` sebelum dimasukkan ke DOM, sehingga input pengguna tidak dieksekusi sebagai HTML/script.

### Catatan keamanan
- Validasi dan sanitasi dilakukan di **server-side** (`validateChatInput`), bukan hanya di frontend.
- Output pesan pengguna di-escape di sisi client (`escapeHtml`) sebagai **defense in depth**.
- Query katalog memakai **parameterized query** untuk mencegah SQL injection.
- Guardrail AI membatasi topik dan menolak prompt injection.

---

## Ringkasan PJ Behavioral

| Diagram | PJ | Status |
|---|---|---|
| Use Case Diagram | Rangga Fadhilah Akbar | Selesai |
| Sequence Diagram | Andy Zaky Zein | Selesai |
