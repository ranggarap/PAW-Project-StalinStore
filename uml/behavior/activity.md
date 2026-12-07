# Activity Diagram — Alur Pasang Iklan Produk

**PJ:** Andy Zaky Zein (20240140209)  
**Kategori:** Behavioral UML  
**Project:** Stalin Store — marketplace hardware komputer (Express 5 + EJS + PostgreSQL)

## Tujuan
Menggambarkan alur aktivitas pengguna saat memasang iklan produk, mulai dari membuka form sampai data tersimpan di database.

## Diagram (Mermaid)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Pengguna membuka /jual]
    A --> B{Sudah login?}
    B -- Tidak --> C[Redirect ke /login]
    C --> D[Login berhasil]
    D --> A
    B -- Ya --> E[Tampilkan form pasang iklan]
    E --> F[Isi nama, kategori, harga, kondisi, lokasi, gambar, deskripsi]
    F --> G[Submit POST /jual]
    G --> H{Validasi server-side lolos?}
    H -- Tidak --> I[Tampilkan pesan error + form terisi]
    I --> F
    H -- Ya --> J[Sanitasi input & simpan ke database]
    J --> K[Set flash sukses]
    K --> L[Redirect ke /produk/:id]
    L --> End([Selesai])
```

## Penjelasan alur
1. Pengguna membuka halaman `/jual`. Middleware `requireAuth` mengecek session login.
2. Jika belum login, pengguna diarahkan ke `/login`; setelah berhasil login, kembali ke form.
3. Pengguna mengisi field produk dan menekan submit.
4. Controller `postJualProduk` memanggil `validateProdukInput` untuk validasi dan sanitasi server-side.
5. Jika validasi gagal, form dirender ulang dengan pesan error dan data yang sudah diisi.
6. Jika valid, data disimpan melalui `produkModel.create()` dan pengguna diarahkan ke halaman detail produk.

## Catatan keamanan
- Validasi tidak hanya mengandalkan atribut HTML (`required`, `min`, `maxlength`), tetapi juga dicek di backend.
- Input teks dibersihkan dari spasi berlebih dan tag HTML sebelum disimpan.
- Harga divalidasi sebagai bilangan bulat dalam rentang aman.
- Query database memakai **parameterized query** (`$1`, `$2`, ...).
