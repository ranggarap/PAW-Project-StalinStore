// UNIT TEST: command handler & long polling Telegram Bot
import { createRequire } from 'node:module';

const nodeRequire = createRequire(import.meta.url);
const telegramBot = nodeRequire('../../../services/telegramBot.service.js');
const telegramService = nodeRequire('../../../services/telegram.service.js');
const produkModel = nodeRequire('../../../models/produkModel.js');
const { formatRupiah } = nodeRequire('../../../utils/formatter.js');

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
const ADMIN_CHAT = '100001';
const OTHER_ADMIN = '200002';
const NON_ADMIN = '999999';

const sampleProducts = [
    { id: 1, nama: 'Laptop Uji', kategori: 'Laptop', harga: 10000000, kondisi: 'Baru', lokasi: 'Sleman', stok: true },
    { id: 2, nama: 'Mouse Uji', kategori: 'Aksesoris Gaming', harga: 500000, kondisi: 'Bekas', lokasi: 'Bantul', stok: false },
    { id: 3, nama: 'RAM Uji', kategori: 'Komponen PC', harga: 1000000, kondisi: 'Baru', lokasi: 'Sleman', stok: true }
];

function messageFrom(chatId, text) {
    return { message_id: 1, chat: { id: Number(chatId), type: 'private' }, text };
}

