# Component Diagram — Stalin Store

**PJ:** Sheillo Agra Putratama (20240140249)  
**Kategori:** Structural UML  
**Project:** Stalin Store — marketplace hardware komputer (Express 5 + EJS + PostgreSQL + AI Assistant)

> Diagram Mermaid di bawah dirender otomatis oleh GitHub, jadi bisa langsung dibaca tanpa install apa pun.

## Tujuan
Menggambarkan komponen aplikasi, pembagian layer, serta dependensi antara frontend, backend, database, dan layanan eksternal.

## Diagram

```mermaid
flowchart TB
    subgraph CLIENT["Browser / Client"]
        EJS["EJS Views<br/>index, detail, chat, login,<br/>register, profile, jual, edit"]
        JS["Client-side JS<br/>fetch /api/chat, escapeHtml,<br/>dark mode, quick reply"]
    end

    subgraph SERVER["Node.js + Express 5"]
        ROUTES["Routes<br/>routes/index.js<br/>routes/chat.routes.js"]
        MW["Middlewares<br/>auth.js<br/>logger.js<br/>validateChatInput.js"]
        CTRL["Controllers<br/>mainController.js<br/>authController.js<br/>chat.controller.js"]
        SVC["Services<br/>gemini.service.js"]
        MODELS["Models<br/>produkModel.js<br/>userModel.js"]
        UTILS["Utils<br/>validator.js<br/>formatter.js"]
        CONFIG["Config<br/>appConfig.js<br/>database.js<br/>gemini.js"]
    end

    subgraph DATA["Data & External Services"]
        DB[("PostgreSQL<br/>tabel users & produk")]
        GEMINI["Google Gemini API"]
        WA["WhatsApp Admin<br/>(link eksternal)"]
    end

    EJS -->|HTTP request| ROUTES
    JS -->|POST /api/chat| ROUTES
    ROUTES --> MW
    MW --> CTRL
    CTRL --> SVC
    CTRL --> MODELS
    CTRL --> UTILS
    SVC --> GEMINI
    SVC --> MODELS
    MODELS --> DB
    MODELS --> CONFIG
    CTRL --> CONFIG
    EJS -->|tautan| WA
```

## Penjelasan komponen

| Komponen | Tanggung jawab |
|---|---|
| **EJS Views** | Merender halaman server-side (katalog, detail, form, profil, chat). |
| **Client-side JS** | Menangani interaksi chat (`fetch`), escaping output, dan UI dinamis. |
| **Routes** | Mendefinisikan endpoint web, REST API, dan chat. |
| **Middlewares** | Autentikasi session, logging request, validasi/sanitasi chat. |
| **Controllers** | Mengatur alur request, memanggil model/service, dan mengirim response. |
| **Services** | Logika AI: membangun konteks katalog, memanggil Gemini, dan fallback. |
| **Models** | Abstraksi data dan query database (parameterized). |
| **Utils** | Validasi/sanitasi input dan formatting Rupiah/tanggal. |
| **Config** | Konfigurasi aplikasi, database, dan Gemini API. |
| **PostgreSQL** | Penyimpanan data `users` dan `produk`. |
| **Gemini API** | Layanan AI eksternal untuk jawaban cerdas. |

## Alur dependensi
1. **Browser** mengirim request ke **Routes**.
2. **Routes** meneruskan ke **Middlewares** (auth/logging/validasi).
3. **Middlewares** meneruskan ke **Controllers**.
4. **Controllers** memanggil **Models**, **Services**, dan **Utils**.
5. **Models** mengakses **PostgreSQL**; **Services** memanggil **Gemini API**.
6. Hasil dikembalikan ke **Controller** lalu dirender oleh **EJS** atau dikirim sebagai JSON.

## Catatan keamanan
- Validasi input dipusatkan di `utils/validator.js` dan middleware `validateChatInput.js`.
- Semua query database melalui `models/*` memakai **parameterized query**.
- Output user di EJS memakai `<%= %>` (auto-escape) dan di chat memakai `escapeHtml()`.
- Kredensial (`.env`) tidak di-commit dan tidak pernah dikirim ke client.
