# Use Case Diagram — Stalin Store

**PJ:** Rangga Fadhilah Akbar (20240140211)  
**Kategori:** Behavioral UML  
**Project:** Stalin Store — marketplace hardware komputer (Express 5 + EJS + PostgreSQL + AI Assistant)

> Diagram Mermaid di bawah dirender otomatis oleh GitHub, jadi bisa langsung dibaca tanpa install apa pun.

## Tujuan
Memetakan aktor, use case utama, dan relasi antar use case pada aplikasi Stalin Store.

## Aktor

| Aktor | Deskripsi |
|---|---|
| Pengunjung / Pembeli | Melihat katalog, mencari produk, melihat detail, dan memakai chat AI. |
| User / Penjual | Pengguna terautentikasi yang mengelola profil dan iklan produk. |
| Admin Toko | Mengelola/moderasi produk dan menangani eskalasi dari chat. |
| AI Assistant (Gemini) | Aktor sistem yang menjawab pertanyaan katalog, cek stok, rekomendasi, dan panduan rakit PC. |

## Diagram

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

## Skenario utama
1. **Pengunjung** membuka katalog, mencari produk berdasarkan kata kunci/kategori/lokasi, lalu melihat detail produk.
2. **User** melakukan registrasi/login, mengelola profil, dan memasang iklan produk baru.
3. **Pengunjung** berkonsultasi dengan **AI Assistant** untuk cek stok, rekomendasi produk pengganti, atau panduan rakit PC.
4. **AI Assistant** membaca katalog dari database dan mengembalikan rekomendasi beserta kartu produk.
5. **Admin** dapat mengedit/menghapus produk dan mengubah status stok.

## Aturan bisnis yang tercermin
- Harga produk wajib berupa angka valid dan dibatasi (minimal Rp 1.000, maksimal Rp 2.000.000.000).
- AI Assistant hanya menjawab topik hardware Stalin Store (guardrail konteks).
- AI Assistant menolak negosiasi harga (non-goal PRD).
- Semua input pengguna melewati validasi dan sanitasi server-side.
