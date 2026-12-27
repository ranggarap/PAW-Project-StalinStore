const produkModel = require('../models/produkModel');
const config = require('../config/appConfig');
const db = require('../config/database');
const { formatRupiah, formatDate } = require('../utils/formatter');
const { validateProdukInput } = require('../utils/validator');
const telegramNotification = require('../services/telegramNotification.service');

// ==========================================
// 1. KONTROLER FRONTEND WEB (EJS VIEWS)
// ==========================================

/**
 * READ ALL: Menampilkan halaman utama katalog produk dengan pencarian dan filter.
 * @param {import('express').Request} req - Request Express (query: q, kategori, lokasi).
 * @param {import('express').Response} res - Response Express.
 * @returns {Promise<void>}
 */
const getHomePage = async (req, res) => {
    try {
        const q = req.query.q || '';
        const kategori = req.query.kategori || 'Semua Kategori';
        const lokasi = req.query.lokasi || 'Semua Lokasi';

        const filteredProduk = await produkModel.getAll({ q, kategori, lokasi });
        const totalProduk = await produkModel.count();

        res.render('index', { 
            title: `${config.appName} - Jual Beli Komputer & Hardware Bekas / Baru`,
            appName: config.appName,
            produk: filteredProduk,
            totalProduk,
            q,
            selectedKategori: kategori,
            selectedLokasi: lokasi,
            dbConnected: db.isConnected,
            formatRupiah
        });
    } catch (err) {
        console.error('Error getHomePage:', err);
        res.status(500).send('Terjadi kesalahan saat memuat data katalog.');
    }
};

/**
 * READ ONE: Menampilkan halaman detail satu produk berdasarkan ID.
 * Bila produk tidak ditemukan, mengembalikan status 404 beserta katalog.
 * @param {import('express').Request} req - Request Express (params.id).
 * @param {import('express').Response} res - Response Express.
 * @returns {Promise<void>}
 */
const getDetailProduk = async (req, res) => {
    try {
        const id = req.params.id;
        const produk = await produkModel.getById(id);

        if (!produk) {
            const allProducts = await produkModel.getAll();
            const totalProduk = await produkModel.count();
            return res.status(404).render('index', {
                title: `${config.appName} - Produk Tidak Ditemukan`,
                appName: config.appName,
                produk: allProducts,
                totalProduk,
                q: '',
                selectedKategori: 'Semua Kategori',
                selectedLokasi: 'Semua Lokasi',
                dbConnected: db.isConnected,
                formatRupiah
            });
        }

        const isOwner = req.session.user && produk.penjual && Number(req.session.user.id) === Number(produk.penjual.id);

        res.render('detail', {
            title: `${produk.nama} - ${config.appName}`,
            produk,
            isOwner,
            formatRupiah
        });
    } catch (err) {
        console.error('Error getDetailProduk:', err);
        res.status(500).send('Terjadi kesalahan saat memuat detail produk.');
    }
};

// CREATE (VIEW): Halaman Form Pasang Iklan (+ JUAL)
const getJualPage = (req, res) => {
    res.render('jual', {
        title: 'Pasang Iklan Hardware - Stalin Store',
        error: null
    });
};

/**
 * CREATE (ACTION): Memvalidasi, menyimpan iklan produk baru, lalu mengirim notifikasi Telegram.
 * @param {import('express').Request} req - Request Express (body produk).
 * @param {import('express').Response} res - Response Express.
 * @returns {Promise<void>}
 */
const postJualProduk = async (req, res) => {
    try {
        const validation = validateProdukInput(req.body);
        if (!validation.ok) {
            return res.status(400).render('jual', {
                title: 'Pasang Iklan Hardware - Stalin Store',
                error: validation.errors.join(' ')
            });
        }

        const { nama, kategori, harga, kondisi, lokasi, gambar, deskripsi } = validation.data;

        const sellerUser = req.session.user || {
            id: 1,
            nama: "Budi Hartono",
            no_hp: "0812-3456-7890",
            lokasi: lokasi || "Sleman, D.I. Yogyakarta"
        };

        const safeLokasi = lokasi || sellerUser.lokasi;

        const newAd = await produkModel.create({
            nama,
            kategori,
            harga,
            kondisi,
            lokasi: safeLokasi,
            gambar,
            deskripsi,
            penjual: {
                id: sellerUser.id,
                nama: sellerUser.nama,
                no_hp: sellerUser.no_hp,
                lokasi: safeLokasi
            }
        });

        // Notifikasi Telegram hanya dikirim setelah produk benar-benar tersimpan.
        // Kegagalan Telegram tidak memengaruhi hasil proses bisnis.
        await telegramNotification.notifyNewProduct(newAd);

        req.session.flash = {
            type: 'success',
            message: 'Iklan hardware baru berhasil ditambahkan ke database!'
        };

        res.redirect(`/produk/${newAd.id}`);
    } catch (err) {
        console.error('Error postJualProduk:', err);
        res.status(500).render('jual', {
            title: 'Pasang Iklan Hardware - Stalin Store',
            error: 'Gagal menyimpan produk ke database. Silakan coba lagi.'
        });
    }
};

