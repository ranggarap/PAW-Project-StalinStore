# Week 12 - Pengujian Keamanan Aplikasi (Stalin Store)

## Informasi
- Project: `PAW-Project-StalinStore` (lanjutan project sebelumnya, bukan project baru)
- Stack: Node.js + Express 5 + EJS + PostgreSQL (`pg`) dengan fallback local store
- Lingkup pengujian: form/register/login/profile/jual/edit, pencarian produk, dan chat AI (`/api/chat`)
- Metode bukti: pengujian lokal dijalankan langsung terhadap aplikasi Express (`NODE_ENV=test`, tanpa server publik) menggunakan `supertest` + script Node; output aktual disimpan di `tugas/screenshots/`.

Catatan screenshot: pengujian dilakukan di environment CLI. Bukti eksekusi aktual dilampirkan sebagai output terminal/file evidence pada folder `tugas/screenshots/` dan cuplikan hasil pada dokumen ini.

---

## 1. Validasi Input Server-Side

### Yang diuji
Endpoint/form yang divalidasi di backend:
- `POST /api/produk` (buat produk / validasi harga, nama, kategori, kondisi, tipe data)
- `POST /jual` dan `POST /produk/:id/edit` (form web)
- `POST /register` (nama/email/password/no_hp/lokasi)
- `POST /login` (email/password wajib)
- `POST /profile` (nama/no_hp/lokasi/bio)

Perbaikan yang diterapkan:
- Menambah utilitas validasi server-side `utils/validator.js`.
- Controller menolak input invalid dengan status 400/401 (bukan hanya mengandalkan atribut HTML).
- Validasi harga: harus angka bulat, finite, minimal 1000, maksimal 2.000.000.000.
- Validasi nama/kategori/kondisi/email/password/no_hp/lokasi/deskripsi (wajib, panjang, format, whitelist).

### Payload / skenario
1. Harga sangat besar:
```json
{"nama":"Test Produk","kategori":"Laptop","harga":999999999999999,"kondisi":"Baru","lokasi":"Sleman","deskripsi":"tes"}
```
2. Field wajib kosong (nama tidak diisi):
```json
{"kategori":"Laptop","harga":1000000,"kondisi":"Baru"}
```
3. Tipe data salah (harga string "abc"):
```json
{"nama":"Produk Tes","kategori":"Laptop","harga":"abc","kondisi":"Baru"}
```
4. Input kosong / spasi saja:
```json
{"nama":"   ","kategori":"Laptop","harga":1000000,"kondisi":"Baru"}
```

### Hasil aktual (setelah perbaikan)
```json
"hugeNumber": {
  "status": 400,
  "body": {
    "sukses": false,
    "pesan": "Validasi gagal",
    "errors": ["Harga terlalu besar. Maksimal Rp 2.000.000.000."]
  }
}
```
```json
"missingName": {
  "status": 400,
  "body": {
    "sukses": false,
    "pesan": "Validasi gagal",
    "errors": ["Nama produk wajib diisi."]
  }
}
```
```json
"wrongType": {
  "status": 400,
  "body": {
    "sukses": false,
    "pesan": "Validasi gagal",
    "errors": ["Harga harus berupa angka yang valid."]
  }
}
```
```json
"emptySpacesName": {
  "status": 400,
  "body": {
    "sukses": false,
    "pesan": "Validasi gagal",
    "errors": ["Nama produk wajib diisi."]
  }
}
```

### Analisis
- **Status: AMAN (setelah perbaikan).**
- Sebelum perbaikan, `createProdukAPI`/`postJualProduk` hanya cek `!nama || !harga`, sehingga angka sangat besar, tipe data tidak sesuai, atau nama berisi spasi saja berpotensi lolos/logika menjadi tidak aman.
- Sesudah perbaikan, backend menolak data invalid, memberi pesan error yang jelas, dan data invalid **tidak disimpan** ke database/store.
- Validasi tetap berjalan walau validasi frontend dilewati karena pengecekan ada di controller/server.

---

## 2. Sanitasi Input (Input Sanitization)

