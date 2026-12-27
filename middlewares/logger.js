const crypto = require('crypto');
const metrics = require('../utils/metrics');

/**
 * Membuat X-Request-Id unik untuk menelusuri satu request.
 * @returns {string} ID request berformat `req-<hex>`.
 */
function generateRequestId() {
    return `req-${crypto.randomBytes(6).toString('hex')}`;
}

/**
 * Middleware logging terstruktur (JSON) sekaligus pencatat metrik performa.
 * - Menyisipkan/meneruskan header `X-Request-Id`.
 * - Mengukur durasi respons tiap request.
 * - Mencatat metrik (total, status, 5xx, latensi) ke utils/metrics.
 * - Tidak mencatat body request, password, token, atau header sensitif.
 * @param {import('express').Request} req - Objek request Express.
 * @param {import('express').Response} res - Objek response Express.
 * @param {import('express').NextFunction} next - Fungsi next middleware.
 * @returns {void}
 */
const logger = (req, res, next) => {
    const startedAt = process.hrtime.bigint();

    const incomingId = typeof req.headers['x-request-id'] === 'string'
        ? req.headers['x-request-id'].trim()
        : '';
    const requestId = /^[A-Za-z0-9._-]{1,64}$/.test(incomingId)
        ? incomingId
        : generateRequestId();

    req.id = requestId;
    res.locals.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    let recorded = false;

    // Dengarkan event 'finish' dari respons Express agar status code akurat.
    res.on('finish', () => {
        if (recorded) return;
        recorded = true;

        const durationMs = Math.round((Number(process.hrtime.bigint() - startedAt) / 1e6) * 100) / 100;
        metrics.recordRequest(res.statusCode, durationMs);

        const logEntry = {
            timestamp: new Date().toISOString(),
            request_id: requestId,
            method: req.method,
            path: req.path || req.url,
            status: res.statusCode,
            response_time_ms: durationMs
        };

        if (process.env.NODE_ENV !== 'test') {
            console.log(JSON.stringify(logEntry));
        }
    });

    next();
};

module.exports = logger;
