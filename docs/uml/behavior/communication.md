# Communication Diagram — Alur Chat AI

**PJ:** Sheillo Agra Putratama (20240140249)  
**Kategori:** Behavioral UML  
**Project:** Stalin Store — marketplace hardware komputer (Express 5 + EJS + PostgreSQL + AI Assistant)

> Diagram Mermaid di bawah dirender otomatis oleh GitHub, jadi bisa langsung dibaca tanpa install apa pun.

## Tujuan
Menunjukkan objek-objek yang terlibat dalam alur chat AI beserta pesan bernomor yang dipertukarkan antar objek.

## Diagram

```mermaid
flowchart LR
    U([Pengguna])
    V[chat.ejs]
    R[chat.routes]
    M[validateChatInput]
    C[chat.controller]
    S[gemini.service]
    P[produkModel]
    D[(Database)]

    U -->|"1: input pesan"| V
    V -->|"2: POST /api/chat"| R
    R -->|"3: validasi & sanitasi"| M
    M -->|"4: next() + sanitizedMessage"| C
    C -->|"5: generateResponse()"| S
    S -->|"6: getAll()"| P
    P -->|"7: SELECT (parameterized)"| D
    D -->|"8: rows"| P
    P -->|"9: daftar produk"| S
    S -->|"10: reply + products"| C
    C -->|"11: JSON response"| V
    V -->|"12: render + escapeHtml"| U
```

## Penjelasan pesan
| No | Pengirim → Penerima | Pesan | Keterangan |
|---|---|---|---|
| 1 | Pengguna → `chat.ejs` | Input pesan | Pengguna mengetik pertanyaan. |
| 2 | `chat.ejs` → `chat.routes` | `POST /api/chat` | Request berisi `{ message }`. |
| 3 | `chat.routes` → `validateChatInput` | Validasi & sanitasi | Cek kosong, panjang, prompt injection, strip tag HTML. |
| 4 | `validateChatInput` → `chat.controller` | `next()` | Melanjutkan request dengan `sanitizedMessage`. |
| 5 | `chat.controller` → `gemini.service` | `generateResponse()` | Meminta jawaban AI. |
| 6 | `gemini.service` → `produkModel` | `getAll()` | Membaca katalog untuk konteks/grounding. |
| 7 | `produkModel` → `Database` | `SELECT` | Query parameterized ke tabel `produk`. |
| 8 | `Database` → `produkModel` | `rows` | Hasil query. |
| 9 | `produkModel` → `gemini.service` | Daftar produk | Data katalog untuk konteks AI. |
| 10 | `gemini.service` → `chat.controller` | `{ reply, products }` | Jawaban AI + produk terkait. |
| 11 | `chat.controller` → `chat.ejs` | JSON response | `{ success, data }`. |
| 12 | `chat.ejs` → Pengguna | Render pesan | `escapeHtml()` lalu tampilkan jawaban. |

## Catatan
- Communication diagram menekankan **objek dan pesan**, sedangkan sequence diagram menekankan **urutan waktu**.
- Alur ini sama dengan sequence diagram chat AI, tetapi disajikan dari sudut pandang kolaborasi objek.
- Validasi, sanitasi, escaping, dan parameterized query tetap menjadi bagian dari alur.
