const config = require('../config/telegram');

const MAX_MESSAGE_LENGTH = 4096;

/**
 * Menyembunyikan token bot dari pesan error sebelum dicatat ke log.
 */
function sanitizeError(error) {
    let message = error && error.message ? error.message : String(error);
    const token = config.botToken;
    if (token) {
        message = message.split(token).join('***');
    }
    return message;
}

/**
 * Memecah pesan panjang (maksimal 4096 karakter Telegram) menjadi beberapa bagian.
 */
function chunkText(text, maxLength = 4000) {
    const input = String(text ?? '');
    if (input.length <= maxLength) return [input];

    const chunks = [];
    let remaining = input;

    while (remaining.length > maxLength) {
        let cut = remaining.lastIndexOf('\n', maxLength);
        if (cut < Math.floor(maxLength / 2)) {
            cut = maxLength;
        }
        chunks.push(remaining.slice(0, cut).trimEnd());
        remaining = remaining.slice(cut).replace(/^\n+/, '');
    }

    if (remaining.length > 0) {
        chunks.push(remaining);
    }

    return chunks;
}

/**
 * Memanggil Telegram Bot API (metode POST JSON).
 * URL mengandung token bot, sehingga error sengaja disanitasi agar token tidak bocor ke log.
 */
async function callApi(method, payload = {}, options = {}) {
    const timeoutMs = options.timeoutMs ?? 10000;

    if (!config.isTokenValid) {
        const error = new Error('TELEGRAM_BOT_TOKEN belum dikonfigurasi atau tidak valid');
        error.code = 'TELEGRAM_NOT_CONFIGURED';
        throw error;
    }

    const url = `${config.apiBase}/bot${config.botToken}/${method}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response;
    try {
        response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal
        });
    } catch (err) {
        const isTimeout = err && (err.name === 'AbortError' || err.name === 'TimeoutError');
        const wrapped = new Error(
            isTimeout
                ? `Request Telegram API ${method} melebihi batas waktu ${timeoutMs} ms`
                : `Gagal terhubung ke Telegram API (${method}): ${sanitizeError(err)}`
        );
        wrapped.code = isTimeout ? 'TELEGRAM_TIMEOUT' : 'TELEGRAM_NETWORK_ERROR';
        throw wrapped;
    } finally {
        clearTimeout(timer);
    }

    let data = null;
    try {
        data = await response.json();
    } catch (err) {
        data = null;
    }

    if (!response.ok || !data || data.ok === false) {
        const description = (data && data.description) || `HTTP ${response.status}`;
        const error = new Error(`Telegram API ${method} gagal: ${description}`);
        error.status = response.status;
        error.telegram = data;
        error.code = response.status === 409
            ? 'TELEGRAM_CONFLICT'
            : response.status === 401
                ? 'TELEGRAM_UNAUTHORIZED'
                : 'TELEGRAM_API_ERROR';
        throw error;
    }

    return data.result;
}

async function getMe() {
    return callApi('getMe', {}, { timeoutMs: 8000 });
}

/**
 * Mengambil update baru dengan mekanisme long polling.
 */
async function getUpdates(offset, timeoutSeconds = config.pollTimeoutSeconds) {
    const payload = {
        timeout: timeoutSeconds,
        allowed_updates: ['message']
    };
    if (offset !== undefined && offset !== null) {
        payload.offset = offset;
    }
    return callApi('getUpdates', payload, { timeoutMs: (timeoutSeconds + 10) * 1000 });
}

/**
 * Mengirim satu pesan teks ke chat target (default: TELEGRAM_CHAT_ID).
 */
async function sendMessage(chatId, text, extra = {}, options = {}) {
    const target = String(chatId ?? config.chatId ?? '').trim();
    if (!target) {
        const error = new Error('TELEGRAM_CHAT_ID belum dikonfigurasi');
        error.code = 'TELEGRAM_NOT_CONFIGURED';
        throw error;
    }

    const content = String(text ?? '').trim();
    return callApi('sendMessage', {
        chat_id: target,
        text: (content || '(pesan kosong)').slice(0, MAX_MESSAGE_LENGTH),
        disable_web_page_preview: true,
        ...extra
    }, { timeoutMs: options.timeoutMs ?? 8000 });
}

/**
 * Mengirim pesan panjang secara aman dengan memecahnya per 4000 karakter.
 */
async function sendMessageChunked(chatId, text) {
    const chunks = chunkText(text);
    const results = [];
    for (const chunk of chunks) {
        results.push(await sendMessage(chatId, chunk));
    }
    return results;
}

/**
 * Notifikasi ke admin. Tidak pernah melempar error: kegagalan Telegram
 * tidak boleh menggagalkan proses bisnis aplikasi web.
 */
async function notifyAdmin(text) {
    if (!config.isConfigured) {
        return {
            ok: false,
            skipped: true,
            reason: 'TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID belum dikonfigurasi'
        };
    }

    try {
        // Batas waktu lebih pendek agar gangguan Telegram tidak menahan respons bisnis terlalu lama.
        const result = await sendMessage(config.chatId, text, {}, { timeoutMs: 5000 });
        return { ok: true, result };
    } catch (err) {
        const safeMessage = sanitizeError(err);
        console.error('[TELEGRAM] Gagal mengirim notifikasi admin:', safeMessage);
        return { ok: false, error: safeMessage };
    }
}

module.exports = {
    MAX_MESSAGE_LENGTH,
    sanitizeError,
    chunkText,
    callApi,
    getMe,
    getUpdates,
    sendMessage,
    sendMessageChunked,
    notifyAdmin
};