### Payload / skenario
Input dengan spasi depan/belakang dan markup HTML:
```json
{
  "nama": "  Rizki Ramadan  ",
  "kategori": "Laptop",
  "harga": 1500000,
  "kondisi": "Baru",
  "lokasi": "  Sleman  ",
  "deskripsi": "<b>tes</b> deskripsi"
}
```

### Hasil aktual
Request diterima (data valid setelah dibersihkan), dan data tersimpan dalam bentuk tersanitasi:
```json
"sanitized": {
  "status": 201,
  "body": {
    "sukses": true,
    "nama": "Rizki Ramadan",
    "lokasi": "Sleman",
    "deskripsi": "tes deskripsi",
    "harga": 1500000
  }
}
```

Perbandingan before/after:
| Field | Input (sebelum) | Hasil tersimpan (sesudah) |
|---|---|---|
| nama | `"  Rizki Ramadan  "` | `"Rizki Ramadan"` |
| lokasi | `"  Sleman  "` | `"Sleman"` |
| deskripsi | `"<b>tes</b> deskripsi"` | `"tes deskripsi"` |

### Analisis
- **Status: AMAN (setelah perbaikan).**
- Spasi awal/akhir dan spasi berlebih dinormalisasi dengan `sanitizeText()`/`trim()`.
- Markup HTML pada field teks dibersihkan (`stripHtmlTags`) sebelum disimpan, sehingga input seperti `<b>tes</b>` tidak ikut tersimpan sebagai markup.
- Makna input valid tetap terjaga (contoh "Rizki Ramadan" tetap sama, hanya dirapikan).
- Untuk register, sanitasi juga menormalkan email menjadi lowercase dan menolak nama yang hanya berisi spasi.

---

## 3. HTML Escaping

### Payload pengujian
```html
<b>apa gitu</b> <img src=x onerror=alert(1)>
```

### Perbandingan output EJS
Pengujian dilakukan dengan engine EJS yang sama seperti project (`views/*.ejs`):

```text
PAYLOAD: <b>apa gitu</b> <img src=x onerror=alert(1)>
ESCAPED (<%= %>): <div>Escaped: &lt;b&gt;apa gitu&lt;/b&gt; &lt;img src=x onerror=alert(1)&gt;</div>
RAW (<%- %>):     <div>Raw: <b>apa gitu</b> <img src=x onerror=alert(1)></div>
```

Sumber bukti: `tugas/screenshots/week12-html-escape-demo.txt` (dihasilkan dari `node` + `ejs.render`).

### Analisis
- **Status: AMAN (default project).**
- `<%= %>` melakukan auto-escape: tag `<b>` dan `<img onerror=...>` ditampilkan sebagai teks, **tidak dieksekusi** oleh browser.
- `<%- %>` menampilkan HTML mentah: tag dapat diproses browser dan payload event handler berpotensi menjalankan script (XSS).
- Pada project ini, view menggunakan output escaped (`<%= %>`) untuk data user; tidak ditemukan penggunaan `<%- %>` pada `views/*.ejs`.
- Karena itu, output input pengguna sebaiknya **selalu memakai `<%= %>` secara default**; `<%- %>` hanya untuk HTML yang benar-benar tepercaya/sudah disanitasi ketat.

---

## 4. SQL Injection

### Payload pengujian
```text
' OR '1'='1
```

### Skenario
- Endpoint diuji: `GET /api/produk?q=' OR '1'='1` dan halaman web `GET /?q=' OR '1'='1`.
- Target kode: `models/produkModel.js` fungsi `getAll()`.

### Hasil aktual
```json
"sqli": {
  "status": 200,
  "total": 0,
  "sampleNames": []
}
```
```json
"sqliWeb": {
  "status": 200,
  "containsAllProductsLeak": 0,
  "bodyLength": 24479
}
```

### Bukti mekanisme aman di kode
Query memakai parameterized query (placeholder `$n`), bukan string concatenation:
```js
params.push(`%${q.trim()}%`);
queryStr += ` AND (nama ILIKE $${params.length} OR deskripsi ILIKE $${params.length} OR kategori ILIKE $${params.length})`;
const result = await db.query(queryStr, params);
```

