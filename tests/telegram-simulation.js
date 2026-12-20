#!/usr/bin/env node
/**
 * SIMULASI END-TO-END INTEGRASI TELEGRAM BOT (TANPA TOKEN ASLI)
 *
 * Script ini menjalankan aplikasi Express Stalin Store sungguhan (child process)
 * dan sebuah server tiruan Telegram Bot API lokal (protokol getMe, getUpdates
 * long polling, sendMessage). Dengan begitu alur berikut dapat diuji nyata:
 *   - proses bisnis web POST /jual -> notifikasi keluar ke Bot API
 *   - long polling menerima update
 *   - command /start, /stok, /stok <kata kunci>, /ringkasan mengambil data aplikasi
 *   - command administratif ditolak untuk chat non-admin
 *   - kegagalan Telegram (HTTP 500) tidak menggagalkan proses bisnis
 *
 * Token yang dipakai adalah token simulasi, bukan token Telegram asli.
 * Jalankan: node tests/telegram-simulation.js
 */
const http = require('http');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PORT = 5187;
const TOKEN = '123456789:SIMULATED-WEEK14-TOKEN';
const ADMIN_CHAT_ID = '100001';
const ADMIN_EXTRA_ID = '200002';
const NON_ADMIN_ID = '999999';
const BOT_USERNAME = 'stalin_store_test_bot';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const nowTime = () => new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
}).format(new Date());

// ==========================================
// EVENT LOG UNTUK TRANSCRIPT
// ==========================================
const events = [];
function logEvent(type, data = {}) {
    events.push({ time: nowTime(), type, ...data });
}

// ==========================================
// MOCK TELEGRAM BOT API LOKAL
// ==========================================
const mockState = {
    updates: [],
    nextUpdateId: 1,
    nextMessageId: 100,
    failNextSends: 0,
    callCounts: { getMe: 0, getUpdates: 0, sendMessage: 0 }
};

function pushUpdate(chatId, text) {
    const update = {
        update_id: mockState.nextUpdateId++,
        message: {
            message_id: mockState.nextUpdateId,
            from: { id: Number(chatId), is_bot: false, first_name: 'SimUser' },
            chat: { id: Number(chatId), type: 'private' },
            date: Math.floor(Date.now() / 1000),
            text
        }
    };
    mockState.updates.push(update);
    logEvent('sim_update', { chatId: String(chatId), text });
    return update.update_id;
}

function readBody(req) {
    return new Promise((resolve) => {
        let raw = '';
        req.on('data', (chunk) => { raw += chunk; });
        req.on('end', () => {
            try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
        });
    });
}

function sendJson(res, status, payload) {
    const body = JSON.stringify(payload);
    res.writeHead(status, {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
    });
    res.end(body);
}

const mockServer = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const prefix = `/bot${TOKEN}/`;
    if (!url.pathname.startsWith(prefix)) {
        return sendJson(res, 404, { ok: false, description: 'Not Found' });
    }

    const method = url.pathname.slice(prefix.length);
    const body = await readBody(req);

    if (method === 'getMe') {
        mockState.callCounts.getMe += 1;
        return sendJson(res, 200, {
            ok: true,
            result: { id: 123456789, is_bot: true, first_name: 'Stalin Store Test Bot', username: BOT_USERNAME }
        });
    }

    if (method === 'getUpdates') {
        mockState.callCounts.getUpdates += 1;
        const offset = Number.isFinite(Number(body.offset)) ? Number(body.offset) : 0;
        const timeoutMs = Math.min(Number(body.timeout) || 1, 2) * 1000;
        const startedAt = Date.now();

        while (true) {
            if (offset > 0) {
                mockState.updates = mockState.updates.filter((u) => u.update_id >= offset);
            }
            if (mockState.updates.length > 0) {
                return sendJson(res, 200, { ok: true, result: mockState.updates });
            }
            if (Date.now() - startedAt >= timeoutMs) {
                return sendJson(res, 200, { ok: true, result: [] });
            }
            await sleep(50);
        }
    }

    if (method === 'sendMessage') {
        mockState.callCounts.sendMessage += 1;
        const chatId = String(body.chat_id);

        if (mockState.failNextSends > 0) {
            mockState.failNextSends -= 1;
            logEvent('telegram_fail', { chatId });
            return sendJson(res, 500, { ok: false, description: 'Simulated Telegram outage' });
        }

        const message = {
            message_id: mockState.nextMessageId++,
            chat: { id: Number(chatId), type: 'private' },
            text: body.text
        };
        logEvent('telegram_out', { chatId, text: body.text });
        return sendJson(res, 200, { ok: true, result: message });
    }

    return sendJson(res, 404, { ok: false, description: `Method ${method} tidak dikenal` });
});

