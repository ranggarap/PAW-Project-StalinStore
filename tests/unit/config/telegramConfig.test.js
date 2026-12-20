// UNIT TEST: konfigurasi Telegram Bot & penentuan admin
import { createRequire } from 'node:module';

const nodeRequire = createRequire(import.meta.url);
const telegramConfig = nodeRequire('../../../config/telegram.js');

const ENV_KEYS = [
    'TELEGRAM_BOT_TOKEN',
    'TELEGRAM_CHAT_ID',
    'TELEGRAM_ADMIN_CHAT_IDS',
    'TELEGRAM_API_BASE',
    'TELEGRAM_POLLING_ENABLED',
    'TELEGRAM_POLL_TIMEOUT_SECONDS',
    'TELEGRAM_POLL_RETRY_DELAY_MS'
];

describe('config/telegram', () => {
    const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

    function clearTelegramEnv() {
        ENV_KEYS.forEach((key) => delete process.env[key]);
    }

    function restoreTelegramEnv() {
        ENV_KEYS.forEach((key) => {
            if (originalEnv[key] === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = originalEnv[key];
            }
        });
    }

    beforeEach(() => {
        clearTelegramEnv();
    });

    afterEach(() => {
        restoreTelegramEnv();
    });

    it('bernilai belum terkonfigurasi saat token/chat ID kosong', () => {
        expect(telegramConfig.isTokenValid).toBe(false);
        expect(telegramConfig.isChatIdValid).toBe(false);
        expect(telegramConfig.isConfigured).toBe(false);
        expect(telegramConfig.isPollingEnabled).toBe(false);
        expect(telegramConfig.apiBase).toBe('https://api.telegram.org');
        expect(telegramConfig.pollTimeoutSeconds).toBe(25);
    });

    it('menolak token/chat ID placeholder dari .env.example', () => {
        process.env.TELEGRAM_BOT_TOKEN = 'your_bot_token';
        process.env.TELEGRAM_CHAT_ID = 'your_chat_id';

        expect(telegramConfig.isTokenValid).toBe(false);
        expect(telegramConfig.isChatIdValid).toBe(false);
        expect(telegramConfig.isConfigured).toBe(false);
    });

    it('bernilai terkonfigurasi untuk token dan chat ID valid', () => {
        process.env.TELEGRAM_BOT_TOKEN = '123456789:AAFakeTokenForUnitTestOnly';
        process.env.TELEGRAM_CHAT_ID = '100001';

        expect(telegramConfig.isTokenValid).toBe(true);
        expect(telegramConfig.isChatIdValid).toBe(true);
        expect(telegramConfig.isConfigured).toBe(true);
        expect(telegramConfig.isPollingEnabled).toBe(true);
    });

    it('mendukung admin tambahan dipisah koma dan menolak chat lain', () => {
        process.env.TELEGRAM_BOT_TOKEN = '123456789:AAFakeTokenForUnitTestOnly';
        process.env.TELEGRAM_CHAT_ID = '100001';
        process.env.TELEGRAM_ADMIN_CHAT_IDS = ' 200002 , 300003, ';

        expect(telegramConfig.adminChatIds).toEqual(['100001', '200002', '300003']);
        expect(telegramConfig.isAdminChat(100001)).toBe(true);
        expect(telegramConfig.isAdminChat('200002')).toBe(true);
        expect(telegramConfig.isAdminChat('999999')).toBe(false);
        expect(telegramConfig.isAdminChat('')).toBe(false);
    });

    it('menghormati override TELEGRAM_API_BASE dan TELEGRAM_POLLING_ENABLED', () => {
        process.env.TELEGRAM_BOT_TOKEN = '123456789:AAFakeTokenForUnitTestOnly';
        process.env.TELEGRAM_API_BASE = 'http://127.0.0.1:8081/';
        process.env.TELEGRAM_POLLING_ENABLED = 'false';
        process.env.TELEGRAM_POLL_TIMEOUT_SECONDS = '5';

        expect(telegramConfig.apiBase).toBe('http://127.0.0.1:8081');
        expect(telegramConfig.pollingEnabled).toBe(false);
        expect(telegramConfig.isPollingEnabled).toBe(false);
        expect(telegramConfig.pollTimeoutSeconds).toBe(5);
    });
});
