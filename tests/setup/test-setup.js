// Konfigurasi awal yang dijalankan sebelum setiap file test dimuat.
// Menandakan mode test sehingga app.js tidak memanggil startServer()
// (tidak membuka port 5173 dan tidak menginisialisasi PostgreSQL).
process.env.NODE_ENV = 'test';

// Pastikan perilaku AI deterministik: gunakan Intelligent Fallback Engine,
// bukan panggilan Google Gemini API yang bergantung pada jaringan/kunci API.
delete process.env.GEMINI_API_KEY;

// Pastikan integrasi Telegram tidak memanggil API sungguhan selama test.
// Test yang membutuhkan Telegram akan mengatur env dan mem-mock fetch sendiri.
delete process.env.TELEGRAM_BOT_TOKEN;
delete process.env.TELEGRAM_CHAT_ID;
delete process.env.TELEGRAM_ADMIN_CHAT_IDS;
delete process.env.TELEGRAM_API_BASE;
delete process.env.TELEGRAM_POLLING_ENABLED;
delete process.env.TELEGRAM_POLL_TIMEOUT_SECONDS;
delete process.env.TELEGRAM_POLL_RETRY_DELAY_MS;

// Jalur error/negatif memang sengaja diuji, sehingga log error internal
// aplikasi disembunyikan agar keluaran test runner tetap mudah dibaca.
// Memakai assignment biasa (bukan vi.spyOn) supaya tidak ikut dikembalikan
// oleh vi.restoreAllMocks() di tiap file test.
console.error = () => {};
