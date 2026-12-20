const telegramConfig = require('../config/telegram');
const telegramService = require('./telegram.service');
const produkModel = require('../models/produkModel');
const { formatRupiah } = require('../utils/formatter');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function formatWaktu(date = new Date()) {
    try {
        return new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short'
        }).format(new Date(date));
    } catch {
        return String(new Date(date));
    }
}

/**
 * Memecah command Telegram: "/stok laptop" -> { command: 'stok', args: 'laptop' }
 * Juga mendukung format "/stok@nama_bot".
 */
function parseCommand(text) {
    if (typeof text !== 'string') return null;
    const match = text.trim().match(/^\/([a-zA-Z0-9_]+)(?:@([a-zA-Z0-9_]+))?(?:\s+([\s\S]*))?$/);
    if (!match) return null;
    return {
        command: match[1].toLowerCase(),
        botUsername: match[2] || null,
        args: (match[3] || '').trim()
    };
}

function buildStartMessage(isAdmin, chatId) {
    return [
        'Bot Resmi Stalin Store',
        '',
        'Halo! Bot ini terhubung langsung dengan aplikasi web Stalin Store untuk mengirim notifikasi proses bisnis dan melayani pengecekan data katalog.',
        '',
        'Daftar perintah:',
        '/start - Tampilkan panduan dan daftar perintah',
        '/help - Alias dari /start',
        '/stok [kata kunci] - Cek ketersediaan stok produk (khusus admin)',
        '/ringkasan - Ringkasan katalog dan nilai inventaris (khusus admin)',
        '',
        `Chat ID Anda : ${chatId}`,
        `Status akses : ${isAdmin ? 'ADMIN' : 'PENGGUNA UMUM (hanya /start dan /help)'}`
    ].join('\n');
}

function buildUnauthorizedMessage(command) {
    return [
        'Akses ditolak.',
        '',
        `Perintah /${command} hanya dapat digunakan oleh admin yang terdaftar.`,
        'Hubungi admin Stalin Store untuk mendapatkan izin akses.'
    ].join('\n');
}

function buildUnknownCommandMessage(command) {
    return [
        `Perintah /${command} tidak dikenal.`,
        'Gunakan /start atau /help untuk melihat daftar perintah yang tersedia.'
    ].join('\n');
}

function buildUnknownTextMessage() {
    return [
        'Bot ini hanya melayani perintah.',
        'Ketik /start atau /help untuk melihat daftar perintah yang tersedia.'
    ].join('\n');
}

function formatProductLine(produk, index) {
    return [
        `${index}. [ID #${produk.id}] ${produk.nama}`,
        `   ${formatRupiah(produk.harga)} | ${produk.kategori || '-'} | ${produk.kondisi || '-'} | ${produk.lokasi || '-'}`
    ].join('\n');
}

function buildStockMessage(products = [], keyword = '') {
    const list = Array.isArray(products) ? products : [];
    const tersedia = list.filter((p) => p.stok);
    const habis = list.filter((p) => !p.stok);

    const lines = [
        'CEK STOK PRODUK STALIN STORE',
        keyword ? `Kata kunci : "${keyword}"` : 'Kata kunci : (semua produk)',
        `Total ditemukan : ${list.length} produk`,
        `Tersedia        : ${tersedia.length} produk`,
        `Habis / Terjual : ${habis.length} produk`,
        ''
    ];

    if (list.length === 0) {
        lines.push('Tidak ada produk yang cocok dengan pencarian tersebut.');
    } else {
        lines.push(`TERSEDIA (${tersedia.length}):`);
        if (tersedia.length === 0) {
            lines.push('- Tidak ada produk tersedia');
        } else {
            tersedia.slice(0, 15).forEach((p, i) => lines.push(formatProductLine(p, i + 1)));
            if (tersedia.length > 15) {
                lines.push(`... dan ${tersedia.length - 15} produk tersedia lainnya.`);
            }
        }

        lines.push('');
        lines.push(`HABIS / TERJUAL (${habis.length}):`);
        if (habis.length === 0) {
            lines.push('- Semua produk tersedia');
        } else {
            habis.slice(0, 10).forEach((p, i) => lines.push(formatProductLine(p, i + 1)));
            if (habis.length > 10) {
                lines.push(`... dan ${habis.length - 10} produk habis lainnya.`);
            }
        }
    }

    lines.push('');
    lines.push(`Diambil dari data aplikasi Stalin Store pada ${formatWaktu()}`);
    return lines.join('\n');
}

