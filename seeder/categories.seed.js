// Seed data untuk kategori produk
// Dibuat manual karena proyek tidak menggunakan Sequelize auto-seeder

const categories = [
    { nama: 'Elektronik', deskripsi: 'Alat elektronik dan aksesoris' },
    { nama: 'Fashion', deskripsi: 'Pakaian dan aksesoris fashion' },
    { nama: 'Rumah Tangga', deskripsi: 'Barang rumah tangga dan decor' },
    { nama: 'Makanan', deskripsi: 'Makanan dan minuman' },
    { nama: 'Otomotif', deskripsi: 'Peralatan dan aksesoris otomotif' }
];

module.exports = categories;