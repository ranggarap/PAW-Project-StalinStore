Halaman Utama
<img width="1917" height="1031" alt="image" src="https://github.com/user-attachments/assets/2e2ee8b2-ad5e-49f4-800e-1e51856c066a" />
Halaman Status
<img width="1917" height="1070" alt="image" src="https://github.com/user-attachments/assets/a8b13a5f-b96c-4150-8263-d4e29a24c0d0" />
Halaman Produk
<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/f1388a41-9b8c-4638-88ee-2ce05a8f21b1" />

PENGETESAN
Koneksi
<img width="1455" height="851" alt="gambar" src="https://github.com/user-attachments/assets/aea05642-94b5-49e7-898e-abe8f8a73075" />
Read All
<img width="1451" height="1079" alt="gambar" src="https://github.com/user-attachments/assets/71eb1bfa-72c6-4a23-9396-5b1cdb775c12" />
Read ID 1
<img width="1462" height="1075" alt="gambar" src="https://github.com/user-attachments/assets/6a1a72ef-90e7-4dd1-b1ee-fc8ef7fea36e" />
Create
<img width="1469" height="1079" alt="gambar" src="https://github.com/user-attachments/assets/60f9d463-fd3e-4922-80a5-1ad80435867c" />
Update
<img width="1467" height="1079" alt="gambar" src="https://github.com/user-attachments/assets/6a743d43-c925-4d6d-8238-534d6ed48fad" />
Delete
<img width="1470" height="1079" alt="gambar" src="https://github.com/user-attachments/assets/9c9ee1ac-8a3c-474a-ad1c-84f447430927" />
Test AI dalam konteks
<img width="959" height="472" alt="image" src="https://github.com/user-attachments/assets/9a765042-77cd-4673-951a-59b75e166d14" />
test AI di luar konteks judul
<img width="959" height="502" alt="image" src="https://github.com/user-attachments/assets/ee7bc47e-f977-40b6-ab74-bb22644ad90b" />

## Integrasi Telegram Bot (Week 14)

Stalin Store terintegrasi dengan Telegram Bot melalui backend Express:

- **Notifikasi otomatis** dikirim setelah proses bisnis berhasil: pasang iklan baru (`POST /jual`, `POST /api/produk`), perubahan status stok, dan registrasi pengguna baru.
- **Bot command** melalui long polling: `/start`, `/help`, `/stok [kata kunci]`, dan `/ringkasan`. Command `/stok` dan `/ringkasan` mengambil data langsung dari database/aplikasi dan hanya dapat digunakan oleh admin (`TELEGRAM_CHAT_ID` atau `TELEGRAM_ADMIN_CHAT_IDS`).

### Konfigurasi

Salin `.env.example` ke `.env`, lalu isi kredensial bot (jangan commit `.env`):

```env
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
TELEGRAM_ADMIN_CHAT_IDS=
TELEGRAM_POLLING_ENABLED=true
```

Jalankan aplikasi dengan `npm start`. Bot akan otomatis memulai long polling bila token dikonfigurasi.

### Pengujian

```bash
npm test
npm run test:telegram-simulation
```

Dokumentasi lengkap implementasi dan hasil pengujian ada di [`tugas/week14-tugas.md`](tugas/week14-tugas.md).