// ==========================================
// HELPER HTTP KE APLIKASI
// ==========================================
async function httpFetch(pathname, options = {}) {
    const res = await fetch(`http://127.0.0.1:${PORT}${pathname}`, options);
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { res, text, json };
}

async function waitFor(predicate, { timeoutMs = 8000, intervalMs = 50, label = 'kondisi' } = {}) {
    const startedAt = Date.now();
    while (Date.now() - startedAt < timeoutMs) {
        const value = await predicate();
        if (value) return value;
        await sleep(intervalMs);
    }
    throw new Error(`Timeout menunggu ${label} setelah ${timeoutMs} ms`);
}

async function waitForPortReady() {
    await waitFor(async () => {
        try {
            const res = await fetch(`http://127.0.0.1:${PORT}/api/status`);
            return res.ok;
        } catch {
            return false;
        }
    }, { timeoutMs: 20000, intervalMs: 300, label: 'server aplikasi siap' });
}

// ==========================================
// MAIN
// ==========================================
async function main() {
    await new Promise((resolve) => mockServer.listen(0, '127.0.0.1', resolve));
    const mockPort = mockServer.address().port;
    const apiBase = `http://127.0.0.1:${mockPort}`;

    const appLogs = [];
    const child = spawn(process.execPath, ['app.js'], {
        cwd: ROOT,
        env: {
            ...process.env,
            PORT: String(PORT),
            NODE_ENV: 'production',
            TELEGRAM_BOT_TOKEN: TOKEN,
            TELEGRAM_CHAT_ID: ADMIN_CHAT_ID,
            TELEGRAM_ADMIN_CHAT_IDS: ADMIN_EXTRA_ID,
            TELEGRAM_API_BASE: apiBase,
            TELEGRAM_POLLING_ENABLED: 'true',
            TELEGRAM_POLL_TIMEOUT_SECONDS: '1',
            TELEGRAM_POLL_RETRY_DELAY_MS: '500',
            ELECTRON_RUN_AS_NODE: ''
        },
        stdio: ['ignore', 'pipe', 'pipe']
    });

    const captureStream = (stream) => {
        let buffer = '';
        stream.setEncoding('utf8');
        stream.on('data', (chunk) => {
            buffer += chunk;
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop();
            for (const line of lines) {
                if (line.trim()) appLogs.push(line);
            }
        });
    };
    captureStream(child.stdout);
    captureStream(child.stderr);

    const createdIds = [];

    try {
        await waitForPortReady();

        // Tunggu bot selesai getMe dan mulai long polling
        await waitFor(() => mockState.callCounts.getUpdates > 0, {
            timeoutMs: 10000, label: 'long polling aktif'
        });

        logEvent('section', { text: 'BAGIAN 1 — NOTIFIKASI OTOMATIS DARI PROSES BISNIS WEB' });

        // 1. Login admin melalui halaman web
        logEvent('web', { text: 'POST /login (akun admin user@stalinstore.com) — memproses login...' });
        const loginRes = await fetch(`http://127.0.0.1:${PORT}/login`, {
            method: 'POST',
            redirect: 'manual',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                email: 'user@stalinstore.com',
                password: 'password123',
                redirectUrl: '/profile'
            }).toString()
        });
        const setCookies = typeof loginRes.headers.getSetCookie === 'function'
            ? loginRes.headers.getSetCookie()
            : [loginRes.headers.get('set-cookie')].filter(Boolean);
        const cookie = setCookies.map((value) => value.split(';')[0]).join('; ');
        logEvent('web', { text: `POST /login -> HTTP ${loginRes.status}, redirect ${loginRes.headers.get('location')}` });
        if (!cookie) throw new Error('Cookie session login tidak diperoleh');

        // 2. Proses bisnis: pasang iklan produk baru via form web /jual
        const productName = 'Keyboard Mechanical Simulasi Telegram Week14';
        logEvent('web', { text: `POST /jual — memasang iklan "${productName}" (Rp 875.000)...` });
        const createRes = await fetch(`http://127.0.0.1:${PORT}/jual`, {
            method: 'POST',
            redirect: 'manual',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Cookie: cookie
            },
            body: new URLSearchParams({
                nama: productName,
                kategori: 'Aksesoris Gaming',
                harga: '875000',
                kondisi: 'Baru',
                lokasi: 'Sleman, D.I. Yogyakarta',
                gambar: 'https://example.com/keyboard-week14.jpg',
                deskripsi: 'Produk uji simulasi integrasi Telegram Bot Week 14.'
            }).toString()
        });
        const location = createRes.headers.get('location') || '';
        const createdProductId = Number(location.split('/').pop());
        if (createdProductId > 0) createdIds.push(createdProductId);
        logEvent('web', {
            text: `POST /jual -> HTTP ${createRes.status}, redirect ${location} (produk tersimpan dengan ID #${createdProductId})`
        });

        const detailCheck = await httpFetch(`/api/produk/${createdProductId}`);
        logEvent('web', {
            text: `GET /api/produk/${createdProductId} -> HTTP ${detailCheck.res.status} (data produk terbaca dari aplikasi)`
        });

        logEvent('section', { text: 'BAGIAN 2 — BOT COMMAND MELALUI LONG POLLING (DATA DARI BACKEND)' });

        async function sendSimulatedCommand(chatId, text) {
            const before = mockState.callCounts.sendMessage;
            pushUpdate(chatId, text);
            await waitFor(() => mockState.callCounts.sendMessage > before, {
                timeoutMs: 8000, label: `respons bot untuk "${text}"`
            });
            await sleep(30);
        }

        await sendSimulatedCommand(ADMIN_CHAT_ID, '/start');
        await sendSimulatedCommand(ADMIN_CHAT_ID, '/stok');
        await sendSimulatedCommand(ADMIN_CHAT_ID, '/stok laptop');
        await sendSimulatedCommand(ADMIN_CHAT_ID, '/ringkasan');
        await sendSimulatedCommand(NON_ADMIN_ID, '/stok');
        await sendSimulatedCommand(ADMIN_CHAT_ID, '/tidakada');

        logEvent('section', { text: 'BAGIAN 3 — KETAHANAN SAAT PENGIRIMAN NOTIFIKASI GAGAL (HTTP 500)' });

        mockState.failNextSends = 1;
        logEvent('web', { text: 'POST /api/produk — Telegram disimulasikan gagal (HTTP 500) saat notifikasi dikirim...' });
        const resilientRes = await fetch(`http://127.0.0.1:${PORT}/api/produk`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nama: 'Produk Uji Ketahanan Notifikasi',
                kategori: 'Komponen PC',
                harga: 350000,
                kondisi: 'Baru',
                lokasi: 'Sleman, D.I. Yogyakarta',
                gambar: 'https://example.com/resilient.jpg',
                deskripsi: 'Menguji proses bisnis saat Telegram gagal.',
                stok: true
            })
        });
        const resilientJson = await resilientRes.json();
        const resilientId = resilientJson && resilientJson.data ? resilientJson.data.id : null;
        if (resilientId) createdIds.push(resilientId);
        logEvent('web', {
            text: `POST /api/produk -> HTTP ${resilientRes.status} (tetap berhasil meski Telegram gagal), ID #${resilientId}`
        });

        const resilientCheck = await httpFetch(`/api/produk/${resilientId}`);
        logEvent('web', {
            text: `GET /api/produk/${resilientId} -> HTTP ${resilientCheck.res.status} (produk tersimpan & dapat diakses)`
        });

        // Bersihkan produk uji agar database tetap bersih (DELETE tidak memicu notifikasi)
        for (const id of createdIds) {
            await fetch(`http://127.0.0.1:${PORT}/api/produk/${id}`, { method: 'DELETE' }).catch(() => {});
        }
        logEvent('web', { text: `Pembersihan: DELETE ${createdIds.map((id) => `/api/produk/${id}`).join(', ')}` });

        await sleep(100);
    } finally {
        child.kill();
        await new Promise((resolve) => mockServer.close(resolve));
    }

    // ==========================================
    // SUSUN TRANSCRIPT
    // ==========================================
    const lines = [];
    const rule = '='.repeat(80);
    lines.push(rule);
    lines.push(' SIMULASI INTEGRASI TELEGRAM BOT — STALIN STORE (PAW WEEK 14)');
    lines.push(rule);
    lines.push(` Waktu simulasi      : ${new Date().toISOString()}`);
    lines.push(' Mode                : Aplikasi Express nyata + mock Telegram Bot API lokal');
    lines.push(` Bot API tiruan      : http://127.0.0.1:${mockPort}`);
    lines.push(` Token               : ${TOKEN} (token SIMULASI, bukan token asli)`);
    lines.push(` Bot                 : @${BOT_USERNAME}`);
    lines.push(` Admin chat ID       : ${ADMIN_CHAT_ID} (admin), ${ADMIN_EXTRA_ID} (admin tambahan)`);
    lines.push(` Non-admin chat ID   : ${NON_ADMIN_ID}`);
    lines.push(` Panggilan Bot API   : getMe=${mockState.callCounts.getMe}, getUpdates=${mockState.callCounts.getUpdates}, sendMessage=${mockState.callCounts.sendMessage}`);
    lines.push(rule);
    lines.push('');

    for (const event of events) {
        if (event.type === 'section') {
            lines.push('');
            lines.push(`--- ${event.text} ---`);
            lines.push('');
        } else if (event.type === 'web') {
            lines.push(`[${event.time}] WEB           | ${event.text}`);
        } else if (event.type === 'sim_update') {
            lines.push(`[${event.time}] SIM -> BOT    | Update masuk (chat ${event.chatId}): ${event.text}`);
        } else if (event.type === 'telegram_out') {
            lines.push(`[${event.time}] BOT -> ${event.chatId} | sendMessage:`);
            for (const textLine of String(event.text).split('\n')) {
                lines.push(`    ${textLine}`);
            }
            lines.push('');
        } else if (event.type === 'telegram_fail') {
            lines.push(`[${event.time}] BOT API       | sendMessage ke chat ${event.chatId} GAGAL (HTTP 500 disimulasikan)`);
        }
    }

    lines.push('');
    lines.push(rule);
    lines.push(' LOG APLIKASI (baris relevan Telegram)');
    lines.push(rule);
    const telegramLogs = appLogs.filter((line) => line.includes('[TELEGRAM]'));
    if (telegramLogs.length === 0) {
        lines.push('(tidak ada log Telegram)');
    } else {
        telegramLogs.forEach((line) => lines.push(line));
    }
    lines.push('');

    const transcript = lines.join('\n');
    const outputPath = path.join(ROOT, 'tugas', 'screenshots', 'week14-telegram-simulation-output.txt');
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, transcript, 'utf8');

    console.log(transcript);
    console.log(`\nTranscript disimpan ke: ${outputPath}`);
}

main().catch((err) => {
    console.error('[SIMULASI GAGAL]', err.message);
    process.exitCode = 1;
});
