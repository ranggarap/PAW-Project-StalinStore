const telegramService = require('./telegram.service');
const { formatRupiah } = require('../utils/formatter');

function formatWaktu(date = new Date()) {
    try {
        return new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short'
        }).format(new Date(date));
    } catch {
        return String(new Date(date));
    }
}

function safeRupiah(value) {
    return formatRupiah(Number(value) || 0);
}

/**
 * Template pesan notifikasi iklan/produk baru (dipakai bersama oleh web & REST API).
 */
function buildNewProductMessage(produk = {}) {
    const stokTersedia = produk.stok !== false;
    return [
        'IKLAN BARU DIPASANG',
        '',
        `ID Produk   : #${produk.id ?? '-'}`,
        `Nama Produk : ${produk.nama || '-'}`,
        `Kategori    : ${produk.kategori || '-'}`,
        `Harga       : ${safeRupiah(produk.harga)}`,
        `Kondisi     : ${produk.kondisi || '-'}`,
        `Lokasi      : ${produk.lokasi || '-'}`,
        `Penjual     : ${(produk.penjual && produk.penjual.nama) || '-'}`,
        `Status Stok : ${stokTersedia ? 'TERSEDIA' : 'TERJUAL / HABIS'}`,
        '',
        `Status Proses : Berhasil disimpan ke aplikasi`,
        `Waktu         : ${formatWaktu()}`
    ].join('\n');
}

/**
 * Template pesan perubahan status stok (tersedia <-> terjual).
 */
function buildStockChangedMessage(produk = {}) {
    const stokTersedia = produk.stok !== false;
    return [
        'STATUS STOK PRODUK DIPERBARUI',
        '',
        `ID Produk   : #${produk.id ?? '-'}`,
        `Nama Produk : ${produk.nama || '-'}`,
        `Kategori    : ${produk.kategori || '-'}`,
        `Harga       : ${safeRupiah(produk.harga)}`,
        `Status Baru : ${stokTersedia ? 'TERSEDIA' : 'TERJUAL / HABIS'}`,
        '',
        `Status Proses : Berhasil diperbarui di aplikasi`,
        `Waktu         : ${formatWaktu()}`
    ].join('\n');
}

/**
 * Template pesan pendaftaran pengguna baru. Password tidak pernah disertakan.
 */
function buildNewUserMessage(user = {}) {
    return [
        'PENGGUNA BARU TERDAFTAR',
        '',
        `ID Pengguna : #${user.id ?? '-'}`,
        `Nama        : ${user.nama || '-'}`,
        `Email       : ${user.email || '-'}`,
        `No. HP      : ${user.no_hp || '-'}`,
        `Lokasi      : ${user.lokasi || '-'}`,
        '',
        `Status Proses : Akun berhasil dibuat`,
        `Waktu         : ${formatWaktu()}`
    ].join('\n');
}

async function notifyNewProduct(produk) {
    try {
        return await telegramService.notifyAdmin(buildNewProductMessage(produk));
    } catch (err) {
        console.error('[TELEGRAM] Gagal menyiapkan notifikasi produk baru:', telegramService.sanitizeError(err));
        return { ok: false, error: telegramService.sanitizeError(err) };
    }
}

async function notifyStockChanged(produk) {
    try {
        return await telegramService.notifyAdmin(buildStockChangedMessage(produk));
    } catch (err) {
        console.error('[TELEGRAM] Gagal menyiapkan notifikasi perubahan stok:', telegramService.sanitizeError(err));
        return { ok: false, error: telegramService.sanitizeError(err) };
    }
}

async function notifyNewUser(user) {
    try {
        return await telegramService.notifyAdmin(buildNewUserMessage(user));
    } catch (err) {
        console.error('[TELEGRAM] Gagal menyiapkan notifikasi pengguna baru:', telegramService.sanitizeError(err));
        return { ok: false, error: telegramService.sanitizeError(err) };
    }
}

module.exports = {
    formatWaktu,
    buildNewProductMessage,
    buildStockChangedMessage,
    buildNewUserMessage,
    notifyNewProduct,
    notifyStockChanged,
    notifyNewUser
};
