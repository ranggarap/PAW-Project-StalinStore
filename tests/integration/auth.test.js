// INTEGRATION TEST: alur autentikasi & CRUD web (middleware session -> route -> controller -> model -> view)
import request from 'supertest';
import app from '../../app.js';
import fixture from '../fixtures/users.js';
import productsFixture from '../fixtures/products.js';

const { adminUser, invalidCredentials, newUser } = fixture;
const { newProduct } = productsFixture;

describe('Integration: Autentikasi & CRUD Web', () => {
    it('GET /login merender halaman login', async () => {
        const res = await request(app).get('/login');

        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toContain('text/html');
        expect(res.text).toContain('Login Akun - Stalin Store');
    });

    it('GET /jual tanpa login dialihkan ke halaman login', async () => {
        const res = await request(app).get('/jual');

        expect(res.status).toBe(302);
        expect(res.headers.location).toContain('/login?redirect=');
    });

    it('POST /login dengan password salah menampilkan error', async () => {
        const res = await request(app).post('/login').type('form').send(invalidCredentials);

        expect(res.status).toBe(200);
        expect(res.text).toContain('Email atau password yang Anda masukkan salah');
    });

    it('alur login sukses -> akses profil -> logout -> profil terlindungi', async () => {
        const agent = request.agent(app);

        const login = await agent.post('/login').type('form').send({
            email: adminUser.email,
            password: adminUser.password
        });
        expect(login.status).toBe(302);
        expect(login.headers.location).toBe('/profile');

        const profile = await agent.get('/profile');
        expect(profile.status).toBe(200);
        expect(profile.text).toContain(adminUser.nama);

        const jualPage = await agent.get('/jual');
        expect(jualPage.status).toBe(200);

        const logout = await agent.get('/logout');
        expect(logout.status).toBe(302);
        expect(logout.headers.location).toBe('/');

        const protectedPage = await agent.get('/profile');
        expect(protectedPage.status).toBe(302);
        expect(protectedPage.headers.location).toContain('/login?redirect=');
    });

    it('POST /register membuat akun baru dan mengarahkan ke profil', async () => {
        const agent = request.agent(app);
        const res = await agent.post('/register').type('form').send(newUser);

        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/profile');

        const profile = await agent.get('/profile');
        expect(profile.status).toBe(200);
        expect(profile.text).toContain(newUser.nama);
    });

    it('POST /register menolak email yang sudah terdaftar', async () => {
        const res = await request(app).post('/register').type('form').send({
            ...newUser,
            nama: 'Duplikat',
            email: adminUser.email
        });

        expect(res.status).toBe(200);
        expect(res.text).toContain('sudah terdaftar');
    });

    it('alur CRUD web: create -> detail -> update -> toggle stok -> delete', async () => {
        const agent = request.agent(app);
        await agent.post('/login').type('form').send({
            email: adminUser.email,
            password: adminUser.password
        });

        const create = await agent.post('/jual').type('form').send({
            ...newProduct,
            harga: '6500000',
            nama: 'Kursi Gaming Secretlab TITAN Evo 2024'
        });
        expect(create.status).toBe(302);
        expect(create.headers.location).toMatch(/^\/produk\/\d+$/);

        const productId = create.headers.location.split('/').pop();

        const detail = await request(app).get(`/produk/${productId}`);
        expect(detail.status).toBe(200);
        expect(detail.text).toContain('Kursi Gaming Secretlab');

        const edit = await agent.post(`/produk/${productId}/edit`).type('form').send({
            nama: 'Kursi Gaming Secretlab (Update)',
            kategori: 'Aksesoris Gaming',
            harga: '6200000',
            kondisi: 'Bekas',
            lokasi: 'Sleman, D.I. Yogyakarta',
            deskripsi: 'Deskripsi diperbarui.',
            stok: 'true'
        });
        expect(edit.status).toBe(302);

        const verifyEdit = await request(app).get(`/api/produk/${productId}`);
        expect(verifyEdit.body.data.nama).toContain('(Update)');
        expect(verifyEdit.body.data.harga).toBe(6200000);

        const toggle = await agent.post(`/produk/${productId}/toggle-stok`);
        expect(toggle.status).toBe(302);

        const verifyToggle = await request(app).get(`/api/produk/${productId}`);
        expect(verifyToggle.body.data.stok).toBe(false);

        const remove = await agent.post(`/produk/${productId}/delete`);
        expect(remove.status).toBe(302);

        const verifyDelete = await request(app).get(`/api/produk/${productId}`);
        expect(verifyDelete.status).toBe(404);
    });
});
