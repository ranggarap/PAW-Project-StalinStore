/**
 * Script load testing Stalin Store (Week 15).
 * Mengakses server aplikasi yang sedang berjalan melalui HTTP, mengukur durasi
 * tiap request, lalu menghitung p50/p95/p99, RPS, dan distribusi HTTP status.
 *
 * Contoh:
 *   node scripts/loadTest.js --url=http://localhost:4000 --requests=200 --concurrency=20 --endpoints=/health,/
 */
const http = require('http');
const https = require('https');

/**
 * Mengambil persentil dari daftar durasi terurut menaik.
 * @param {number[]} sorted - Durasi terurut menaik (ms).
 * @param {number} percentile - Persentil yang diinginkan (0-100).
 * @returns {number} Nilai persentil dalam milidetik.
 */
function percentile(sorted, percentile) {
    if (sorted.length === 0) return 0;
    const rank = Math.ceil((percentile / 100) * sorted.length) - 1;
    const index = Math.min(Math.max(rank, 0), sorted.length - 1);
    return Math.round(sorted[index] * 100) / 100;
}

/**
 * Membaca konfigurasi dari argumen command line dan environment variable.
 * @param {string[]} argv - Argumen proses (tanpa node & nama file).
 * @returns {{baseUrl: string, requests: number, concurrency: number, endpoints: string[], timeoutMs: number}}
 */
function parseArgs(argv) {
    const options = {
        baseUrl: process.env.LOAD_TARGET_URL || 'http://localhost:4000',
        requests: 200,
        concurrency: 20,
        endpoints: ['/health', '/'],
        timeoutMs: 5000
    };

    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (!arg.startsWith('--')) continue;

        const eq = arg.indexOf('=');
        let key;
        let value;
        if (eq !== -1) {
            key = arg.slice(2, eq);
            value = arg.slice(eq + 1);
        } else {
            key = arg.slice(2);
            value = argv[i + 1];
            i += 1;
        }

        if (key === 'url') options.baseUrl = value;
        else if (key === 'requests') options.requests = Number(value);
        else if (key === 'concurrency') options.concurrency = Number(value);
        else if (key === 'timeout') options.timeoutMs = Number(value);
        else if (key === 'endpoints') {
            options.endpoints = String(value)
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean);
        }
    }

    if (!Number.isInteger(options.requests) || options.requests < 1) options.requests = 200;
    if (!Number.isInteger(options.concurrency) || options.concurrency < 1) options.concurrency = 20;
    if (!Number.isFinite(options.timeoutMs) || options.timeoutMs < 1) options.timeoutMs = 5000;
    options.concurrency = Math.min(options.concurrency, options.requests);
    if (options.endpoints.length === 0) options.endpoints = ['/health', '/'];

    return options;
}

/**
 * Mengirim satu request HTTP GET dan mengukur durasinya.
 * @param {URL} targetUrl - URL lengkap endpoint yang dituju.
 * @param {number} timeoutMs - Batas waktu request dalam milidetik.
 * @param {http.Agent|https.Agent} agent - Agent koneksi yang dipakai ulang.
 * @returns {Promise<{ok: boolean, statusCode: number, durationMs: number, error?: string}>}
 */
function sendRequest(targetUrl, timeoutMs, agent) {
    return new Promise((resolve) => {
        const startedAt = process.hrtime.bigint();
        const lib = targetUrl.protocol === 'https:' ? https : http;

        const req = lib.request(targetUrl, {
            method: 'GET',
            agent,
            timeout: timeoutMs,
            headers: { Accept: '*/*' }
        }, (res) => {
            res.resume();
            res.on('end', () => {
                const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
                resolve({ ok: true, statusCode: res.statusCode, durationMs });
            });
        });

        req.on('timeout', () => {
            req.destroy(new Error('TIMEOUT'));
        });

        req.on('error', (err) => {
            const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
            resolve({
                ok: false,
                statusCode: 0,
                durationMs,
                error: err.message === 'TIMEOUT' ? 'timeout' : 'connection_error'
            });
        });

        req.end();
    });
}

/**
 * Menjalankan load test untuk satu endpoint dengan concurrency tertentu.
 * @param {string} baseUrl - URL dasar server (contoh: http://localhost:4000).
 * @param {string} endpoint - Path endpoint yang diuji.
 * @param {number} requests - Jumlah total request.
 * @param {number} concurrency - Jumlah request paralel.
 * @param {number} timeoutMs - Timeout per request.
 * @returns {Promise<Object>} Ringkasan statistik endpoint.
 */
