// Pastikan .env sudah dimuat sebelum membaca process.env
require('./env');

/**
 * Konfigurasi aplikasi terpusat.
 * Nilai sensitif dibaca dari environment variable dengan fallback aman untuk
 * lingkungan pengembangan lokal.
 */
module.exports = {
    port: Number(process.env.PORT) || 5173,
    appName: "Stalin Store",
    secretKey: process.env.SESSION_SECRET || "stalin-store-secure-session-key",
    categories: [
        "Semua Kategori",
        "Laptop",
        "Komputer",
        "Komponen PC",
        "Monitor",
        "Aksesoris Gaming"
    ],
    locations: [
        "Semua Lokasi",
        "Sleman, D.I. Yogyakarta",
        "Depok, Sleman",
        "Kota Yogyakarta",
        "Bantul, D.I. Yogyakarta",
        "Mlati, Sleman"
    ]
};
