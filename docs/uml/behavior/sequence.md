# Sequence Diagram — Alur Chat AI

**PJ:** Andy Zaky Zein (20240140209)  
**Kategori:** Behavioral UML  
**Project:** Stalin Store — marketplace hardware komputer (Express 5 + EJS + PostgreSQL + AI Assistant)

> Diagram Mermaid di bawah dirender otomatis oleh GitHub, jadi bisa langsung dibaca tanpa install apa pun.

## Tujuan
Menunjukkan alur request/response chat AI dari input pengguna di browser sampai respons AI ditampilkan kembali, termasuk validasi dan pembacaan katalog dari database.

## Diagram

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

## Penjelasan alur
1. **Pengguna** mengetik pesan di `views/chat.ejs` dan mengirim melalui `fetch('/api/chat')`.
2. **Route** `POST /api/chat` memanggil middleware `validateChatInput`.
3. **Middleware** memeriksa input kosong, tipe data, panjang maksimal 500 karakter, dan pola prompt injection.
4. Jika valid, middleware menyimpan `sanitizedMessage` (tag HTML dihapus) dan meneruskan request ke controller.
5. **Controller** memanggil `gemini.service.generateResponse()`.
6. **Service** membangun konteks katalog dari `produkModel.getAll()`; query database memakai **parameterized query** (`$1`, `$2`, ...).
7. **Service** memanggil Gemini API jika API key tersedia; jika gagal/timeout, service beralih ke **Intelligent Fallback Engine** berbasis data katalog.
8. **Controller** mengembalikan JSON `{ reply, products, guardrailBlocked, source }`.
9. **Browser** menampilkan pesan dengan `escapeHtml()` sebelum dimasukkan ke DOM, sehingga input pengguna tidak dieksekusi sebagai HTML/script.

## Catatan keamanan
- Validasi dan sanitasi dilakukan di **server-side** (`validateChatInput`), bukan hanya di frontend.
- Output pesan pengguna di-escape di sisi client (`escapeHtml`) sebagai **defense in depth**.
- Query katalog memakai **parameterized query** untuk mencegah SQL injection.
- Guardrail AI membatasi topik dan menolak prompt injection.
