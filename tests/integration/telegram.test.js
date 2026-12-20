// INTEGRATION TEST: notifikasi Telegram dari proses bisnis web & REST API
import request from 'supertest';
import app from '../../app.js';
import productFixture from '../fixtures/products.js';
import userFixture from '../fixtures/users.js';

const { newProduct } = productFixture;
const { adminUser } = userFixture;

const ENV_KEYS = [
    'TELEGRAM_BOT_TOKEN',
    'TELEGRAM_CHAT_ID',
    'TELEGRAM_ADMIN_CHAT_IDS',
    'TELEGRAM_API_BASE',
    'TELEGRAM_POLLING_ENABLED',
    'TELEGRAM_POLL_TIMEOUT_SECONDS',
    'TELEGRAM_POLL_RETRY_DELAY_MS'
];
const TOKEN = '123456789:AAFakeTokenForIntegrationTest';
const CHAT_ID = '100001';
const API_BASE = 'https://telegram.test';

function successFetch() {
    return vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({ ok: true, result: { message_id: 1 } })
    }));
}

function sentPayload(fetchMock, callIndex = 0) {
    const [, options] = fetchMock.mock.calls[callIndex];
    return JSON.parse(options.body);
}

describe('Integration: Notifikasi Telegram pada proses bisnis', () => {
    const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));
    let fetchMock;
    let createdIds = [];

    beforeEach(() => {
        ENV_KEYS.forEach((key) => delete process.env[key]);
        process.env.TELEGRAM_BOT_TOKEN = TOKEN;
        process.env.TELEGRAM_CHAT_ID = CHAT_ID;
        process.env.TELEGRAM_API_BASE = API_BASE;
        fetchMock = successFetch();
        vi.stubGlobal('fetch', fetchMock);
        createdIds = [];
    });

    afterEach(async () => {
        // Bersihkan produk uji tanpa memicu notifikasi (DELETE tidak mengirim notifikasi).
        for (const id of createdIds) {
            await request(app).delete(`/api/produk/${id}`);
        }
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
        ENV_KEYS.forEach((key) => {
            if (originalEnv[key] === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = originalEnv[key];
            }
        });
    });

    it('POST /api/produk mengirim notifikasi Telegram setelah produk tersimpan', async () => {
        const res = await request(app).post('/api/produk').send({
            ...newProduct,
            nama: 'Webcam Telegram Test'
        });

        expect(res.status).toBe(201);
        createdIds.push(res.body.data.id);
        expect(fetchMock).toHaveBeenCalledTimes(1);

        const [url, options] = fetchMock.mock.calls[0];
        expect(url).toBe(`${API_BASE}/bot${TOKEN}/sendMessage`);
        expect(options.method).toBe('POST');

        const payload = sentPayload(fetchMock);
        expect(payload.chat_id).toBe(CHAT_ID);
        expect(payload.text).toContain('IKLAN BARU DIPASANG');
        expect(payload.text).toContain(`#${res.body.data.id}`);
        expect(payload.text).toContain('Webcam Telegram Test');
        expect(payload.text).toContain('Aksesoris Gaming');
        expect(payload.text).toContain('Berhasil disimpan');
    });

    it('validasi gagal (400) tidak mengirim notifikasi Telegram', async () => {
        const res = await request(app).post('/api/produk').send({ nama: '', harga: '' });

        expect(res.status).toBe(400);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('proses bisnis web /jual tetap berhasil dan mengirim notifikasi', async () => {
        const agent = request.agent(app);
        await agent.post('/login').type('form').send({
            email: adminUser.email,
            password: adminUser.password
        });

        const res = await agent.post('/jual').type('form').send({
            ...newProduct,
            nama: 'Keyboard Telegram Web Test',
            harga: '450000'
        });

        expect(res.status).toBe(302);
        expect(res.headers.location).toMatch(/^\/produk\/\d+$/);
        const productId = res.headers.location.split('/').pop();
        createdIds.push(productId);

        const detail = await request(app).get(`/produk/${productId}`);
        expect(detail.status).toBe(200);
        expect(detail.text).toContain('Keyboard Telegram Web Test');

        expect(fetchMock).toHaveBeenCalledTimes(1);
        const payload = sentPayload(fetchMock);
        expect(payload.text).toContain('IKLAN BARU DIPASANG');
        expect(payload.text).toContain('Keyboard Telegram Web Test');
        expect(payload.text).toContain('Budi Hartono');
    });

    it('toggle stok mengirim notifikasi status terbaru', async () => {
        const create = await request(app).post('/api/produk').send({
            ...newProduct,
            nama: 'Produk Toggle Test'
        });
        const productId = create.body.data.id;
        createdIds.push(productId);
        fetchMock.mockClear();

        const agent = request.agent(app);
        await agent.post('/login').type('form').send({
            email: adminUser.email,
            password: adminUser.password
        });
        const toggle = await agent.post(`/produk/${productId}/toggle-stok`);

        expect(toggle.status).toBe(302);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const payload = sentPayload(fetchMock);
        expect(payload.text).toContain('STATUS STOK PRODUK DIPERBARUI');
        expect(payload.text).toContain('Produk Toggle Test');
        expect(payload.text).toContain('TERJUAL / HABIS');

        const verify = await request(app).get(`/api/produk/${productId}`);
        expect(verify.body.data.stok).toBe(false);
    });

    it('registrasi akun mengirim notifikasi tanpa menyertakan password', async () => {
        const password = 'rahasiaUnik123';
        const res = await request(app).post('/register').type('form').send({
            nama: 'Pengguna Telegram Test',
            email: `telegram-${Date.now()}@stalinstore.com`,
            password,
            no_hp: '0813-2222-3333',
            lokasi: 'Bantul, D.I. Yogyakarta'
        });

        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/profile');
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const payload = sentPayload(fetchMock);
        expect(payload.text).toContain('PENGGUNA BARU TERDAFTAR');
        expect(payload.text).toContain('Pengguna Telegram Test');
        expect(payload.text).not.toContain(password);
    });

    it('kegagalan jaringan Telegram tidak menggagalkan proses bisnis', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => {
            throw new Error('network unreachable');
        }));

        const res = await request(app).post('/api/produk').send({
            ...newProduct,
            nama: 'Produk Saat Telegram Gagal'
        });

        expect(res.status).toBe(201);
        createdIds.push(res.body.data.id);

        const verify = await request(app).get(`/api/produk/${res.body.data.id}`);
        expect(verify.status).toBe(200);
        expect(verify.body.data.nama).toBe('Produk Saat Telegram Gagal');
    });

    it('error HTTP 500 dari Telegram tidak menggagalkan proses bisnis', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => ({
            ok: false,
            status: 500,
            json: async () => ({ ok: false, description: 'Internal Server Error' })
        })));

        const res = await request(app).post('/api/produk').send({
            ...newProduct,
            nama: 'Produk Saat Telegram Error'
        });

        expect(res.status).toBe(201);
        createdIds.push(res.body.data.id);

        const verify = await request(app).get(`/api/produk/${res.body.data.id}`);
        expect(verify.status).toBe(200);
    });
});
