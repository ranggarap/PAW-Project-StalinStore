# ERD — Database Stalin Store

**PJ:** Muhammad Choirul Rizal (20240140213)  
**Kategori:** Structural UML (Entity Relationship Diagram)  
**Project:** Stalin Store — marketplace hardware komputer (Express 5 + EJS + PostgreSQL)

> Diagram Mermaid di bawah dirender otomatis oleh GitHub, jadi bisa langsung dibaca tanpa install apa pun.

## Tujuan
Menggambarkan struktur tabel database, atribut, primary key, unique key, dan relasi antar entitas.

## Diagram

```mermaid
erDiagram
    USERS {
        int id PK
        varchar nama
        varchar email UK
        varchar password
        varchar no_hp
        varchar lokasi
        text bio
        text avatar
        varchar bergabung
        timestamp created_at
    }

    PRODUK {
        int id PK
        varchar nama
        varchar kategori
        bigint harga
        boolean stok
        text gambar
        varchar lokasi
        varchar waktu_post
        varchar kondisi
        text deskripsi
        int penjual_id
        varchar penjual_nama
        varchar penjual_nohp
        varchar penjual_lokasi
        timestamp created_at
        timestamp updated_at
    }

    USERS ||--o{ PRODUK : "menjual (penjual_id)"
```

## Penjelasan entitas

### `users`
Menyimpan data akun pengguna/penjual.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | SERIAL / int | Primary key. |
| `nama` | VARCHAR(100) | Nama lengkap pengguna. |
| `email` | VARCHAR(150) | Unik, dipakai untuk login. |
| `password` | VARCHAR(255) | Password pengguna (implementasi saat ini masih plain text; perlu di-hash untuk produksi). |
| `no_hp` | VARCHAR(50) | Nomor HP/WhatsApp. |
| `lokasi` | VARCHAR(100) | Lokasi pengguna. |
| `bio` | TEXT | Deskripsi profil. |
| `avatar` | TEXT | URL avatar. |
| `bergabung` | VARCHAR(50) | Label waktu bergabung. |
| `created_at` | TIMESTAMP | Waktu pembuatan akun. |

### `produk`
Menyimpan data iklan produk hardware.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | SERIAL / int | Primary key. |
| `nama` | VARCHAR(255) | Nama produk. |
| `kategori` | VARCHAR(100) | Kategori produk. |
| `harga` | BIGINT | Harga dalam Rupiah. |
| `stok` | BOOLEAN | `true` = tersedia, `false` = terjual. |
| `gambar` | TEXT | URL gambar produk. |
| `lokasi` | VARCHAR(100) | Lokasi barang. |
| `waktu_post` | VARCHAR(50) | Label waktu posting. |
| `kondisi` | VARCHAR(50) | Baru / Bekas. |
| `deskripsi` | TEXT | Deskripsi produk. |
| `penjual_id` | INT | ID penjual (relasi logis ke `users.id`). |
| `penjual_nama` | VARCHAR(100) | Snapshot nama penjual. |
| `penjual_nohp` | VARCHAR(50) | Snapshot nomor HP penjual. |
| `penjual_lokasi` | VARCHAR(100) | Snapshot lokasi penjual. |
| `created_at` | TIMESTAMP | Waktu dibuat. |
| `updated_at` | TIMESTAMP | Waktu terakhir diubah. |

## Relasi
- **`users` 1 — N `produk`** melalui `produk.penjual_id`.
- Relasi ini bersifat **logis**: schema saat ini belum memasang constraint `FOREIGN KEY ... REFERENCES users(id)`, sehingga integritas relasi dijaga di level aplikasi.
- Data `penjual_*` pada `produk` disimpan sebagai **snapshot** agar informasi penjual tetap tampil meskipun data user berubah.

## Catatan keamanan & pengembangan
- Query database memakai **parameterized query** (`$1`, `$2`, ...) untuk mencegah SQL injection.
- Untuk produksi, `password` sebaiknya disimpan sebagai hash (mis. bcrypt/argon2), bukan plain text.
- Disarankan menambahkan constraint FK `penjual_id → users.id` dan index tambahan bila data bertambah besar.
