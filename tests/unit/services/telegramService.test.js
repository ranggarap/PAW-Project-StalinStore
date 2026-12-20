// UNIT TEST: Telegram API service (send, notifikasi aman, getUpdates, sanitasi error)
import { createRequire } from 'node:module';

const nodeRequire = createRequire(import.meta.url);
const config = nodeRequire('../../../config/telegram.js');
const telegramService = nodeRequire('../../../services/telegram.service.js');

const ENV_KEYS = [
    'TELEGRAM_BOT_TOKEN',
    'TELEGRAM_CHAT_ID',
    'TELEGRAM_ADMIN_CHAT_IDS',
    'TELEGRAM_API_BASE',
    'TELEGRAM_POLLING_ENABLED',
    'TELEGRAM_POLL_TIMEOUT_SECONDS',
    'TELEGRAM_POLL_RETRY_DELAY_MS'
];
const TOKEN = '123456789:AAFakeTokenForUnitTestOnly';
const CHAT_ID = '100001';

function okResponse(result = { message_id: 1 }) {
    return {
        ok: true,
        status: 200,
        json: async () => ({ ok: true, result })
    };
}

describe('services/telegram.service', () => {
    const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

    function setValidEnv() {
        process.env.TELEGRAM_BOT_TOKEN = TOKEN;
        process.env.TELEGRAM_CHAT_ID = CHAT_ID;
        process.env.TELEGRAM_API_BASE = 'https://telegram.test';
    }

    beforeEach(() => {
        ENV_KEYS.forEach((key) => delete process.env[key]);
    });

    afterEach(() => {
        ENV_KEYS.forEach((key) => {
            if (originalEnv[key] === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = originalEnv[key];
            }
        });
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('notifyAdmin melewati pengiriman saat konfigurasi kosong tanpa memanggil fetch', async () => {
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);

        const result = await telegramService.notifyAdmin('Halo admin');

        expect(result.ok).toBe(false);
        expect(result.skipped).toBe(true);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('sendMessage memanggil endpoint sendMessage dengan chat_id dan teks yang benar', async () => {
        setValidEnv();
        const fetchMock = vi.fn(async () => okResponse({ message_id: 77 }));
        vi.stubGlobal('fetch', fetchMock);

        const result = await telegramService.sendMessage(CHAT_ID, 'Notifikasi uji');

        expect(result.message_id).toBe(77);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, options] = fetchMock.mock.calls[0];
        expect(url).toBe(`https://telegram.test/bot${TOKEN}/sendMessage`);
        expect(options.method).toBe('POST');
        const body = JSON.parse(options.body);
        expect(body.chat_id).toBe(CHAT_ID);
        expect(body.text).toBe('Notifikasi uji');
        expect(body.disable_web_page_preview).toBe(true);
    });

    it('notifyAdmin mengembalikan ok:true saat Telegram merespons sukses', async () => {
        setValidEnv();
        const fetchMock = vi.fn(async () => okResponse());
        vi.stubGlobal('fetch', fetchMock);

        const result = await telegramService.notifyAdmin('Pesan berhasil');

        expect(result.ok).toBe(true);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('notifyAdmin menangkap kegagalan jaringan dan tidak melempar error', async () => {
        setValidEnv();
        vi.stubGlobal('fetch', vi.fn(async () => {
            throw new Error(`network down while calling bot${TOKEN}`);
        }));

        const result = await telegramService.notifyAdmin('Pesan gagal');

        expect(result.ok).toBe(false);
        expect(result.error).toContain('network down');
        expect(result.error).not.toContain(TOKEN);
        expect(result.error).toContain('***');
    });

    it('notifyAdmin menangani respons HTTP error dari Telegram API', async () => {
        setValidEnv();
        vi.stubGlobal('fetch', vi.fn(async () => ({
            ok: false,
            status: 500,
            json: async () => ({ ok: false, description: 'Internal Server Error' })
        })));

        const result = await telegramService.notifyAdmin('Pesan gagal');

        expect(result.ok).toBe(false);
        expect(result.error).toContain('Telegram API sendMessage gagal');
        expect(result.error).toContain('Internal Server Error');
    });

    it('getUpdates mengirim offset, timeout long polling, dan allowed_updates message', async () => {
        setValidEnv();
        const fetchMock = vi.fn(async () => okResponse([{ update_id: 10 }]));
        vi.stubGlobal('fetch', fetchMock);

        const updates = await telegramService.getUpdates(10, 25);

        expect(updates).toEqual([{ update_id: 10 }]);
        const [url, options] = fetchMock.mock.calls[0];
        expect(url).toBe(`https://telegram.test/bot${TOKEN}/getUpdates`);
        const body = JSON.parse(options.body);
        expect(body).toEqual({
            offset: 10,
            timeout: 25,
            allowed_updates: ['message']
        });
    });

    it('getMe memanggil endpoint getMe', async () => {
        setValidEnv();
        const fetchMock = vi.fn(async () => okResponse({ id: 1, username: 'stalin_test_bot' }));
        vi.stubGlobal('fetch', fetchMock);

        const me = await telegramService.getMe();

        expect(me.username).toBe('stalin_test_bot');
        expect(fetchMock.mock.calls[0][0]).toBe(`https://telegram.test/bot${TOKEN}/getMe`);
    });

    it('chunkText memecah pesan panjang per baris tanpa melebihi batas', () => {
        const text = Array.from({ length: 20 }, (_, i) => `Baris ${i + 1}: ${'x'.repeat(30)}`).join('\n');
        const chunks = telegramService.chunkText(text, 120);

        expect(chunks.length).toBeGreaterThan(1);
        chunks.forEach((chunk) => expect(chunk.length).toBeLessThanOrEqual(120));
        expect(chunks.join('\n')).toContain('Baris 20');
    });

    it('sanitizeError menghapus token dari pesan error', () => {
        setValidEnv();
        const message = telegramService.sanitizeError(new Error(`Gagal ke bot${TOKEN}/getUpdates`));
        expect(message).not.toContain(TOKEN);
        expect(message).toContain('bot***/getUpdates');
    });

    it('config expose isConfigured true saat env lengkap', () => {
        setValidEnv();
        expect(config.isConfigured).toBe(true);
    });
});
