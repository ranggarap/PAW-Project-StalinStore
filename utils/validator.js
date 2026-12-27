/**
 * Utilitas validasi & sanitasi input server-side (Week 12 - Security)
 * Semua validasi dilakukan di backend; frontend hanya sebagai UX tambahan.
 */

const ALLOWED_KATEGORI = ['Laptop', 'Komponen PC', 'Komputer', 'Monitor', 'Aksesoris Gaming'];
const ALLOWED_KONDISI = ['Baru', 'Bekas'];

/**
 * Membersihkan teks dari karakter kontrol dan menormalkan spasi berlebih.
 * @param {*} value - Nilai input yang akan disanitasi.
 * @returns {string} Teks bersih yang siap dipakai.
 */
function sanitizeText(value) {
    if (value === undefined || value === null) return '';
    // Trim, hilangkan control chars berbahaya, normalisasi spasi berlebih
    return String(value)
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Menghapus tag HTML dari input setelah sanitasi dasar.
 * @param {*} value - Nilai input yang akan dibersihkan.
 * @returns {string} Teks tanpa tag HTML.
 */
function stripHtmlTags(value) {
    return sanitizeText(value).replace(/<[^>]*>/g, '').trim();
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidHttpUrl(value) {
    if (!value) return true; // opsional
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

/**
 * Memvalidasi dan mengubah input harga menjadi bilangan bulat rupiah.
 * @param {*} value - Nilai harga dari input.
 * @returns {{ok: boolean, value?: number, message?: string}} Hasil validasi harga.
 */
function parseHarga(value) {
    if (value === undefined || value === null || value === '') {
        return { ok: false, message: 'Harga wajib diisi.' };
    }
    const raw = String(value).trim();
    if (!/^-?\d+(\.\d+)?$/.test(raw)) {
        return { ok: false, message: 'Harga harus berupa angka yang valid.' };
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) {
        return { ok: false, message: 'Harga harus berupa angka yang valid.' };
    }
    if (!Number.isInteger(num)) {
        return { ok: false, message: 'Harga harus berupa bilangan bulat (tanpa desimal).' };
    }
    if (num < 1000) {
        return { ok: false, message: 'Harga minimal Rp 1.000.' };
    }
    if (num > 2000000000) {
        return { ok: false, message: 'Harga terlalu besar. Maksimal Rp 2.000.000.000.' };
    }
    return { ok: true, value: num };
}

/**
 * Memvalidasi input produk untuk create/update (web maupun REST API).
 * @param {Object} body - Body request berisi field produk.
 * @param {Object} [options={}] - Opsi validasi.
 * @param {boolean} [options.partial=false] - Jika true, hanya field yang dikirim yang divalidasi.
 * @returns {{ok: boolean, errors: string[], data: Object}} Hasil validasi beserta data bersih.
 */
function validateProdukInput(body, { partial = false } = {}) {
    const errors = [];
    const clean = {};

    const namaRaw = body.nama;
    const hargaRaw = body.harga;
    const kategoriRaw = body.kategori;
    const kondisiRaw = body.kondisi;
    const lokasiRaw = body.lokasi;
    const gambarRaw = body.gambar;
    const deskripsiRaw = body.deskripsi;

    // Nama
    if (!partial || namaRaw !== undefined) {
        const nama = stripHtmlTags(namaRaw);
        if (!nama) {
            errors.push('Nama produk wajib diisi dan tidak boleh kosong.');
        } else if (nama.length < 3) {
            errors.push('Nama produk minimal 3 karakter.');
        } else if (nama.length > 120) {
            errors.push('Nama produk maksimal 120 karakter.');
        } else {
            clean.nama = nama;
        }
    }

    // Harga
    if (!partial || hargaRaw !== undefined) {
        if (hargaRaw === undefined || hargaRaw === null || String(hargaRaw).trim() === '') {
            errors.push('Harga produk wajib diisi dan tidak boleh kosong.');
        } else {
            const hargaResult = parseHarga(hargaRaw);
            if (!hargaResult.ok) {
                errors.push(hargaResult.message);
            } else {
                clean.harga = hargaResult.value;
            }
        }
    }

    // Kategori
    if (!partial || kategoriRaw !== undefined) {
        const kategori = sanitizeText(kategoriRaw);
        if (!kategori) {
            errors.push('Kategori wajib dipilih.');
        } else if (!ALLOWED_KATEGORI.includes(kategori)) {
            errors.push(`Kategori tidak valid. Pilih salah satu: ${ALLOWED_KATEGORI.join(', ')}.`);
        } else {
            clean.kategori = kategori;
        }
    }

    // Kondisi
    if (!partial || kondisiRaw !== undefined) {
        const kondisi = sanitizeText(kondisiRaw);
        if (!kondisi) {
            errors.push('Kondisi wajib dipilih.');
        } else if (!ALLOWED_KONDISI.includes(kondisi)) {
            errors.push('Kondisi tidak valid. Pilih Baru atau Bekas.');
        } else {
            clean.kondisi = kondisi;
        }
    }

    // Lokasi
    if (lokasiRaw !== undefined) {
        const lokasi = stripHtmlTags(lokasiRaw);
        if (lokasi.length > 100) {
            errors.push('Lokasi maksimal 100 karakter.');
        } else {
            clean.lokasi = lokasi;
        }
    } else if (!partial) {
        clean.lokasi = '';
    }

    // Gambar (URL)
    if (gambarRaw !== undefined) {
        const gambar = sanitizeText(gambarRaw);
        if (gambar && !isValidHttpUrl(gambar)) {
            errors.push('URL gambar tidak valid. Gunakan URL http/https.');
        } else if (gambar.length > 500) {
            errors.push('URL gambar terlalu panjang (maks 500 karakter).');
        } else {
            clean.gambar = gambar;
        }
    } else if (!partial) {
        clean.gambar = '';
    }

    // Deskripsi
    if (deskripsiRaw !== undefined) {
        const deskripsi = stripHtmlTags(deskripsiRaw);
        if (deskripsi.length > 2000) {
            errors.push('Deskripsi maksimal 2000 karakter.');
        } else {
            clean.deskripsi = deskripsi;
        }
    } else if (!partial) {
        clean.deskripsi = '';
    }

    return { ok: errors.length === 0, errors, data: clean };
}

/**
 * Memvalidasi input pendaftaran akun pengguna baru.
 * @param {Object} body - Body request registrasi.
 * @returns {{ok: boolean, errors: string[], data: Object}} Hasil validasi beserta data bersih.
 */
function validateRegisterInput(body) {
    const errors = [];
    const clean = {};

    const nama = stripHtmlTags(body.nama);
    const email = sanitizeText(body.email).toLowerCase();
    const password = String(body.password || '');
    const no_hp = sanitizeText(body.no_hp);
    const lokasi = stripHtmlTags(body.lokasi);

    if (!nama) errors.push('Nama lengkap wajib diisi.');
    else if (nama.length < 3) errors.push('Nama lengkap minimal 3 karakter.');
    else if (nama.length > 80) errors.push('Nama lengkap maksimal 80 karakter.');
    else clean.nama = nama;

    if (!email) errors.push('Email wajib diisi.');
    else if (!isValidEmail(email)) errors.push('Format email tidak valid.');
    else if (email.length > 150) errors.push('Email terlalu panjang.');
    else clean.email = email;

    if (!password || !password.trim()) errors.push('Password wajib diisi.');

    if (errors.length > 0 && (!nama || !email || !password || !password.trim())) {
        // keep explicit message for legacy test expectation
        errors.unshift('Mohon isi seluruh field wajib (Nama, Email, dan Password)!');
        // de-duplicate while preserving order
        const seen = new Set();
        const deduped = [];
        for (const e of errors) { if (!seen.has(e)) { seen.add(e); deduped.push(e); } }
        errors.length = 0; errors.push(...deduped);
    }
    else if (password.length < 6) errors.push('Password minimal 6 karakter.');
    else if (password.length > 100) errors.push('Password maksimal 100 karakter.');
    else clean.password = password;

    if (no_hp && !/^[0-9+\-\s()]{8,20}$/.test(no_hp)) {
        errors.push('Nomor HP tidak valid.');
    } else {
        clean.no_hp = no_hp;
    }

    if (lokasi.length > 100) errors.push('Lokasi maksimal 100 karakter.');
    else clean.lokasi = lokasi;

    return { ok: errors.length === 0, errors, data: clean };
}

/**
 * Memvalidasi input pembaruan profil pengguna.
 * @param {Object} body - Body request profil.
 * @returns {{ok: boolean, errors: string[], data: Object}} Hasil validasi beserta data bersih.
 */
function validateProfileInput(body) {
    const errors = [];
    const clean = {};
    const nama = stripHtmlTags(body.nama);
    const no_hp = sanitizeText(body.no_hp);
    const lokasi = stripHtmlTags(body.lokasi);
    const bio = stripHtmlTags(body.bio);

    if (!nama) errors.push('Nama wajib diisi.');
    else if (nama.length < 3) errors.push('Nama minimal 3 karakter.');
    else if (nama.length > 80) errors.push('Nama maksimal 80 karakter.');
    else clean.nama = nama;

    if (no_hp && !/^[0-9+\-\s()]{8,20}$/.test(no_hp)) errors.push('Nomor HP tidak valid.');
    else clean.no_hp = no_hp;

    if (lokasi.length > 100) errors.push('Lokasi maksimal 100 karakter.');
    else clean.lokasi = lokasi;

    if (bio.length > 500) errors.push('Bio maksimal 500 karakter.');
    else clean.bio = bio;

    return { ok: errors.length === 0, errors, data: clean };
}

module.exports = {
    sanitizeText,
    stripHtmlTags,
    isValidEmail,
    isValidHttpUrl,
    parseHarga,
    validateProdukInput,
    validateRegisterInput,
    validateProfileInput,
    ALLOWED_KATEGORI,
    ALLOWED_KONDISI
};