### Analisis
- **Status: AMAN.**
- Payload diperlakukan sebagai teks pencarian biasa, bukan bagian dari perintah SQL.
- Hasil pencarian tidak membocorkan seluruh produk (total 0 / tidak ada kartu produk hasil injeksi).
- Backend menggunakan parameterized query (`pg` dengan `$1`, `$2`, ...), sehingga struktur query SQL tidak bisa diubah oleh input user.

---

## 5. XSS (Cross-Site Scripting)

### Payload pengujian
```html
<script>alert('XSS dari ' + document.cookie)</script>
```

### Skenario
- Dikirim ke endpoint chat: `POST /api/chat` dengan body `{"message":"<script>alert('XSS dari ' + document.cookie)</script>"}`.
- Dicek apakah script lolos sebagai payload executable.

### Hasil aktual
```json
"xssChat": {
  "status": 200,
  "body": {
    "success": true,
    "data": {
      "reply": "Terima kasih telah bertanya di Stalin Store! Terkait pertanyaan Anda \"alert('XSS dari ' + document.cookie)\", kami memiliki beragam komponen PC, laptop, monitor, dan aksesoris yang siap melengkapi kebutuhan komputasi Anda. ...",
      "products": [ ... ],
      "guardrailBlocked": false,
      "source": "fallback_general"
    }
  }
}
```

### Analisis
- **Status: AMAN.**
- Tag `<script>` **tidak dieksekusi** dan tidak dipertahankan sebagai tag script; middleware `middlewares/validateChatInput.js` melakukan sanitasi `strip tag HTML` (`replace(/<[^>]*>?/gm, '')`) sebelum diproses.
- Pada sisi tampilan chat (`views/chat.ejs`), pesan user juga di-escape lewat fungsi `escapeHtml()` sebelum dimasukkan ke DOM (`innerHTML`), sehingga defense-in-depth tetap ada.
- Output AI/bot juga dirender melalui `escapeHtml()` lalu formatting terbatas (bold/newline), bukan raw HTML langsung dari input user.
- Rekomendasi lanjutan: tambahkan Content Security Policy (CSP) dan hindari `innerHTML` bila memungkinkan untuk memperkuat pertahanan.

---

## 6. Analisis Hasil Pengujian

### Ringkasan
| Pengujian | Hasil | Keterangan |
|---|---:|---|
| Validasi input server-side | Aman (setelah perbaikan) | Input invalid ditolak (400) dengan pesan jelas; data tidak disimpan |
| Sanitasi input | Aman (setelah perbaikan) | Spasi dirapikan, HTML tag dibuang pada field teks |
| HTML escaping | Aman | EJS `<%= %>` escape output; `<%- %>` raw terbukti berbahaya |
| SQL Injection | Aman | Parameterized query (`$1..$n`) mencegah perubahan struktur SQL |
| XSS (chat) | Aman | Sanitasi server-side + escaping client-side mencegah eksekusi script |

### Temuan dan perbaikan
- **Temuan awal:** validasi backend lemah (hanya cek nama/harga ada/tidak), register bisa menerima nama spasi saja, dan API update/create bisa menerima nilai tidak tervalidasi.
- **Perbaikan:** tambah `utils/validator.js`, pasang validasi+sanitasi di `mainController` dan `authController`, tolak tipe/range/format invalid.
- **Kerentanan SQLi/XSS tidak terbukti aktif** pada pengujian ini karena query sudah parameterized dan output EJS/client escaping sudah diterapkan; tetap didokumentasikan dengan payload uji.

---

## 7. Bukti / Cara Reproduksi Lokal

Jalankan dari root project:

```powershell
# 1) Demo HTML escaping EJS (<%= %> vs <%- %>)
node -e "const ejs=require('ejs'); const payload=\"<b>apa gitu</b> <img src=x onerror=alert(1)>\"; console.log(ejs.render('<div>Escaped: <%= input %></div>',{input:payload})); console.log(ejs.render('<div>Raw: <%- input %></div>',{input:payload}));"

# 2) Uji API/chat/SQLi/validasi/sanitasi via Supertest (local app, no DB server needed)
node tests/manual-security-check.js
```

File evidence:
- `tugas/screenshots/week12-html-escape-demo.txt`
- `tests/manual-security-check.js` (script pengujian lokal)
