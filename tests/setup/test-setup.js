// Konfigurasi awal yang dijalankan sebelum setiap file test dimuat.
// Menandakan mode test sehingga app.js tidak memanggil startServer()
// (tidak membuka port 5173 dan tidak menginisialisasi PostgreSQL).
process.env.NODE_ENV = 'test';

// Pastikan perilaku AI deterministik: gunakan Intelligent Fallback Engine,
// bukan panggilan Google Gemini API yang bergantung pada jaringan/kunci API.
delete process.env.GEMINI_API_KEY;

// Jalur error/negatif memang sengaja diuji, sehingga log error internal
// aplikasi disembunyikan agar keluaran test runner tetap mudah dibaca.
// Memakai assignment biasa (bukan vi.spyOn) supaya tidak ikut dikembalikan
// oleh vi.restoreAllMocks() di tiap file test.
console.error = () => {};
