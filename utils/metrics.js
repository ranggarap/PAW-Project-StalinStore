/**
 * Pencatat metrik performa aplikasi secara in-memory.
 * Metrik dipakai oleh middleware logger dan endpoint GET /api/metrics.
 */

const MAX_DURATION_SAMPLES = 10000;

let durations = [];
let statusCounts = {};
let totalRequests = 0;
let error5xx = 0;
let startedAt = Date.now();

/**
 * Membulatkan angka ke sejumlah digit desimal.
 * @param {number} value - Nilai yang dibulatkan.
 * @param {number} [digits=2] - Jumlah digit desimal.
 * @returns {number} Nilai terbulatkan.
 */
function round(value, digits = 2) {
    const factor = 10 ** digits;
    return Math.round((Number(value) || 0) * factor) / factor;
}

/**
 * Menghitung persentil dari array durasi yang sudah terurut menaik.
 * @param {number[]} sortedDurations - Durasi terurut menaik (ms).
 * @param {number} percentile - Persentil yang diinginkan (0-100).
 * @returns {number} Nilai persentil dalam milidetik.
 */
function percentile(sortedDurations, percentile) {
    if (sortedDurations.length === 0) return 0;
    const rank = Math.ceil((percentile / 100) * sortedDurations.length) - 1;
    const index = Math.min(Math.max(rank, 0), sortedDurations.length - 1);
    return round(sortedDurations[index]);
}

/**
 * Mencatat satu request yang selesai diproses.
 * @param {number} statusCode - HTTP status code respons.
 * @param {number} durationMs - Durasi pemrosesan request dalam milidetik.
 * @returns {void}
 */
function recordRequest(statusCode, durationMs) {
    const code = Number(statusCode) || 0;
    const duration = Number(durationMs) || 0;

    totalRequests += 1;
    statusCounts[code] = (statusCounts[code] || 0) + 1;
    if (code >= 500) error5xx += 1;

    if (durations.length >= MAX_DURATION_SAMPLES) {
        durations.shift();
    }
    durations.push(duration);
}

/**
 * Mengambil ringkasan metrik performa aplikasi.
 * @returns {Object} Ringkasan total request, status, latensi, RPS, dan memori.
 */
function getMetrics() {
    const sorted = [...durations].sort((a, b) => a - b);
    const totalDuration = sorted.reduce((sum, value) => sum + value, 0);
    const uptimeSeconds = Math.max((Date.now() - startedAt) / 1000, 0.001);
    const memory = process.memoryUsage();

    const statusClasses = { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 };
    for (const [code, count] of Object.entries(statusCounts)) {
        const hundred = Math.floor(Number(code) / 100);
        const key = `${hundred}xx`;
        if (statusClasses[key] !== undefined) statusClasses[key] += count;
    }

    return {
        totalRequests,
        statusCodes: { ...statusCounts },
        statusClasses,
        error5xx,
        latencyMs: {
            p50: percentile(sorted, 50),
            p95: percentile(sorted, 95),
            p99: percentile(sorted, 99),
            avg: sorted.length ? round(totalDuration / sorted.length) : 0,
            samples: sorted.length
        },
        rps: round(totalRequests / uptimeSeconds),
        uptimeSeconds: round(uptimeSeconds),
        memoryUsage: {
            rssBytes: memory.rss,
            heapTotalBytes: memory.heapTotal,
            heapUsedBytes: memory.heapUsed,
            externalBytes: memory.external,
            rssMB: round(memory.rss / 1024 / 1024),
            heapUsedMB: round(memory.heapUsed / 1024 / 1024)
        },
        timestamp: new Date().toISOString()
    };
}

/**
 * Mereset seluruh metrik (dipakai pada pengujian otomatis).
 * @returns {void}
 */
function resetMetrics() {
    durations = [];
    statusCounts = {};
    totalRequests = 0;
    error5xx = 0;
    startedAt = Date.now();
}

module.exports = {
    recordRequest,
    getMetrics,
    resetMetrics,
    percentile,
    MAX_DURATION_SAMPLES
};
