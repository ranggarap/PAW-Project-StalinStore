const path = require('path');
const fs = require('fs');

// Muat environment variables dari file .env (jika ada)
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
    if (process.loadEnvFile) {
        try {
            process.loadEnvFile(envPath);
        } catch (e) {}
    } else {
        try {
            require('dotenv').config({ path: envPath });
        } catch (e) {}
    }
}

function isPlaceholder(value) {
    if (!value) return true;
    const normalized = String(value).trim().toLowerCase();
    return (
        normalized === '' ||
        normalized.startsWith('<') ||
        normalized.includes('your_') ||
        normalized.includes('placeholder')
    );
}

// Konfigurasi terpusat Telegram Bot. Nilai dibaca dinamis dari process.env
// agar mudah diuji tanpa memuat ulang modul dan tidak pernah di-hardcode.
const telegramConfig = {
    get botToken() {
        return String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
    },

    get chatId() {
        return String(process.env.TELEGRAM_CHAT_ID || '').trim();
    },

    // Daftar chat ID admin yang diizinkan menjalankan command administratif.
    // TELEGRAM_CHAT_ID otomatis dianggap admin, ditambah TELEGRAM_ADMIN_CHAT_IDS (dipisah koma).
    get adminChatIds() {
        const ids = new Set();
        const defaultChatId = this.chatId;
        if (defaultChatId) ids.add(defaultChatId);

        String(process.env.TELEGRAM_ADMIN_CHAT_IDS || '')
            .split(',')
            .map((id) => id.trim())
            .filter(Boolean)
            .forEach((id) => ids.add(id));

        return [...ids];
    },

    // Opsi TELEGRAM_API_BASE memudahkan pengujian dengan mock Bot API lokal.
    get apiBase() {
        const raw = String(process.env.TELEGRAM_API_BASE || 'https://api.telegram.org').trim();
        return raw.replace(/\/+$/, '');
    },

    // Lama long polling (detik) yang diminta ke getUpdates.
    get pollTimeoutSeconds() {
        const value = Number(process.env.TELEGRAM_POLL_TIMEOUT_SECONDS);
        if (!Number.isFinite(value) || value < 0) return 25;
        return Math.min(value, 50);
    },

    // Jeda sebelum mencoba ulang polling setelah gangguan jaringan.
    get pollRetryDelayMs() {
        const value = Number(process.env.TELEGRAM_POLL_RETRY_DELAY_MS);
        if (!Number.isFinite(value) || value < 0) return 3000;
        return value;
    },

    get pollingEnabled() {
        return String(process.env.TELEGRAM_POLLING_ENABLED || 'true').toLowerCase() !== 'false';
    },

    get isTokenValid() {
        const token = this.botToken;
        return Boolean(token && token.length >= 10 && !isPlaceholder(token));
    },

    get isChatIdValid() {
        const chatId = this.chatId;
        return Boolean(chatId && !isPlaceholder(chatId));
    },

    // Notifikasi admin siap digunakan (token + chat ID valid).
    get isConfigured() {
        return this.isTokenValid && this.isChatIdValid;
    },

    // Long polling boleh berjalan bila token valid dan tidak dinonaktifkan.
    get isPollingEnabled() {
        return this.isTokenValid && this.pollingEnabled;
    },

    isAdminChat(chatId) {
        const id = String(chatId ?? '').trim();
        if (!id) return false;
        return this.adminChatIds.includes(id);
    }
};

module.exports = telegramConfig;
