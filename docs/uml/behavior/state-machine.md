# State Machine Diagram — Status Stok Produk

**PJ:** Rangga Fadhilah Akbar (20240140211)  
**Kategori:** Behavioral UML  
**Project:** Stalin Store — marketplace hardware komputer (Express 5 + EJS + PostgreSQL)

> Diagram Mermaid di bawah dirender otomatis oleh GitHub, jadi bisa langsung dibaca tanpa install apa pun.

## Tujuan
Menggambarkan perubahan status ketersediaan produk (`stok`) dari dibuat, dijual, diedit, sampai dihapus.

## Diagram

```mermaid
stateDiagram-v2
    [*] --> Tersedia : create (stok = true)
    Tersedia --> Terjual : toggleStok()
    Terjual --> Tersedia : toggleStok()
    Tersedia --> Tersedia : edit data produk
    Terjual --> Terjual : edit data produk
    Tersedia --> Dihapus : delete()
    Terjual --> Dihapus : delete()
    Dihapus --> [*]
```

## Penjelasan state
| State | Arti | Representasi database |
|---|---|---|
| **Tersedia** | Produk masih dijual dan bisa dibeli. | `stok = true` |
| **Terjual** | Produk sudah terjual / stok habis. | `stok = false` |
| **Dihapus** | Produk dihapus dari katalog. | Row dihapus dari tabel `produk` |

## Transisi
| Dari | Aksi | Ke | Endpoint / method |
|---|---|---|---|
| — | Buat produk baru | Tersedia | `POST /jual`, `POST /api/produk` → `produkModel.create()` |
| Tersedia | Toggle stok | Terjual | `POST /produk/:id/toggle-stok` → `toggleStok()` |
| Terjual | Toggle stok | Tersedia | `POST /produk/:id/toggle-stok` → `toggleStok()` |
| Tersedia / Terjual | Edit data | State sama | `POST /produk/:id/edit` → `produkModel.update()` |
| Tersedia / Terjual | Hapus produk | Dihapus | `POST /produk/:id/delete` → `produkModel.delete()` |

## Catatan implementasi
- Status stok disimpan sebagai boolean `stok` pada tabel `produk`.
- Nilai awal produk baru adalah `true` (Tersedia), kecuali dikirim eksplisit saat membuat produk.
- `toggleStok()` membalik nilai boolean (`NOT stok`) di database.
- Penghapusan produk bersifat permanen (hard delete) pada implementasi saat ini.
