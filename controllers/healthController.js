const db = require('../config/database');
const metrics = require('../utils/metrics');
const { formatDate } = require('../utils/formatter');

/**
 * GET /health - Pemeriksaan liveness proses aplikasi.
 * Selalu mengembalikan 200 selama proses Express masih berjalan.
 * @param {import('express').Request} req - Objek request Express.
 * @param {import('express').Response} res - Objek response Express.
 * @returns {void}
 */
const getHealth = (req, res) => {
    res.status(200).json({
        status: 'ok',
        service: 'stalin-store',
        uptimeSeconds: Math.round(process.uptime() * 100) / 100,
        timestamp: formatDate(),
        requestId: req.id || null
    });
};

/**
 * GET /ready - Pemeriksaan readiness aplikasi beserta status dependensi.
 * Aplikasi tetap siap melayani request saat PostgreSQL tidak tersedia karena
 * memiliki mode fallback in-memory data store.
 * @param {import('express').Request} req - Objek request Express.
 * @param {import('express').Response} res - Objek response Express.
 * @returns {void}
 */
const getReady = (req, res) => {
    const databaseStatus = db.isConnected ? 'up' : 'fallback';

    res.status(200).json({
        status: 'ready',
        checks: {
            database: {
                status: databaseStatus,
                mode: db.isConnected ? 'postgresql' : 'in-memory-fallback'
            }
        },
        timestamp: formatDate(),
        requestId: req.id || null
    });
};

/**
 * GET /api/metrics - Ringkasan metrik performa aplikasi.
 * @param {import('express').Request} req - Objek request Express.
 * @param {import('express').Response} res - Objek response Express.
 * @returns {void}
 */
const getMetrics = (req, res) => {
    res.status(200).json({
        success: true,
        data: metrics.getMetrics()
    });
};

module.exports = {
    getHealth,
    getReady,
    getMetrics
};