function buildSummaryMessage(products = []) {
    const list = Array.isArray(products) ? products : [];
    const total = list.length;
    const tersedia = list.filter((p) => p.stok).length;
    const habis = total - tersedia;
    const totalNilai = list.reduce((sum, p) => sum + (Number(p.harga) || 0), 0);
    const nilaiTersedia = list
        .filter((p) => p.stok)
        .reduce((sum, p) => sum + (Number(p.harga) || 0), 0);
    const rataRata = total > 0 ? totalNilai / total : 0;

    const perKategori = new Map();
    for (const produk of list) {
        const kategori = produk.kategori || 'Tanpa Kategori';
        const current = perKategori.get(kategori) || { total: 0, tersedia: 0 };
        current.total += 1;
        if (produk.stok) current.tersedia += 1;
        perKategori.set(kategori, current);
    }

    const lines = [
        'RINGKASAN KATALOG STALIN STORE',
        '',
        `Total produk          : ${total}`,
        `Tersedia              : ${tersedia}`,
        `Habis / Terjual       : ${habis}`,
        `Total nilai katalog   : ${formatRupiah(totalNilai)}`,
        `Nilai stok tersedia   : ${formatRupiah(nilaiTersedia)}`,
        `Rata-rata harga       : ${formatRupiah(rataRata)}`,
        '',
        'Sebaran per kategori:'
    ];

    if (perKategori.size === 0) {
        lines.push('- (katalog kosong)');
    } else {
        for (const [kategori, stat] of perKategori.entries()) {
            lines.push(`- ${kategori}: ${stat.total} produk (${stat.tersedia} tersedia)`);
        }
    }

    lines.push('');
    lines.push(`Diambil dari data aplikasi Stalin Store pada ${formatWaktu()}`);
    return lines.join('\n');
}

/**
 * Handler utama untuk pesan masuk dari Telegram.
 * Semua data katalog diambil dari produkModel (sumber data aplikasi yang sama dengan web).
 */
async function handleMessage(message) {
    if (!message || !message.chat || message.chat.id === undefined) {
        return { handled: false, reason: 'chat_tidak_valid' };
    }

    const chatId = String(message.chat.id);
    const text = typeof message.text === 'string' ? message.text.trim() : '';
    if (!text) {
        return { handled: false, reason: 'bukan_pesan_teks' };
    }

    const parsed = parseCommand(text);
    if (!parsed) {
        await telegramService.sendMessageChunked(chatId, buildUnknownTextMessage());
        return { handled: true, command: null };
    }

    const { command, args } = parsed;

    if (command === 'start' || command === 'help') {
        const reply = buildStartMessage(telegramConfig.isAdminChat(chatId), chatId);
        await telegramService.sendMessageChunked(chatId, reply);
        return { handled: true, command, isAdmin: telegramConfig.isAdminChat(chatId) };
    }

    if (command === 'stok' || command === 'ringkasan') {
        if (!telegramConfig.isAdminChat(chatId)) {
            await telegramService.sendMessageChunked(chatId, buildUnauthorizedMessage(command));
            return { handled: true, command, isAdmin: false, authorized: false };
        }

        let reply;
        try {
            if (command === 'stok') {
                const products = await produkModel.getAll(args ? { q: args } : {});
                reply = buildStockMessage(products, args);
            } else {
                const products = await produkModel.getAll();
                reply = buildSummaryMessage(products);
            }
        } catch (err) {
            console.error('[TELEGRAM] Gagal mengambil data aplikasi untuk command:', telegramService.sanitizeError(err));
            reply = 'Maaf, terjadi kendala saat mengambil data dari aplikasi. Silakan coba beberapa saat lagi.';
        }

        await telegramService.sendMessageChunked(chatId, reply);
        return { handled: true, command, isAdmin: true, authorized: true };
    }

    await telegramService.sendMessageChunked(chatId, buildUnknownCommandMessage(command));
    return { handled: true, command, unknown: true };
}

