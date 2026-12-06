// UNIT TEST: controller katalog & REST API produk dengan mock model
import { createRequire } from 'node:module';
import fixture from '../../fixtures/products.js';
import { createMockReq, createMockRes } from '../../setup/mockExpress.js';

const nodeRequire = createRequire(import.meta.url);
const mainController = nodeRequire('../../../controllers/mainController.js');
const produkModel = nodeRequire('../../../models/produkModel.js');

const { products, newProduct } = fixture;

describe('controllers/mainController', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('REST API - status & read', () => {
        it('getStatusAPI mengembalikan status server OK', () => {
            const res = createMockRes();
            mainController.getStatusAPI(createMockReq(), res);

            expect(res.statusCode).toBe(200);
            expect(res.payload.status).toBe('ok');
            expect(res.payload.database).toBeTruthy();
            expect(res.payload.timestamp).toBeTruthy();
        });

        it('getProdukAPI mengembalikan seluruh produk', async () => {
            vi.spyOn(produkModel, 'getAll').mockResolvedValue(products);
            const res = createMockRes();

            await mainController.getProdukAPI(createMockReq({ query: {} }), res);

            expect(res.statusCode).toBe(200);
            expect(res.payload.sukses).toBe(true);
            expect(res.payload.total).toBe(products.length);
            expect(res.payload.data).toEqual(products);
        });

        it('getProdukAPI mengembalikan 500 saat model gagal', async () => {
            vi.spyOn(produkModel, 'getAll').mockRejectedValue(new Error('DB down'));
            const res = createMockRes();

            await mainController.getProdukAPI(createMockReq(), res);

            expect(res.statusCode).toBe(500);
            expect(res.payload.sukses).toBe(false);
            expect(res.payload.error).toBe('DB down');
        });

        it('getDetailProdukAPI mengembalikan produk berdasarkan ID', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(products[0]);
            const res = createMockRes();

            await mainController.getDetailProdukAPI(createMockReq({ params: { id: '1' } }), res);

            expect(res.statusCode).toBe(200);
            expect(res.payload.data.id).toBe(1);
        });

        it('getDetailProdukAPI mengembalikan 404 untuk produk tidak ditemukan', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(null);
            const res = createMockRes();

            await mainController.getDetailProdukAPI(createMockReq({ params: { id: '999' } }), res);

            expect(res.statusCode).toBe(404);
            expect(res.payload.sukses).toBe(false);
            expect(res.payload.pesan).toContain('999');
        });

        it('getDetailProdukAPI mengembalikan 500 saat model gagal', async () => {
            vi.spyOn(produkModel, 'getById').mockRejectedValue(new Error('query error'));
            const res = createMockRes();

            await mainController.getDetailProdukAPI(createMockReq({ params: { id: '1' } }), res);

            expect(res.statusCode).toBe(500);
            expect(res.payload.error).toBe('query error');
        });
    });

    describe('REST API - create, update, delete', () => {
        it('createProdukAPI menolak payload tanpa nama/harga (400)', async () => {
            const createSpy = vi.spyOn(produkModel, 'create');
            const res = createMockRes();

            await mainController.createProdukAPI(createMockReq({ body: { nama: '' } }), res);

            expect(res.statusCode).toBe(400);
            expect(res.payload.sukses).toBe(false);
            expect(createSpy).not.toHaveBeenCalled();
        });

        it('createProdukAPI menyimpan produk baru (201)', async () => {
            const created = { id: 99, ...newProduct };
            const createSpy = vi.spyOn(produkModel, 'create').mockResolvedValue(created);
            const res = createMockRes();

            await mainController.createProdukAPI(createMockReq({ body: newProduct }), res);

            expect(res.statusCode).toBe(201);
            expect(res.payload.data).toEqual(created);
            expect(createSpy).toHaveBeenCalledWith(expect.objectContaining({ nama: newProduct.nama }));
        });

        it('createProdukAPI mengembalikan 500 saat model gagal', async () => {
            vi.spyOn(produkModel, 'create').mockRejectedValue(new Error('insert error'));
            const res = createMockRes();

            await mainController.createProdukAPI(createMockReq({ body: newProduct }), res);

            expect(res.statusCode).toBe(500);
            expect(res.payload.error).toBe('insert error');
        });

        it('updateProdukAPI mengembalikan 404 untuk produk tidak ditemukan', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(null);
            const res = createMockRes();

            await mainController.updateProdukAPI(createMockReq({ params: { id: '404' }, body: { harga: 1 } }), res);

            expect(res.statusCode).toBe(404);
            expect(res.payload.sukses).toBe(false);
        });

        it('updateProdukAPI memperbarui produk yang ada (200)', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(products[0]);
            const updated = { ...products[0], harga: 20000000 };
            const updateSpy = vi.spyOn(produkModel, 'update').mockResolvedValue(updated);
            const res = createMockRes();

            await mainController.updateProdukAPI(createMockReq({ params: { id: '1' }, body: { harga: 20000000 } }), res);

            expect(res.statusCode).toBe(200);
            expect(res.payload.data.harga).toBe(20000000);
            expect(updateSpy).toHaveBeenCalledWith('1', expect.objectContaining({ harga: 20000000 }));
        });

        it('updateProdukAPI mengembalikan 500 saat model gagal', async () => {
            vi.spyOn(produkModel, 'getById').mockRejectedValue(new Error('get error'));
            const res = createMockRes();

            await mainController.updateProdukAPI(createMockReq({ params: { id: '1' }, body: {} }), res);

            expect(res.statusCode).toBe(500);
        });

        it('deleteProdukAPI mengembalikan 404 untuk produk tidak ditemukan', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(null);
            const res = createMockRes();

            await mainController.deleteProdukAPI(createMockReq({ params: { id: '404' } }), res);

            expect(res.statusCode).toBe(404);
        });

        it('deleteProdukAPI menghapus produk yang ada (200)', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(products[0]);
            const deleteSpy = vi.spyOn(produkModel, 'delete').mockResolvedValue({ id: 1 });
            const res = createMockRes();

            await mainController.deleteProdukAPI(createMockReq({ params: { id: '1' } }), res);

            expect(res.statusCode).toBe(200);
            expect(res.payload.sukses).toBe(true);
            expect(deleteSpy).toHaveBeenCalledWith('1');
        });

        it('deleteProdukAPI mengembalikan 500 saat model gagal', async () => {
            vi.spyOn(produkModel, 'getById').mockRejectedValue(new Error('delete error'));
            const res = createMockRes();

            await mainController.deleteProdukAPI(createMockReq({ params: { id: '1' } }), res);

            expect(res.statusCode).toBe(500);
        });
    });

    describe('Web view - katalog & CRUD form', () => {
        it('getHomePage me-render katalog beserta hasil filter', async () => {
            vi.spyOn(produkModel, 'getAll').mockResolvedValue([products[0]]);
            vi.spyOn(produkModel, 'count').mockResolvedValue(8);
            const res = createMockRes();

            await mainController.getHomePage(createMockReq({ query: { q: 'laptop' } }), res);

            expect(res.view).toBe('index');
            expect(res.viewOptions.produk).toHaveLength(1);
            expect(res.viewOptions.totalProduk).toBe(8);
            expect(res.viewOptions.q).toBe('laptop');
        });

        it('getHomePage mengembalikan 500 saat model gagal', async () => {
            vi.spyOn(produkModel, 'getAll').mockRejectedValue(new Error('list error'));
            const res = createMockRes();

            await mainController.getHomePage(createMockReq(), res);

            expect(res.statusCode).toBe(500);
            expect(res.sentBody).toContain('kesalahan');
        });

        it('getDetailProduk me-render halaman detail dan menandai pemilik', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(products[0]);
            const res = createMockRes();

            await mainController.getDetailProduk(
                createMockReq({ params: { id: '1' }, session: { user: { id: 1 } } }), res
            );

            expect(res.view).toBe('detail');
            expect(res.viewOptions.isOwner).toBe(true);
        });

        it('getDetailProduk me-render 404 index saat produk tidak ada', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(null);
            vi.spyOn(produkModel, 'getAll').mockResolvedValue(products);
            vi.spyOn(produkModel, 'count').mockResolvedValue(8);
            const res = createMockRes();

            await mainController.getDetailProduk(createMockReq({ params: { id: '999' } }), res);

            expect(res.statusCode).toBe(404);
            expect(res.view).toBe('index');
        });

        it('getDetailProduk mengembalikan 500 saat model gagal', async () => {
            vi.spyOn(produkModel, 'getById').mockRejectedValue(new Error('detail error'));
            const res = createMockRes();

            await mainController.getDetailProduk(createMockReq({ params: { id: '1' } }), res);

            expect(res.statusCode).toBe(500);
        });

        it('getJualPage me-render form iklan', () => {
            const res = createMockRes();
            mainController.getJualPage(createMockReq(), res);
            expect(res.view).toBe('jual');
            expect(res.viewOptions.error).toBeNull();
        });

        it('postJualProduk menolak input wajib yang kosong', async () => {
            const createSpy = vi.spyOn(produkModel, 'create');
            const req = createMockReq({ body: { nama: '', harga: '' }, session: {} });
            const res = createMockRes();

            await mainController.postJualProduk(req, res);

            expect(res.view).toBe('jual');
            expect(res.viewOptions.error).toContain('wajib diisi');
            expect(createSpy).not.toHaveBeenCalled();
        });

        it('postJualProduk menyimpan iklan dan redirect ke detail produk', async () => {
            vi.spyOn(produkModel, 'create').mockResolvedValue({ id: 55 });
            const req = createMockReq({
                body: { ...newProduct, harga: '1250000' },
                session: { user: { id: 1, nama: 'Budi Hartono', no_hp: '0812-3456-7890' } }
            });
            const res = createMockRes();

            await mainController.postJualProduk(req, res);

            expect(res.redirectUrl).toBe('/produk/55');
            expect(req.session.flash.type).toBe('success');
        });

        it('postJualProduk menampilkan error saat model gagal', async () => {
            vi.spyOn(produkModel, 'create').mockRejectedValue(new Error('simpan gagal'));
            const res = createMockRes();

            await mainController.postJualProduk(
                createMockReq({ body: { nama: 'Test Produk', harga: 1000, kategori: 'Laptop', kondisi: 'Bekas', lokasi: 'Sleman', deskripsi: 'tes' }, session: {} }), res
            );

            expect(res.view).toBe('jual');
            expect(res.viewOptions.error).toContain('Gagal menyimpan produk');
        });

        it('getEditPage redirect saat produk tidak ditemukan', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(null);
            const req = createMockReq({ params: { id: '999' }, session: {} });
            const res = createMockRes();

            await mainController.getEditPage(req, res);

            expect(res.redirectUrl).toBe('/');
            expect(req.session.flash.type).toBe('warning');
        });

        it('getEditPage me-render form edit untuk produk yang ada', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(products[0]);
            const res = createMockRes();

            await mainController.getEditPage(createMockReq({ params: { id: '1' } }), res);

            expect(res.view).toBe('edit');
            expect(res.viewOptions.produk.id).toBe(1);
        });

        it('getEditPage redirect saat model gagal', async () => {
            vi.spyOn(produkModel, 'getById').mockRejectedValue(new Error('edit error'));
            const res = createMockRes();

            await mainController.getEditPage(createMockReq({ params: { id: '1' } }), res);

            expect(res.redirectUrl).toBe('/');
        });

        it('postUpdateProduk menolak nama/harga kosong', async () => {
            vi.spyOn(produkModel, 'getById').mockResolvedValue(products[0]);
            const res = createMockRes();

            await mainController.postUpdateProduk(
                createMockReq({ params: { id: '1' }, body: { nama: '', harga: 0 } }), res
            );

            expect(res.view).toBe('edit');
            expect(res.viewOptions.error).toContain('tidak boleh kosong');
        });

        it('postUpdateProduk mengubah stok dan redirect ke detail', async () => {
            const updateSpy = vi.spyOn(produkModel, 'update').mockResolvedValue(products[0]);
            const req = createMockReq({
                params: { id: '1' },
                body: { nama: 'Produk edit', harga: '100000', stok: 'true', kategori: 'Laptop', kondisi: 'Bekas', lokasi: 'Sleman', deskripsi: 'Desk' },
                session: {}
            });
            const res = createMockRes();

            await mainController.postUpdateProduk(req, res);

            expect(res.redirectUrl).toBe('/produk/1');
            expect(updateSpy).toHaveBeenCalledWith('1', expect.objectContaining({ stok: true }));
        });

        it('postUpdateProduk mengembalikan 404 saat produk tidak ditemukan', async () => {
            vi.spyOn(produkModel, 'update').mockResolvedValue(null);
            const res = createMockRes();

            await mainController.postUpdateProduk(
                createMockReq({ params: { id: '404' }, body: { nama: 'Produk X', harga: 10000, kategori: 'Laptop', kondisi: 'Bekas' }, session: {} }), res
            );

            expect(res.statusCode).toBe(404);
        });

        it('postUpdateProduk redirect ke detail saat model gagal', async () => {
            vi.spyOn(produkModel, 'update').mockRejectedValue(new Error('update error'));
            const req = createMockReq({ params: { id: '7' }, body: { nama: 'Produk X', harga: 10000, kategori: 'Laptop', kondisi: 'Bekas' }, session: {} });
            const res = createMockRes();

            await mainController.postUpdateProduk(req, res);

            expect(res.redirectUrl).toBe('/produk/7');
        });

        it('postDeleteProduk memberi flash sukses dan redirect ke katalog', async () => {
            vi.spyOn(produkModel, 'delete').mockResolvedValue({ id: 1 });
            const req = createMockReq({ params: { id: '1' }, session: {}, headers: {} });
            const res = createMockRes();

            await mainController.postDeleteProduk(req, res);

            expect(res.redirectUrl).toBe('/');
            expect(req.session.flash.type).toBe('success');
        });

        it('postDeleteProduk redirect ke profil bila referer berasal dari /profile', async () => {
            vi.spyOn(produkModel, 'delete').mockResolvedValue({ id: 1 });
            const req = createMockReq({
                params: { id: '1' }, session: {}, headers: { Referrer: 'http://localhost/profile' }
            });
            const res = createMockRes();

            await mainController.postDeleteProduk(req, res);

            expect(res.redirectUrl).toBe('/profile');
        });

        it('postDeleteProduk memberi flash warning saat produk tidak ada', async () => {
            vi.spyOn(produkModel, 'delete').mockResolvedValue(null);
            const req = createMockReq({ params: { id: '999' }, session: {} });
            const res = createMockRes();

            await mainController.postDeleteProduk(req, res);

            expect(req.session.flash.type).toBe('warning');
        });

        it('postDeleteProduk redirect ke katalog saat model gagal', async () => {
            vi.spyOn(produkModel, 'delete').mockRejectedValue(new Error('delete error'));
            const res = createMockRes();

            await mainController.postDeleteProduk(createMockReq({ params: { id: '1' }, session: {} }), res);

            expect(res.redirectUrl).toBe('/');
        });

        it('postToggleStok redirect kembali ke halaman produk', async () => {
            vi.spyOn(produkModel, 'toggleStok').mockResolvedValue({ ...products[0], stok: false });
            const req = createMockReq({
                params: { id: '1' }, headers: { Referrer: 'http://localhost/produk/1' }
            });
            const res = createMockRes();

            await mainController.postToggleStok(req, res);

            expect(res.redirectUrl).toContain('/produk/1');
        });

        it('postToggleStok redirect ke katalog saat model gagal', async () => {
            vi.spyOn(produkModel, 'toggleStok').mockRejectedValue(new Error('toggle error'));
            const res = createMockRes();

            await mainController.postToggleStok(createMockReq({ params: { id: '1' } }), res);

            expect(res.redirectUrl).toBe('/');
        });
    });
});
