/**
 * Memformat angka menjadi format mata uang Rupiah (contoh: Rp 15.000.000).
 * @param {number|string} number - Nilai angka yang akan diformat.
 * @returns {string} String mata uang Rupiah.
 */
const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(Number(number) || 0);
};

/**
 * Memformat waktu saat ini ke format ISO string (untuk Middleware & API).
 * @returns {string} Timestamp ISO-8601.
 */
const formatDate = () => {
    return new Date().toISOString();
};

/**
 * Format tanggal lokal ramah pengguna (contoh: 01 Nov 2026).
 * @param {Date|string} [date=new Date()] - Tanggal yang akan diformat.
 * @returns {string} Tanggal lokal berformat singkat.
 */
const formatTanggalLokal = (date = new Date()) => {
    try {
        return new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        }).format(new Date(date));
    } catch {
        return "Hari ini";
    }
};

/**
 * Format baris data user dari database menjadi objek user siap pakai.
 * @param {Object|null} row - Baris users dari PostgreSQL.
 * @returns {Object|null} Objek user atau null bila baris kosong.
 */
const formatUserRow = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        nama: row.nama,
        email: row.email,
        password: row.password,
        no_hp: row.no_hp || "0812-0000-0000",
        lokasi: row.lokasi || "Sleman, D.I. Yogyakarta",
        bio: row.bio || "Pengguna aktif marketplace Stalin Store.",
        avatar: row.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(row.nama)}`,
        bergabung: row.bergabung || "November 2026",
        created_at: row.created_at
    };
};

/**
 * Memformat baris SQL PostgreSQL menjadi objek produk.
 * @param {Object|null} row - Baris produk dari PostgreSQL.
 * @returns {Object|null} Objek produk atau null bila baris kosong.
 */
const formatProdukRow = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        nama: row.nama,
        kategori: row.kategori,
        harga: Number(row.harga),
        stok: Boolean(row.stok),
        gambar: row.gambar || "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80",
        lokasi: row.lokasi || "Sleman, D.I. Yogyakarta",
        waktu_post: row.waktu_post || "Hari ini",
        kondisi: row.kondisi || "Bekas",
        deskripsi: row.deskripsi || "Kondisi hardware terawat dan siap pakai.",
        penjual: {
            id: row.penjual_id || 1,
            nama: row.penjual_nama || "Budi Hartono",
            no_hp: row.penjual_nohp || "0812-3456-7890",
            lokasi: row.penjual_lokasi || row.lokasi || "Sleman, D.I. Yogyakarta"
        },
        created_at: row.created_at,
        updated_at: row.updated_at
    };
};

module.exports = {
    formatRupiah,
    formatDate,
    formatTanggalLokal,
    formatUserRow,
    formatProdukRow
};
