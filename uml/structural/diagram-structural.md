# Diagram Structural — Stalin Store

Dokumen ini memuat diagram UML **structural** untuk project **Stalin Store**, yaitu marketplace jual-beli hardware komputer berbasis **Express 5 + EJS + PostgreSQL** dengan fitur **AI Assistant (Google Gemini + fallback engine)**.

## Pembagian PJ (Penanggung Jawab)

| No | Jenis Diagram | PJ | NIM | Lingkup Tanggung Jawab |
|---|---|---|---|---|
| 1 | Class Diagram | Muhammad Choirul Rizal | 20240140213 | Struktur class model, controller, service, validator, dan relasinya |
| 2 | Component Diagram | Sheillo Agra Putratama | 20240140249 | Komponen aplikasi, layer, dan dependensi antar komponen |

> **PJ** bertanggung jawab atas kebenaran isi diagram, konsistensi dengan implementasi kode, dan penjelasan diagram saat presentasi kelompok.

---

## 1. Class Diagram

**PJ:** Muhammad Choirul Rizal (20240140213)

### Tujuan
Menggambarkan struktur class utama beserta atribut, method, dan relasi yang digunakan pada aplikasi Stalin Store.

### Diagram (Mermaid)

```mermaid
classDiagram
    class User {
        +int id
        +string nama
        +string email
        +string password
        +string no_hp
        +string lokasi
        +string bio
        +string avatar
        +string bergabung
        +findByEmail(email)
        +findById(id)
        +createUser(data)
        +updateProfile(id, data)
    }

    class Produk {
        +int id
        +string nama
        +string kategori
        +int harga
        +boolean stok
        +string gambar
        +string lokasi
        +string waktu_post
        +string kondisi
        +string deskripsi
        +Penjual penjual
        +getAll(filter)
        +getById(id)
        +create(data)
        +update(id, data)
        +delete(id)
        +toggleStok(id)
        +getByUserId(userId)
        +count()
    }

    class Penjual {
        +int id
        +string nama
        +string no_hp
        +string lokasi
    }

    class MainController {
        +getHomePage(req, res)
        +getDetailProduk(req, res)
        +getJualPage(req, res)
        +postJualProduk(req, res)
        +getEditPage(req, res)
        +postUpdateProduk(req, res)
        +postDeleteProduk(req, res)
        +postToggleStok(req, res)
        +getStatusAPI(req, res)
        +getProdukAPI(req, res)
        +createProdukAPI(req, res)
        +updateProdukAPI(req, res)
        +deleteProdukAPI(req, res)
    }

    class AuthController {
        +getLoginPage(req, res)
        +postLogin(req, res)
        +getRegisterPage(req, res)
        +postRegister(req, res)
        +getLogout(req, res)
        +getProfilePage(req, res)
        +postUpdateProfile(req, res)
    }

    class ChatController {
        +postChatMessage(req, res)
        +getChatPage(req, res)
    }

    class GeminiService {
        +buildCatalogContext()
        +buildSystemInstruction(catalogContext)
        +generateResponse(userMessage)
        +callGeminiApi(userMessage, systemInstruction)
        +extractProductCards(text, allProducts)
        +runIntelligentFallback(message, allProducts)
    }

    class Validator {
        +sanitizeText(value)
        +stripHtmlTags(value)
        +isValidEmail(email)
        +isValidHttpUrl(value)
        +parseHarga(value)
        +validateProdukInput(body, options)
        +validateRegisterInput(body)
        +validateProfileInput(body)
    }

    class Database {
        +Pool pool
        +query(text, params)
        +initDb()
        +boolean isConnected
    }

    %% ===== RELASI =====
    User "1" --> "*" Produk : menjual
    Produk *-- "1" Penjual : memiliki
    MainController ..> Produk : menggunakan
    MainController ..> Validator : memvalidasi input
    AuthController ..> User : mengelola
    AuthController ..> Validator : memvalidasi input
    ChatController ..> GeminiService : memanggil
    GeminiService ..> Produk : membaca katalog
    Produk ..> Database : query
    User ..> Database : query
```

### Penjelasan class utama
| Class | Peran |
|---|---|
| `User` | Model data pengguna dan operasi CRUD profil/autentikasi. |
| `Produk` | Model data produk beserta filter pencarian, CRUD, dan toggle stok. |
| `Penjual` | Objek nilai (value object) informasi penjual pada produk. |
| `MainController` | Menangani halaman katalog, detail, form jual/edit, dan REST API produk. |
| `AuthController` | Menangani login, registrasi, logout, dan profil pengguna. |
| `ChatController` | Menangani endpoint chat AI dan halaman antarmuka chat. |
| `GeminiService` | Membangun konteks katalog, memanggil Gemini API, dan menjalankan fallback engine. |
| `Validator` | Validasi dan sanitasi input server-side (produk, register, profil). |
| `Database` | Koneksi PostgreSQL, eksekusi query parameterized, dan inisialisasi skema. |

### Catatan implementasi
- `Produk` dan `User` berada di layer **model** dan mengakses database melalui `Database.query()` dengan **parameterized query**.
- `MainController`, `AuthController`, dan `ChatController` berada di layer **controller** dan tidak menulis query SQL secara langsung.
- `Validator` memusatkan aturan validasi agar konsisten antara form web dan REST API.

---

## 2. Component Diagram

**PJ:** Sheillo Agra Putratama (20240140249)

### Tujuan
Menggambarkan komponen aplikasi, pembagian layer, serta dependensi antara frontend, backend, database, dan layanan eksternal.

### Diagram (Mermaid)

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

### Penjelasan komponen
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

### Alur dependensi
1. **Browser** mengirim request ke **Routes**.
2. **Routes** meneruskan ke **Middlewares** (auth/logging/validasi).
3. **Middlewares** meneruskan ke **Controllers**.
4. **Controllers** memanggil **Models**, **Services**, dan **Utils**.
5. **Models** mengakses **PostgreSQL**; **Services** memanggil **Gemini API**.
6. Hasil dikembalikan ke **Controller** lalu dirender oleh **EJS** atau dikirim sebagai JSON.

### Catatan keamanan
- Validasi input dipusatkan di `utils/validator.js` dan middleware `validateChatInput.js`.
- Semua query database melalui `models/*` memakai **parameterized query**.
- Output user di EJS memakai `<%= %>` (auto-escape) dan di chat memakai `escapeHtml()`.
- Kredensial (`.env`) tidak di-commit dan tidak pernah dikirim ke client.

---

## Ringkasan PJ Structural

| Diagram | PJ | Status |
|---|---|---|
| Class Diagram | Muhammad Choirul Rizal | Selesai |
| Component Diagram | Sheillo Agra Putratama | Selesai |
