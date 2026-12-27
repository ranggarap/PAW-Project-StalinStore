# Deployment Diagram — Stalin Store

**PJ:** Sheillo Agra Putratama (20240140249)  
**Kategori:** Structural UML  
**Project:** Stalin Store — marketplace hardware komputer (Express 5 + EJS + PostgreSQL + AI Assistant)

> Diagram Mermaid di bawah dirender otomatis oleh GitHub, jadi bisa langsung dibaca tanpa install apa pun.

## Tujuan
Menggambarkan node fisik/logis tempat aplikasi dijalankan, artifact yang dideploy, serta protokol komunikasi antar node.

## Diagram

```mermaid
flowchart TB
    subgraph Client["«device» Perangkat Pengguna"]
        Browser["«artifact» Browser<br/>(Chrome / Firefox / Edge)"]
        UI["«artifact» EJS + Client JS<br/>(index, detail, chat, form, profil)"]
        Browser --- UI
    end

    subgraph AppServer["«node» Server Aplikasi<br/>Node.js 22 + Express 5"]
        App["«artifact» app.js"]
        Routes["«artifact» routes/"]
        Ctrl["«artifact» controllers/"]
        Models["«artifact» models/"]
        Services["«artifact» services/"]
        Views["«artifact» views/"]
        App --> Routes
        Routes --> Ctrl
        Ctrl --> Models
        Ctrl --> Services
        Ctrl --> Views
    end

    subgraph DbServer["«node» Server Database"]
        PG[("«artifact» PostgreSQL<br/>tabel users & produk")]
    end

    subgraph Cloud["«node» Layanan Eksternal"]
        Gemini["«artifact» Google Gemini API"]
        WA["«artifact» WhatsApp Admin<br/>(wa.me link)"]
    end

    Browser -->|"HTTPS / HTTP"| App
    Models -->|"TCP 5432"| PG
    Services -->|"HTTPS"| Gemini
    UI -->|"link wa.me"| WA
```

## Penjelasan node

| Node | Isi / Artifact | Keterangan |
|---|---|---|
| **Perangkat Pengguna** | Browser + EJS/Client JS | Pengguna mengakses aplikasi lewat browser. |
| **Server Aplikasi** | `app.js`, `routes/`, `controllers/`, `models/`, `services/`, `views/` | Menjalankan Express 5 dan merender EJS. |
| **Server Database** | PostgreSQL (`users`, `produk`) | Menyimpan data aplikasi. |
| **Layanan Eksternal** | Google Gemini API, WhatsApp Admin | AI Assistant dan kontak admin. |

## Protokol komunikasi
| Dari | Ke | Protokol | Keterangan |
|---|---|---|---|
| Browser | Server Aplikasi | HTTP/HTTPS | Request halaman dan API. |
| Server Aplikasi | PostgreSQL | TCP 5432 | Query database via `pg` Pool. |
| Server Aplikasi | Gemini API | HTTPS | Pemanggilan `generateContent`. |
| Browser | WhatsApp Admin | HTTPS (`wa.me`) | Tautan kontak admin. |

## Catatan deployment
- Untuk pengembangan lokal, seluruh node dapat berjalan di satu mesin (`localhost`).
- Untuk produksi, disarankan memisahkan server aplikasi dan database, memakai HTTPS, serta menyimpan kredensial di environment variable (`.env`).
- Jika PostgreSQL tidak tersedia, aplikasi otomatis beralih ke **standalone data store** (fallback in-memory) agar tetap dapat berjalan.
