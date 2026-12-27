const userModel = require('../models/userModel');
const produkModel = require('../models/produkModel');
const { formatRupiah } = require('../utils/formatter');
const { validateRegisterInput, validateProfileInput, sanitizeText } = require('../utils/validator');
const telegramNotification = require('../services/telegramNotification.service');

// ==========================================
// HALAMAN LOGIN
// Menampilkan halaman login jika pengguna belum login
// Jika sudah login, dialihkan ke halaman profil
// ==========================================
const getLoginPage = (req, res) => {
    if (req.session.user) {
        return res.redirect('/profile');
    }

    const redirectUrl = req.query.redirect || '/';

    res.render('login', {
        title: 'Login Akun - Stalin Store',
        redirectUrl,
        error: null
    });
};

/**
 * Memproses login pengguna: validasi kredensial melalui userModel,
 * menyimpan data pengguna ke session, lalu mengarahkan ke halaman tujuan.
 * @param {import('express').Request} req - Request Express (body: email, password, redirectUrl).
 * @param {import('express').Response} res - Response Express.
 * @returns {Promise<void>}
 */
const postLogin = async (req, res) => {
    try {
        const email = sanitizeText(req.body.email).toLowerCase();
        const password = String(req.body.password || '');
        const redirectUrl = req.body.redirectUrl || '/profile';

        // Validasi: email dan password wajib diisi
        if (!email || !password) {
            return res.status(400).render('login', {
                title: 'Login Akun - Stalin Store',
                redirectUrl,
                error: 'Email dan password wajib diisi.'
            });
        }

        // Cari user berdasarkan email (case-insensitive)
        const user = await userModel.findByEmail(email);

        // Validasi: user tidak ditemukan atau password salah
        if (!user || user.password !== password) {
            return res.status(200).render('login', {
                title: 'Login Akun - Stalin Store',
                redirectUrl,
                error: 'Email atau password yang Anda masukkan salah.'
            });
        }

        // Set user di session
        req.session.user = {
            id: user.id,
            nama: user.nama,
            email: user.email,
            no_hp: user.no_hp,
            lokasi: user.lokasi,
            bio: user.bio,
            avatar: user.avatar,
            bergabung: user.bergabung
        };

        // Set flash message sukses
        req.session.flash = {
            type: 'success',
            message: `Selamat datang kembali, ${user.nama}!`
        };

        // Redirect ke halaman tujuan (atau default ke '/')
        res.redirect(redirectUrl);
    } catch (err) {
        console.error('Error postLogin:', err);
        res.status(500).render('login', {
            title: 'Login Akun - Stalin Store',
            redirectUrl: '/profile',
            error: 'Terjadi kesalahan sistem saat proses login.'
        });
    }
};

// ==========================================
// HALAMAN PENDAFTARAN AKUN
// Menampilkan halaman pendaftaran jika pengguna belum login
// ==========================================
const getRegisterPage = (req, res) => {
    if (req.session.user) {
        return res.redirect('/profile');
    }

    res.render('register', {
        title: 'Daftar Akun Baru - Stalin Store',
        error: null
    });
};

/**
 * Memproses pendaftaran akun baru: validasi input, cek email duplikat,
 * membuat user, mengirim notifikasi Telegram, dan otomatis login.
 * @param {import('express').Request} req - Request Express (body: nama, email, password, no_hp, lokasi).
 * @param {import('express').Response} res - Response Express.
 * @returns {Promise<void>}
 */
const postRegister = async (req, res) => {
    try {
        // Validasi input registrasi
        const validation = validateRegisterInput(req.body);
        if (!validation.ok) {
            return res.status(400).render('register', {
                title: 'Daftar Akun Baru - Stalin Store',
                error: validation.errors.join(' ')
            });
        }

        const { nama, email, password, no_hp, lokasi } = validation.data;

        // Cek apakah email sudah terdaftar
        const existingUser = await userModel.findByEmail(email);
        if (existingUser) {
            return res.status(200).render('register', {
                title: 'Daftar Akun Baru - Stalin Store',
                error: 'Email ini sudah terdaftar. Silakan gunakan email lain atau login langsung.'
            });
        }

        // Buat user baru
        const newUser = await userModel.createUser({
            nama,
            email,
            password,
            no_hp,
            lokasi
        });

        // Kirim notifikasi Telegram tentang user baru (tanpa password)
        await telegramNotification.notifyNewUser(newUser);

        // Otomatis login setelah pendaftaran
        req.session.user = newUser;
        req.session.flash = {
            type: 'success',
            message: 'Akun berhasil dibuat! Selamat datang di Stalin Store.'
        };

        res.redirect('/profile');
    } catch (err) {
        console.error('Error postRegister:', err);
        res.status(500).render('register', {
            title: 'Daftar Akun Baru - Stalin Store',
            error: 'Terjadi kesalahan sistem saat proses registrasi.'
        });
    }
};

// ==========================================
// PROSES LOGOUT
// Hancurkan session user dan redirect ke halaman utama
// ==========================================
const getLogout = (req, res) => {
    req.session.destroy();
    res.redirect('/');
};

// ==========================================
// HALAMAN PROFIL AKUN SAYA
// Mengambil data user dari session
// Ambil produk yang dibuat oleh user
// Render halaman profil dengan formatRupiah helper
// ==========================================
const getProfilePage = async (req, res) => {
    try {
        const currentUser = req.session.user;
        const userAds = await produkModel.getByUserId(currentUser.id);

        res.render('profile', {
            title: `Profil Saya - ${currentUser.nama}`,
            profileUser: currentUser,
            userAds,
            formatRupiah,
            message: null,
            error: null
        });
    } catch (err) {
        console.error('Error getProfilePage:', err);
        res.redirect('/');
    }
};

/**
 * Memperbarui profil pengguna yang sedang login beserta session-nya.
 * @param {import('express').Request} req - Request Express (body: nama, no_hp, lokasi, bio).
 * @param {import('express').Response} res - Response Express.
 * @returns {Promise<void>}
 */
const postUpdateProfile = async (req, res) => {
    try {
        const currentUser = req.session.user;
        const validation = validateProfileInput(req.body);
        if (!validation.ok) {
            const userAds = await produkModel.getByUserId(currentUser.id);
            return res.status(400).render('profile', {
                title: `Profil Saya - ${currentUser.nama}`,
                profileUser: currentUser,
                userAds,
                formatRupiah,
                message: null,
                error: validation.errors.join(' ')
            });
        }

        // Update profil user di database
        const updated = await userModel.updateProfile(currentUser.id, validation.data);
        if (updated) {
            req.session.user = updated;
        }

        const userAds = await produkModel.getByUserId(currentUser.id);
        res.render('profile', {
            title: `Profil Saya - ${(updated || currentUser).nama}`,
            profileUser: updated || currentUser,
            userAds,
            formatRupiah,
            message: 'Profil berhasil diperbarui dengan aman (input tervalidasi & tersanitasi).'
        });
    } catch (err) {
        console.error('Error postUpdateProfile:', err);
        res.redirect('/profile');
    }
};

module.exports = {
    getLoginPage,
    postLogin,
    getRegisterPage,
    postRegister,
    getLogout,
    getProfilePage,
    postUpdateProfile
};