// UPDATE (VIEW): Halaman Form Edit Iklan Produk
const getEditPage = async (req, res) => {
    try {
        const id = req.params.id;
        const produk = await produkModel.getById(id);

        if (!produk) {
            req.session.flash = {
                type: 'warning',
                message: 'Produk yang ingin diedit tidak ditemukan!'
            };
            return res.redirect('/');
        }

        res.render('edit', {
            title: `Edit Iklan: ${produk.nama} - Stalin Store`,
            produk,
            error: null
        });
    } catch (err) {
        console.error('Error getEditPage:', err);
        res.redirect('/');
    }
};

// UPDATE (ACTION): Simpan Perubahan Produk ke Database
const postUpdateProduk = async (req, res) => {
    try {
        const id = req.params.id;
        const validation = validateProdukInput(req.body);

        if (!validation.ok) {
            const produk = await produkModel.getById(id);
            return res.status(400).render('edit', {
                title: `Edit Iklan - Stalin Store`,
                produk: { ...(produk || {}), ...req.body, id },
                error: validation.errors.join(' ')
            });
        }

        const { nama, kategori, harga, kondisi, lokasi, gambar, deskripsi } = validation.data;
        const isAvailable = req.body.stok === 'true' || req.body.stok === true || req.body.stok === 'on';

        const updated = await produkModel.update(id, {
            nama,
            kategori,
            harga,
            kondisi,
            lokasi,
            gambar,
            deskripsi,
            stok: isAvailable
        });

        if (!updated) {
            return res.status(404).send('Produk tidak ditemukan untuk diperbarui.');
        }

        req.session.flash = {
            type: 'success',
            message: 'Data iklan produk berhasil diperbarui di database!'
        };

        res.redirect(`/produk/${id}`);
    } catch (err) {
        console.error('Error postUpdateProduk:', err);
        res.redirect(`/produk/${req.params.id}`);
    }
};

// DELETE (ACTION): Hapus Produk dari Database
const postDeleteProduk = async (req, res) => {
    try {
        const id = req.params.id;
        const deleted = await produkModel.delete(id);

        if (!deleted) {
            req.session.flash = {
                type: 'warning',
                message: 'Produk yang ingin dihapus tidak ditemukan!'
            };
        } else {
            req.session.flash = {
                type: 'success',
                message: 'Iklan produk telah berhasil dihapus dari database!'
            };
        }

        const referer = req.get('Referrer') || '';
        if (referer.includes('/profile')) {
            return res.redirect('/profile');
        }
        res.redirect('/');
    } catch (err) {
        console.error('Error postDeleteProduk:', err);
        res.redirect('/');
    }
};

// TOGGLE STOK: Ubah Status Ketersediaan (Tersedia / Terjual)
const postToggleStok = async (req, res) => {
    try {
        const id = req.params.id;
        const updated = await produkModel.toggleStok(id);
        if (updated) {
            await telegramNotification.notifyStockChanged(updated);
        }
        const referer = req.get('Referrer') || `/produk/${id}`;
        res.redirect(referer);
    } catch (err) {
        console.error('Error postToggleStok:', err);
        res.redirect('/');
    }
};


// ==========================================
// 2. KONTROLER REST API (CRUD JSON ENDPOINTS)
// ==========================================

// GET /api/status - Status Server dan Koneksi Database
const getStatusAPI = (req, res) => {
    res.status(200).json({
        status: "ok",
        app: `${config.appName} REST API`,
        database: db.isConnected ? "PostgreSQL (Connected)" : "Standalone Data Store (Active)",
        message: "Server Backend Stalin Store berjalan normal dan siap melayani request API",
        timestamp: formatDate()
    });
};

/**
 * GET /api/produk - Mengambil seluruh produk (mendukung query filter).
 * @param {import('express').Request} req - Request Express.
 * @param {import('express').Response} res - Response Express.
 * @returns {Promise<void>}
 */
const getProdukAPI = async (req, res) => {
    try {
        const data = await produkModel.getAll(req.query);
        res.status(200).json({
            sukses: true,
            pesan: "Daftar produk berhasil diambil dari database",
            total: data.length,
            data
        });
    } catch (err) {
        res.status(500).json({
            sukses: false,
            pesan: "Gagal mengambil data produk dari database",
            error: err.message
        });
    }
};

// GET /api/produk/:id - Mengambil Detail Satu Produk Berdasarkan ID
const getDetailProdukAPI = async (req, res) => {
    try {
        const id = req.params.id;
        const produk = await produkModel.getById(id);

        if (!produk) {
            return res.status(404).json({
                sukses: false,
                pesan: `Produk dengan ID ${id} tidak ditemukan di database`
            });
        }

        res.status(200).json({
            sukses: true,
            pesan: "Detail produk berhasil diambil dari database",
            data: produk
        });
    } catch (err) {
        res.status(500).json({
            sukses: false,
            pesan: "Gagal mengambil detail produk",
            error: err.message
        });
    }
};

