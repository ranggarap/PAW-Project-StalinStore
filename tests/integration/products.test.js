// INTEGRATION TEST: alur REST API produk (route -> controller -> model -> response)
import request from 'supertest';
import app from '../../app.js';
import fixture from '../fixtures/products.js';

const { newProduct } = fixture;

describe('Integration: REST API Produk', () => {
    let createdId;

    afterAll(async () => {
        if (createdId) {
            await request(app).delete(`/api/produk/${createdId}`);
        }
    });

    it('GET /api/status mengembalikan status server dan database', async () => {
        const res = await request(app).get('/api/status');

        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
        expect(res.body.app).toContain('Stalin Store');
        expect(res.body.database).toBeTruthy();
        expect(res.body.timestamp).toBeTruthy();
    });

    it('GET /api/produk mengembalikan daftar produk dari data store', async () => {
        const res = await request(app).get('/api/produk');

        expect(res.status).toBe(200);
        expect(res.body.sukses).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
        expect(res.body.data.length).toBeGreaterThan(0);
        expect(res.body.total).toBe(res.body.data.length);
    });

    it('GET /api/produk/:id mengembalikan detail produk yang ada', async () => {
        const res = await request(app).get('/api/produk/1');

        expect(res.status).toBe(200);
        expect(res.body.sukses).toBe(true);
        expect(res.body.data.id).toBe(1);
        expect(res.body.data.nama).toContain('ASUS ROG');
    });

    it('GET /api/produk/:id mengembalikan 404 untuk produk tidak ditemukan', async () => {
        const res = await request(app).get('/api/produk/999999');

        expect(res.status).toBe(404);
        expect(res.body.sukses).toBe(false);
        expect(res.body.pesan).toContain('999999');
    });

    it('POST /api/produk menolak payload invalid dengan 400', async () => {
        const res = await request(app).post('/api/produk').send({ harga: 1000 });

        expect(res.status).toBe(400);
        expect(res.body.sukses).toBe(false);
        expect(res.body.pesan).toContain('Validasi gagal');
    });

    it('POST /api/produk menyimpan produk baru dengan 201', async () => {
        const res = await request(app).post('/api/produk').send(newProduct);

        expect(res.status).toBe(201);
        expect(res.body.sukses).toBe(true);
        expect(res.body.data.id).toBeGreaterThan(0);
        expect(res.body.data.nama).toBe(newProduct.nama);

        createdId = res.body.data.id;
    });

    it('PUT /api/produk/:id memperbarui data produk yang tersimpan', async () => {
        const res = await request(app)
            .put(`/api/produk/${createdId}`)
            .send({ nama: 'Webcam Logitech C922 (harga diperbarui)', harga: 999000 });

        expect(res.status).toBe(200);
        expect(res.body.sukses).toBe(true);
        expect(res.body.data.harga).toBe(999000);

        const verify = await request(app).get(`/api/produk/${createdId}`);
        expect(verify.body.data.nama).toContain('harga diperbarui');
    });

    it('PUT /api/produk/:id mengembalikan 404 untuk ID yang tidak ada', async () => {
        const res = await request(app).put('/api/produk/999999').send({ harga: 1000 });

        expect(res.status).toBe(404);
        expect(res.body.sukses).toBe(false);
    });

    it('DELETE /api/produk/:id menghapus produk hingga tidak dapat diakses', async () => {
        const temp = await request(app).post('/api/produk').send({
            ...newProduct,
            nama: 'Produk sementara untuk dihapus'
        });
        const tempId = temp.body.data.id;

        const res = await request(app).delete(`/api/produk/${tempId}`);
        expect(res.status).toBe(200);
        expect(res.body.sukses).toBe(true);

        const verify = await request(app).get(`/api/produk/${tempId}`);
        expect(verify.status).toBe(404);
    });

    it('DELETE /api/produk/:id mengembalikan 404 untuk ID yang tidak ada', async () => {
        const res = await request(app).delete('/api/produk/999999');

        expect(res.status).toBe(404);
        expect(res.body.sukses).toBe(false);
    });
});
