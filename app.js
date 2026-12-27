// Muat environment variable (.env) paling awal sebelum modul lain membaca process.env
require('./config/env');

const express = require('express');
const path = require('path');
const config = require('./config/appConfig');
const db = require('./config/database');
const geminiConfig = require('./config/gemini');
const telegramConfig = require('./config/telegram');
const telegramBot = require('./services/telegramBot.service');
const logger = require('./middlewares/logger');
const { notFound, errorHandler } = require('./middlewares/errorHandler');
const { sessionMiddleware } = require('./middlewares/auth');
const routes = require('./routes');

const app = express();
const PORT = config.port;

// Sembunyikan header X-Powered-By sebagai langkah keamanan dasar
app.disable('x-powered-by');

// Konfigurasi View Engine (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware parsing request body (JSON & URL-Encoded Form Data)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Pasang Session & Auth Middleware
app.use(sessionMiddleware);

// Pasang Custom Middleware Logger + Request ID + Metrics
// (Mencatat method, path, status, durasi, request_id dalam format JSON)
app.use(logger);

// Hubungkan Seluruh Rute Aplikasi (Frontend Web, REST API CRUD, Monitoring, & AI Assistant)
app.use('/', routes);

// Penanganan 404 dan error global
app.use(notFound);
app.use(errorHandler);

// Inisialisasi Koneksi Database dan Jalankan Server
async function startServer() {
    console.log(`[INFO] Menginisialisasi koneksi database...`);
    await db.initDb();

    app.listen(PORT, () => {
        const telegramStatus = telegramConfig.isPollingEnabled
            ? 'Long Polling aktif'
            : telegramConfig.isConfigured
                ? 'Notifikasi aktif (polling nonaktif)'
                : 'Belum dikonfigurasi (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID kosong)';

        console.log(`=================================================`);
        console.log(`🚀 ${config.appName} (EJS MVC & AI Gemini) berjalan di: http://localhost:${PORT}`);
        console.log(`💾 Status Database     : ${db.isConnected ? 'PostgreSQL Terhubung' : 'Data Store Aktif'}`);
        console.log(`🧠 Status Google Gemini: ${geminiConfig.isConfigured ? 'API Key Terkonfigurasi' : 'Fallback Engine Aktif (PRD Fallback)'}`);
        console.log(`🤖 Halaman AI Assistant: http://localhost:${PORT}/chat`);
        console.log(`📡 Endpoint API Chat   : http://localhost:${PORT}/api/chat (POST)`);
        console.log(`📡 Endpoint API Status : http://localhost:${PORT}/api/status`);
        console.log(`💻 Endpoint API Produk : http://localhost:${PORT}/api/produk (GET, POST)`);
        console.log(`📨 Status Telegram Bot : ${telegramStatus}`);
        console.log(`=================================================`);

        if (telegramConfig.isPollingEnabled) {
            telegramBot.startPolling();
        }
    });
}

// Jalankan server hanya saat file dipanggil langsung (node app.js).
// Saat di-import oleh Vitest/Supertest, cukup ekspor instance Express-nya
// agar tidak membuka port atau koneksi database selama pengujian.
if (process.env.NODE_ENV !== 'test') {
    startServer();

    const shutdown = () => {
        telegramBot.stopPolling();
        process.exit(0);
    };
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
}

module.exports = app;