/**
 * POST /api/produk - Memvalidasi dan menambahkan produk baru melalui REST API.
 * @param {import('express').Request} req - Request Express (body produk).
 * @param {import('express').Response} res - Response Express.
 * @returns {Promise<void>}
 */
const createProdukAPI = async (req, res) => {
    try {
        const validation = validateProdukInput(req.body);
        if (!validation.ok) {
            return res.status(400).json({
                sukses: false,
                pesan: "Validasi gagal",
                errors: validation.errors
            });
        }

        const { nama, kategori, harga, kondisi, lokasi, gambar, deskripsi } = validation.data;

        const newProduct = await produkModel.create({
            nama,
            kategori,
            harga,
            kondisi,
            lokasi,
            gambar,
            deskripsi,
            stok: req.body.stok !== undefined ? (req.body.stok === true || req.body.stok === 'true') : true,
            penjual: {
                id: 1,
                nama: "Budi Hartono",
                no_hp: "0812-3456-7890",
                lokasi: lokasi || "Sleman, D.I. Yogyakarta"
            }
        });

        await telegramNotification.notifyNewProduct(newProduct);

        res.status(201).json({
            sukses: true,
            pesan: "Data produk baru berhasil disimpan ke dalam database",
            data: newProduct
        });
    } catch (err) {
        res.status(500).json({
            sukses: false,
            pesan: "Gagal menambahkan data produk ke database",
            error: err.message
        });
    }
};

/**
 * PUT /api/produk/:id - Memperbarui data produk secara parsial berdasarkan ID.
 * Field yang tidak dikirim akan memakai nilai produk yang sudah ada.
 * @param {import('express').Request} req - Request Express (params.id, body).
 * @param {import('express').Response} res - Response Express.
 * @returns {Promise<void>}
 */
const updateProdukAPI = async (req, res) => {
    try {
        const id = req.params.id;
        const existing = await produkModel.getById(id);

        if (!existing) {
            return res.status(404).json({
                sukses: false,
                pesan: `Produk dengan ID ${id} tidak ditemukan di database`
            });
        }

        // Validasi field yang dikirim (partial update, tapi nilai tetap harus valid)
        const merged = {
            nama: req.body.nama !== undefined ? req.body.nama : existing.nama,
            kategori: req.body.kategori !== undefined ? req.body.kategori : existing.kategori,
            harga: req.body.harga !== undefined ? req.body.harga : existing.harga,
            kondisi: req.body.kondisi !== undefined ? req.body.kondisi : existing.kondisi,
            lokasi: req.body.lokasi !== undefined ? req.body.lokasi : existing.lokasi,
            gambar: req.body.gambar !== undefined ? req.body.gambar : existing.gambar,
            deskripsi: req.body.deskripsi !== undefined ? req.body.deskripsi : existing.deskripsi
        };

        const validation = validateProdukInput(merged);
        if (!validation.ok) {
            return res.status(400).json({
                sukses: false,
                pesan: "Validasi gagal",
                errors: validation.errors
            });
        }

        const payload = { ...validation.data };
        if (req.body.stok !== undefined) {
            payload.stok = req.body.stok === true || req.body.stok === 'true';
        }

        const updated = await produkModel.update(id, payload);

        res.status(200).json({
            sukses: true,
            pesan: `Data produk dengan ID ${id} berhasil diperbarui di database`,
            data: updated
        });
    } catch (err) {
        res.status(500).json({
            sukses: false,
            pesan: "Gagal memperbarui data produk di database",
            error: err.message
        });
    }
};

// DELETE /api/produk/:id - Menghapus Data Berdasarkan ID
const deleteProdukAPI = async (req, res) => {
    try {
        const id = req.params.id;
        const existing = await produkModel.getById(id);

        if (!existing) {
            return res.status(404).json({
                sukses: false,
                pesan: `Produk dengan ID ${id} tidak ditemukan di database`
            });
        }

        await produkModel.delete(id);

        res.status(200).json({
            sukses: true,
            pesan: `Produk dengan ID ${id} berhasil dihapus dari database`,
            data: { id: Number(id) }
        });
    } catch (err) {
        res.status(500).json({
            sukses: false,
            pesan: "Gagal menghapus data produk dari database",
            error: err.message
        });
    }
};

module.exports = {
    // Web Views
    getHomePage,
    getDetailProduk,
    getJualPage,
    postJualProduk,
    getEditPage,
    postUpdateProduk,
    postDeleteProduk,
    postToggleStok,
    // REST API Endpoints
    getStatusAPI,
    getProdukAPI,
    getDetailProdukAPI,
    createProdukAPI,
    updateProdukAPI,
    deleteProdukAPI
};