describe('services/telegramBot', () => {
    const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));
    let sendSpy;

    beforeEach(() => {
        ENV_KEYS.forEach((key) => delete process.env[key]);
        process.env.TELEGRAM_BOT_TOKEN = TOKEN;
        process.env.TELEGRAM_CHAT_ID = ADMIN_CHAT;
        process.env.TELEGRAM_ADMIN_CHAT_IDS = OTHER_ADMIN;
        sendSpy = vi.spyOn(telegramService, 'sendMessageChunked').mockResolvedValue([{ message_id: 1 }]);
    });

    afterEach(() => {
        telegramBot.stopPolling();
        vi.restoreAllMocks();
        ENV_KEYS.forEach((key) => {
            if (originalEnv[key] === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = originalEnv[key];
            }
        });
    });

    describe('parseCommand', () => {
        it('mengurai command dengan argumen dan username bot', () => {
            expect(telegramBot.parseCommand('/stok laptop')).toEqual({
                command: 'stok',
                botUsername: null,
                args: 'laptop'
            });
            expect(telegramBot.parseCommand('/ringkasan@stalin_bot')).toEqual({
                command: 'ringkasan',
                botUsername: 'stalin_bot',
                args: ''
            });
            expect(telegramBot.parseCommand('halo')).toBeNull();
        });
    });

    describe('command /start dan /help', () => {
        it('/start menampilkan panduan dan status admin untuk admin', async () => {
            const result = await telegramBot.handleMessage(messageFrom(ADMIN_CHAT, '/start'));

            expect(result.handled).toBe(true);
            expect(result.command).toBe('start');
            expect(sendSpy).toHaveBeenCalledTimes(1);
            const [chatId, reply] = sendSpy.mock.calls[0];
            expect(chatId).toBe(ADMIN_CHAT);
            expect(reply).toContain('Bot Resmi Stalin Store');
            expect(reply).toContain('/stok');
            expect(reply).toContain('/ringkasan');
            expect(reply).toContain(`Chat ID Anda : ${ADMIN_CHAT}`);
            expect(reply).toContain('Status akses : ADMIN');
        });

        it('/help untuk pengguna umum menampilkan status PENGGUNA UMUM', async () => {
            await telegramBot.handleMessage(messageFrom(NON_ADMIN, '/help'));

            const [, reply] = sendSpy.mock.calls[0];
            expect(reply).toContain('Status akses : PENGGUNA UMUM');
        });

        it('pesan teks non-command diarahkan ke /start', async () => {
            const result = await telegramBot.handleMessage(messageFrom(ADMIN_CHAT, 'halo bot'));

            expect(result.handled).toBe(true);
            expect(result.command).toBeNull();
            const [, reply] = sendSpy.mock.calls[0];
            expect(reply).toContain('/start');
        });

        it('pesan tanpa teks diabaikan', async () => {
            const result = await telegramBot.handleMessage({ chat: { id: 1 }, sticker: {} });
            expect(result.handled).toBe(false);
            expect(sendSpy).not.toHaveBeenCalled();
        });
    });

    describe('command /stok', () => {
        it('admin mendapat daftar stok dari data produkModel', async () => {
            const getAllSpy = vi.spyOn(produkModel, 'getAll').mockResolvedValue(sampleProducts);

            const result = await telegramBot.handleMessage(messageFrom(ADMIN_CHAT, '/stok'));

            expect(result).toMatchObject({ handled: true, command: 'stok', isAdmin: true, authorized: true });
            expect(getAllSpy).toHaveBeenCalledWith({});
            const [chatId, reply] = sendSpy.mock.calls[0];
            expect(chatId).toBe(ADMIN_CHAT);
            expect(reply).toContain('CEK STOK PRODUK STALIN STORE');
            expect(reply).toContain('Total ditemukan : 3 produk');
            expect(reply).toContain('Tersedia        : 2 produk');
            expect(reply).toContain('Habis / Terjual : 1 produk');
            expect(reply).toContain('TERSEDIA (2):');
            expect(reply).toContain('Laptop Uji');
            expect(reply).toContain('RAM Uji');
            expect(reply).toContain('HABIS / TERJUAL (1):');
            expect(reply).toContain('Mouse Uji');
            expect(reply).toContain(formatRupiah(10000000));
        });

        it('/stok dengan kata kunci memfilter data lewat produkModel.getAll', async () => {
            const getAllSpy = vi.spyOn(produkModel, 'getAll').mockResolvedValue([sampleProducts[0]]);

            await telegramBot.handleMessage(messageFrom(OTHER_ADMIN, '/stok laptop'));

            expect(getAllSpy).toHaveBeenCalledWith({ q: 'laptop' });
            const [, reply] = sendSpy.mock.calls[0];
            expect(reply).toContain('Kata kunci : "laptop"');
            expect(reply).toContain('Laptop Uji');
        });

        it('non-admin ditolak dan tidak mengambil data aplikasi', async () => {
            const getAllSpy = vi.spyOn(produkModel, 'getAll').mockResolvedValue(sampleProducts);

            const result = await telegramBot.handleMessage(messageFrom(NON_ADMIN, '/stok'));

            expect(result.authorized).toBe(false);
            expect(getAllSpy).not.toHaveBeenCalled();
            const [, reply] = sendSpy.mock.calls[0];
            expect(reply).toContain('Akses ditolak');
            expect(reply).toContain('/stok');
            expect(reply).not.toContain('Laptop Uji');
        });

        it('memberi pesan aman saat pengambilan data gagal', async () => {
            vi.spyOn(produkModel, 'getAll').mockRejectedValue(new Error('DB down'));

            const result = await telegramBot.handleMessage(messageFrom(ADMIN_CHAT, '/stok'));

            expect(result.handled).toBe(true);
            const [, reply] = sendSpy.mock.calls[0];
            expect(reply).toContain('terjadi kendala');
        });

        it('menangani katalog kosong', async () => {
            vi.spyOn(produkModel, 'getAll').mockResolvedValue([]);

            await telegramBot.handleMessage(messageFrom(ADMIN_CHAT, '/stok'));

            const [, reply] = sendSpy.mock.calls[0];
            expect(reply).toContain('Total ditemukan : 0 produk');
            expect(reply).toContain('Tidak ada produk yang cocok');
        });
    });

    describe('command /ringkasan', () => {
        it('admin mendapat ringkasan katalog dari data aplikasi', async () => {
            const getAllSpy = vi.spyOn(produkModel, 'getAll').mockResolvedValue(sampleProducts);

            const result = await telegramBot.handleMessage(messageFrom(ADMIN_CHAT, '/ringkasan'));

            expect(result.authorized).toBe(true);
            expect(getAllSpy).toHaveBeenCalledWith();
            const [, reply] = sendSpy.mock.calls[0];
            expect(reply).toContain('RINGKASAN KATALOG STALIN STORE');
            expect(reply).toContain('Total produk          : 3');
            expect(reply).toContain('Tersedia              : 2');
            expect(reply).toContain('Habis / Terjual       : 1');
            expect(reply).toContain(formatRupiah(11500000));
            expect(reply).toContain(formatRupiah(11000000));
            expect(reply).toContain('- Laptop: 1 produk (1 tersedia)');
            expect(reply).toContain('- Komponen PC: 1 produk (1 tersedia)');
            expect(reply).toContain('- Aksesoris Gaming: 1 produk (0 tersedia)');
        });

        it('non-admin ditolak untuk /ringkasan', async () => {
            const getAllSpy = vi.spyOn(produkModel, 'getAll');

            await telegramBot.handleMessage(messageFrom(NON_ADMIN, '/ringkasan'));

            expect(getAllSpy).not.toHaveBeenCalled();
            const [, reply] = sendSpy.mock.calls[0];
            expect(reply).toContain('Akses ditolak');
        });
    });

    describe('command tidak dikenal & handleUpdate', () => {
        it('command tidak dikenal dibalas panduan /start', async () => {
            const result = await telegramBot.handleMessage(messageFrom(ADMIN_CHAT, '/promo'));

            expect(result.unknown).toBe(true);
            const [, reply] = sendSpy.mock.calls[0];
            expect(reply).toContain('/promo tidak dikenal');
            expect(reply).toContain('/start');
        });

        it('handleUpdate meneruskan update.message ke handler', async () => {
            const result = await telegramBot.handleUpdate({ update_id: 5, message: messageFrom(ADMIN_CHAT, '/start') });
            expect(result.handled).toBe(true);
            expect(sendSpy).toHaveBeenCalledTimes(1);
        });

        it('handleUpdate mengabaikan update tanpa message', async () => {
            const result = await telegramBot.handleUpdate({ update_id: 6, callback_query: {} });
            expect(result.handled).toBe(false);
            expect(sendSpy).not.toHaveBeenCalled();
        });
    });

    describe('long polling', () => {
        it('startPolling mengembalikan null saat token belum dikonfigurasi', () => {
            delete process.env.TELEGRAM_BOT_TOKEN;
            expect(telegramBot.startPolling()).toBeNull();
            expect(telegramBot.getPollingState().active).toBe(false);
        });

        it('startPolling hanya membuat satu loop aktif untuk pemanggilan berulang', async () => {
            const getMeSpy = vi.spyOn(telegramService, 'getMe').mockResolvedValue({ username: 'stalin_test_bot' });
            let releaseUpdates;
            const pendingUpdates = new Promise((resolve) => { releaseUpdates = resolve; });
            const getUpdatesSpy = vi.spyOn(telegramService, 'getUpdates').mockImplementation(() => pendingUpdates);

            const first = telegramBot.startPolling();
            const second = telegramBot.startPolling();

            expect(first).toBe(second);
            expect(telegramBot.getPollingState().active).toBe(true);

            await vi.waitFor(() => expect(getUpdatesSpy).toHaveBeenCalledTimes(1));
            telegramBot.stopPolling();
            releaseUpdates([]);
            await first;

            expect(getMeSpy).toHaveBeenCalledTimes(1);
            expect(getUpdatesSpy).toHaveBeenCalledTimes(1);
            expect(telegramBot.getPollingState().active).toBe(false);
        });

        it('polling berhenti saat Telegram mengembalikan konflik 409', async () => {
            vi.spyOn(telegramService, 'getMe').mockResolvedValue({ username: 'stalin_test_bot' });
            const conflict = new Error('Conflict: terminated by other getUpdates request');
            conflict.status = 409;
            const getUpdatesSpy = vi.spyOn(telegramService, 'getUpdates').mockRejectedValue(conflict);

            await telegramBot.startPolling();

            expect(getUpdatesSpy).toHaveBeenCalledTimes(1);
            expect(telegramBot.getPollingState().active).toBe(false);
        });
    });
});