async function handleUpdate(update) {
    if (!update || typeof update !== 'object') {
        return { handled: false, reason: 'update_tidak_valid' };
    }
    if (update.message) {
        return handleMessage(update.message);
    }
    return { handled: false, reason: 'update_bukan_message' };
}

// ==========================================
// LONG POLLING (SINGLE ACTIVE POLLER)
// ==========================================
let pollingActive = false;
let pollingPromise = null;
let updateOffset = 0;

async function runPollingLoop() {
    try {
        const me = await telegramService.getMe();
        const username = me && me.username ? `@${me.username}` : 'bot';
        console.log(`[TELEGRAM] Terhubung sebagai ${username}. Long polling dimulai (timeout ${telegramConfig.pollTimeoutSeconds} detik).`);
    } catch (err) {
        const safe = telegramService.sanitizeError(err);
        if (err && (err.status === 401 || err.status === 404)) {
            console.error(`[TELEGRAM] Token bot tidak valid/tidak terdaftar (HTTP ${err.status}). Polling dihentikan.`);
            pollingActive = false;
            return;
        }
        console.error('[TELEGRAM] Gagal memverifikasi bot via getMe:', safe, '— polling tetap dicoba.');
    }

    while (pollingActive) {
        try {
            const updates = await telegramService.getUpdates(updateOffset, telegramConfig.pollTimeoutSeconds);
            if (!Array.isArray(updates)) continue;

            for (const update of updates) {
                if (update && typeof update.update_id === 'number') {
                    updateOffset = Math.max(updateOffset, update.update_id + 1);
                }
                try {
                    await handleUpdate(update);
                } catch (err) {
                    console.error('[TELEGRAM] Gagal memproses update:', telegramService.sanitizeError(err));
                }
            }
        } catch (err) {
            const safe = telegramService.sanitizeError(err);

            if (err && err.status === 409) {
                console.error('[TELEGRAM] Konflik 409 (getUpdates lain aktif). Polling dihentikan agar hanya ada satu poller untuk token ini.');
                pollingActive = false;
                break;
            }

            if (err && (err.status === 401 || err.status === 404)) {
                console.error(`[TELEGRAM] Token bot tidak valid/tidak terdaftar (HTTP ${err.status}). Polling dihentikan.`);
                pollingActive = false;
                break;
            }

            console.error(
                '[TELEGRAM] Gangguan polling:',
                safe,
                `— mencoba lagi dalam ${telegramConfig.pollRetryDelayMs} ms`
            );
            await sleep(telegramConfig.pollRetryDelayMs);
        }
    }
}

function startPolling() {
    if (pollingActive && pollingPromise) {
        console.log('[TELEGRAM] Polling sudah aktif; permintaan kedua diabaikan agar hanya ada satu loop.');
        return pollingPromise;
    }

    if (!telegramConfig.isPollingEnabled) {
        if (!telegramConfig.isTokenValid) {
            console.log('[TELEGRAM] Polling tidak dijalankan: TELEGRAM_BOT_TOKEN belum dikonfigurasi.');
        } else {
            console.log('[TELEGRAM] Polling dinonaktifkan via TELEGRAM_POLLING_ENABLED=false.');
        }
        return null;
    }

    pollingActive = true;
    pollingPromise = runPollingLoop().finally(() => {
        pollingActive = false;
        pollingPromise = null;
    });
    return pollingPromise;
}

function stopPolling() {
    pollingActive = false;
}

function getPollingState() {
    return {
        active: pollingActive,
        offset: updateOffset
    };
}

module.exports = {
    parseCommand,
    buildStartMessage,
    buildUnauthorizedMessage,
    buildStockMessage,
    buildSummaryMessage,
    handleMessage,
    handleUpdate,
    startPolling,
    stopPolling,
    getPollingState
};
