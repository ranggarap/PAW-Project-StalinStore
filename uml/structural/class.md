# Class Diagram — Stalin Store

**PJ:** Muhammad Choirul Rizal (20240140213)  
**Kategori:** Structural UML  
**Project:** Stalin Store — marketplace hardware komputer (Express 5 + EJS + PostgreSQL + AI Assistant)

> Diagram Mermaid di bawah dirender otomatis oleh GitHub, jadi bisa langsung dibaca tanpa install apa pun.

## Tujuan
Menggambarkan struktur class utama beserta atribut, method, dan relasi yang digunakan pada aplikasi Stalin Store.

## Diagram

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

## Penjelasan class utama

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

## Catatan implementasi
- `Produk` dan `User` berada di layer **model** dan mengakses database melalui `Database.query()` dengan **parameterized query**.
- `MainController`, `AuthController`, dan `ChatController` berada di layer **controller** dan tidak menulis query SQL secara langsung.
- `Validator` memusatkan aturan validasi agar konsisten antara form web dan REST API.
