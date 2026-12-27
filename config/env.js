/**
 * Pemuatan environment variable terpusat dari file `.env` di root proyek.
 * Semua modul konfigurasi memakai modul ini agar tidak ada duplikasi logika
 * pembacaan `.env` dan urutan pemuatan variabel selalu konsisten.
 */
const path = require('path');
const fs = require('fs');

let sudahDimuat = false;

/**
 * Memuat file `.env` satu kali ke dalam `process.env`.
 * Variabel yang sudah ada di lingkungan proses tidak ditimpa.
 * @returns {void}
 */
function loadEnv() {
    if (sudahDimuat) return;
    sudahDimuat = true;

    const envPath = path.join(__dirname, '..', '.env');
    if (!fs.existsSync(envPath)) return;

    if (typeof process.loadEnvFile === 'function') {
        try {
            process.loadEnvFile(envPath);
        } catch (err) {
            // Abaikan error parsing internal agar aplikasi tetap berjalan
        }
    } else {
        try {
            require('dotenv').config({ path: envPath });
        } catch (err) {
            // dotenv opsional pada lingkungan Node lama
        }
    }
}

loadEnv();

module.exports = { loadEnv };