async function runEndpoint(baseUrl, endpoint, requests, concurrency, timeoutMs) {
    const targetUrl = new URL(endpoint, baseUrl);
    const lib = targetUrl.protocol === 'https:' ? https : http;
    const agent = new lib.Agent({ keepAlive: true, maxSockets: concurrency });

    const durations = [];
    const statusCounts = {};
    const errors = {};
    let nextIndex = 0;

    const startedAt = process.hrtime.bigint();

    async function worker() {
        while (true) {
            const index = nextIndex;
            nextIndex += 1;
            if (index >= requests) return;

            const result = await sendRequest(targetUrl, timeoutMs, agent);
            durations.push(result.durationMs);

            if (result.ok) {
                statusCounts[result.statusCode] = (statusCounts[result.statusCode] || 0) + 1;
            } else {
                errors[result.error] = (errors[result.error] || 0) + 1;
            }
        }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, requests) }, worker));
    agent.destroy();

    const elapsedSeconds = Math.max(Number(process.hrtime.bigint() - startedAt) / 1e9, 0.000001);
    const sorted = [...durations].sort((a, b) => a - b);
    const httpOk = Object.entries(statusCounts)
        .filter(([code]) => Number(code) < 400)
        .reduce((sum, [, count]) => sum + count, 0);
    const httpFailed = Object.entries(statusCounts)
        .filter(([code]) => Number(code) >= 400)
        .reduce((sum, [, count]) => sum + count, 0);
    const transportFailed = Object.values(errors).reduce((sum, count) => sum + count, 0);

    return {
        endpoint,
        requests,
        p50: percentile(sorted, 50),
        p95: percentile(sorted, 95),
        p99: percentile(sorted, 99),
        rps: Math.round((requests / elapsedSeconds) * 100) / 100,
        elapsedSeconds: Math.round(elapsedSeconds * 100) / 100,
        statusCounts,
        errors,
        success: httpOk,
        failed: httpFailed + transportFailed
    };
}

/**
 * Mencetak hasil load test dalam bentuk tabel Markdown.
 * @param {Object[]} results - Hasil seluruh endpoint.
 * @returns {void}
 */
function printResults(results) {
    console.log('\n| Endpoint | p50 | p95 | p99 | RPS | HTTP Status |');
    console.log('|---|---|---|---|---|---|');
    for (const item of results) {
        const statuses = Object.entries(item.statusCounts)
            .map(([code, count]) => `${code}: ${count}`)
            .join(', ') || '-';
        console.log(`| ${item.endpoint} | ${item.p50} ms | ${item.p95} ms | ${item.p99} ms | ${item.rps} | ${statuses} |`);
    }

    console.log('\nRekap per endpoint:');
    for (const item of results) {
        const errorText = Object.entries(item.errors)
            .map(([type, count]) => `${type}: ${count}`)
            .join(', ') || '-';
        console.log(`- ${item.endpoint}: requests=${item.requests}, sukses=${item.success}, gagal=${item.failed}, durasi=${item.elapsedSeconds}s, error=${errorText}`);
    }
}

/**
 * Titik masuk utama script load testing.
 * @returns {Promise<void>}
 */
async function main() {
    const options = parseArgs(process.argv.slice(2));

    console.log('=== Stalin Store Load Test ===');
    console.log(`Target       : ${options.baseUrl}`);
    console.log(`Requests/ep  : ${options.requests}`);
    console.log(`Concurrency  : ${options.concurrency}`);
    console.log(`Timeout      : ${options.timeoutMs} ms`);
    console.log(`Endpoints    : ${options.endpoints.join(', ')}`);

    const results = [];
    for (const endpoint of options.endpoints) {
        process.stdout.write(`\nMenjalankan ${options.requests} request ke ${endpoint} ... `);
        const result = await runEndpoint(
            options.baseUrl,
            endpoint,
            options.requests,
            options.concurrency,
            options.timeoutMs
        );
        console.log('selesai');
        results.push(result);
    }

    printResults(results);

    const hasServerError = results.some((item) => {
        const status5xx = Object.keys(item.statusCounts).some((code) => Number(code) >= 500);
        return status5xx || Object.keys(item.errors).length > 0;
    });
    process.exitCode = hasServerError ? 1 : 0;
}

if (require.main === module) {
    main().catch((err) => {
        console.error('LOAD TEST ERROR:', err.message);
        process.exit(1);
    });
}

module.exports = { parseArgs, percentile, runEndpoint };
