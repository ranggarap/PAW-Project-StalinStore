/**
 * Middleware penanganan endpoint yang tidak ditemukan (404).
 * Mengembalikan JSON untuk request API dan teks sederhana untuk halaman web.
 * @param {import('express').Request} req - Objek request Express.
 * @param {import('express').Response} res - Objek response Express.
 * @param {import('express').NextFunction} next - Fungsi next middleware.
 * @returns {void}
 */
const notFound = (req, res, next) => {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({
            sukses: false,
            pesan: `Endpoint ${req.method} ${req.path} tidak ditemukan.`
        });
    }
    return res.status(404).send('Halaman tidak ditemukan.');
};

/**
 * Middleware penanganan error global.
 * Menyembunyikan detail error internal pada mode production.
 * @param {Error} err - Error yang dilempar middleware/controller.
 * @param {import('express').Request} req - Objek request Express.
 * @param {import('express').Response} res - Objek response Express.
 * @param {import('express').NextFunction} next - Fungsi next middleware.
 * @returns {void}
 */
const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const statusCode = err.status || err.statusCode || 500;
    const isApi = req.path.startsWith('/api/') || (req.headers.accept || '').includes('application/json');

    if (process.env.NODE_ENV !== 'test') {
        console.error(JSON.stringify({
            timestamp: new Date().toISOString(),
            request_id: req.id || null,
            level: 'error',
            method: req.method,
            path: req.path || req.url,
            status: statusCode,
            message: err.message
        }));
    }

    if (isApi) {
        return res.status(statusCode).json({
            sukses: false,
            pesan: 'Terjadi kesalahan pada server.',
            error: process.env.NODE_ENV === 'production' ? undefined : err.message,
            requestId: req.id || null
        });
    }

    return res.status(statusCode).send('Terjadi kesalahan pada server.');
};

module.exports = { notFound, errorHandler };
