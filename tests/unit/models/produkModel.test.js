// UNIT TEST: model produk dengan mock database (mode standalone & mode PostgreSQL)
import { createRequire } from 'node:module';
import fixture from '../../fixtures/products.js';

const nodeRequire = createRequire(import.meta.url);
const produkModel = nodeRequire('../../../models/produkModel.js');
const db = nodeRequire('../../../config/database.js');

const { products, newProduct } = fixture;

const dbRow = {
    id: 77,
    nama: 'Produk dari PostgreSQL',
    kategori: 'Komponen PC',
    harga: '2500000',
    stok: true,
    gambar: null,
    lokasi: null,
    waktu_post: null,
    kondisi: null,
    deskripsi: null,
    penjual_id: 3,
    penjual_nama: null,
    penjual_nohp: null,
    penjual_lokasi: null,
    created_at: '2026-11-29T00:00:00.000Z',
    updated_at: '2026-11-29T00:00:00.000Z'
};

describe('models/produkModel', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('mode standalone (database tidak terhubung)', () => {
        it('getAll mengembalikan seluruh data awal dan mendukung filter pencarian', async () => {
            const all = await produkModel.getAll();
            expect(all.length).toBeGreaterThanOrEqual(8);

            const byQuery = await produkModel.getAll({ q: 'laptop' });
            expect(byQuery).toHaveLength(1);
            expect(byQuery[0].nama).toContain('Laptop');

            const byKategori = await produkModel.getAll({ kategori: 'Komponen PC' });
            expect(byKategori.length).toBeGreaterThan(0);
            expect(byKategori.every((p) => p.kategori === 'Komponen PC')).toBe(true);

            const byLokasi = await produkModel.getAll({ lokasi: 'Sleman' });
            expect(byLokasi.length).toBeGreaterThan(0);
        });

        it('getAll dengan filter "Semua Kategori"/"Semua Lokasi" tidak menyaring data', async () => {
            const all = await produkModel.getAll();
            const filtered = await produkModel.getAll({ kategori: 'Semua Kategori', lokasi: 'Semua Lokasi', q: ' ' });
            expect(filtered).toEqual(all);
        });

        it('getById mengembalikan null untuk ID invalid atau tidak ada', async () => {
            expect(await produkModel.getById('abc')).toBeNull();
            expect(await produkModel.getById(99999)).toBeNull();
            expect(await produkModel.getById(1)).toMatchObject({ id: 1 });
        });

        it('create menerapkan nilai default lalu data dapat diupdate, toggle, dan dihapus', async () => {
            const created = await produkModel.create({ nama: '  Produk Uji Unit  ', harga: '75000' });
            expect(created.id).toBeGreaterThan(0);
            expect(created.nama).toBe('Produk Uji Unit');
            expect(created.kategori).toBe('Komponen PC');
            expect(created.stok).toBe(true);
            expect(created.gambar).toContain('unsplash.com');
            expect(created.penjual.nama).toBe('Budi Hartono');

            const updated = await produkModel.update(created.id, { harga: '90000', stok: 'false', nama: ' Produk Uji Update ' });
            expect(updated.harga).toBe(90000);
            expect(updated.stok).toBe(false);
            expect(updated.nama).toBe('Produk Uji Update');

            const toggled = await produkModel.toggleStok(created.id);
            expect(toggled.stok).toBe(true);

            expect(await produkModel.delete(created.id)).toEqual({ id: created.id });
            expect(await produkModel.getById(created.id)).toBeNull();
        });

        it('update/delete/toggle mengembalikan null untuk ID yang tidak ada', async () => {
            expect(await produkModel.update(99999, { nama: 'X' })).toBeNull();
            expect(await produkModel.delete(99999)).toBeNull();
            expect(await produkModel.toggleStok(99999)).toBeNull();
        });

        it('getByUserId dan count berfungsi pada data standalone', async () => {
            const byUser = await produkModel.getByUserId(1);
            expect(byUser.length).toBeGreaterThan(0);
            expect(await produkModel.getByUserId(999)).toEqual([]);
            expect(await produkModel.count()).toBeGreaterThanOrEqual(8);
        });
    });

    describe('mode PostgreSQL terhubung (query dimock)', () => {
        beforeEach(() => {
            vi.spyOn(db, 'isConnected', 'get').mockReturnValue(true);
        });

        it('getAll membangun query filter dan memformat baris database', async () => {
            const querySpy = vi.spyOn(db, 'query').mockResolvedValue({ rows: [dbRow] });

            const result = await produkModel.getAll({ q: 'RTX', kategori: 'Komponen PC', lokasi: 'Sleman' });

            expect(querySpy).toHaveBeenCalledTimes(1);
            expect(querySpy.mock.calls[0][0]).toContain('ILIKE');
            expect(querySpy.mock.calls[0][1]).toHaveLength(3);
            expect(result[0]).toMatchObject({
                id: 77,
                harga: 2500000,
                stok: true,
                kondisi: 'Bekas',
                penjual: { id: 3, nama: 'Budi Hartono' }
            });
        });

        it('getAll jatuh ke data standalone saat query database gagal', async () => {
            vi.spyOn(db, 'query').mockRejectedValue(new Error('DB error'));

            const result = await produkModel.getAll();

            expect(result.length).toBeGreaterThanOrEqual(8);
        });

        it('getById memformat hasil query dan mengembalikan null bila kosong', async () => {
            vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: [dbRow] }).mockResolvedValueOnce({ rows: [] });

            expect((await produkModel.getById(77)).nama).toBe('Produk dari PostgreSQL');
            expect(await produkModel.getById(78)).toBeNull();
        });

        it('create mengirim parameter lengkap dan memformat RETURNING row', async () => {
            const querySpy = vi.spyOn(db, 'query').mockResolvedValue({ rows: [dbRow] });

            const result = await produkModel.create({ ...newProduct, penjual: { id: 3, nama: 'Dian' } });

            expect(result.id).toBe(77);
            expect(querySpy.mock.calls[0][0]).toContain('INSERT INTO produk');
            expect(querySpy.mock.calls[0][1]).toHaveLength(13);
        });

        it('update memakai data lama bila field tidak dikirim', async () => {
            vi.spyOn(db, 'query').mockImplementation(async (sql) => {
                if (sql.startsWith('SELECT')) return { rows: [dbRow] };
                return { rows: [{ ...dbRow, nama: 'Nama Baru' }] };
            });

            const result = await produkModel.update(77, { nama: 'Nama Baru' });

            expect(result.nama).toBe('Nama Baru');
            expect(result.kategori).toBe(dbRow.kategori);
        });

        it('update mengembalikan null bila produk tidak ada di database', async () => {
            vi.spyOn(db, 'query').mockResolvedValue({ rows: [] });
            expect(await produkModel.update(77, { nama: 'X' })).toBeNull();
        });

        it('delete dan toggleStok memformat hasil database', async () => {
            vi.spyOn(db, 'query')
                .mockResolvedValueOnce({ rows: [{ id: 77 }] })
                .mockResolvedValueOnce({ rows: [] })
                .mockResolvedValueOnce({ rows: [{ ...dbRow, stok: false }] })
                .mockResolvedValueOnce({ rows: [] });

            expect(await produkModel.delete(77)).toEqual({ id: 77 });
            expect(await produkModel.delete(78)).toBeNull();
            expect((await produkModel.toggleStok(77)).stok).toBe(false);
            expect(await produkModel.toggleStok(78)).toBeNull();
        });

        it('getByUserId dan count membaca database', async () => {
            vi.spyOn(db, 'query')
                .mockResolvedValueOnce({ rows: [dbRow] })
                .mockResolvedValueOnce({ rows: [{ total: '12' }] });

            expect(await produkModel.getByUserId(3)).toHaveLength(1);
            expect(await produkModel.count()).toBe(12);
        });
    });
});
