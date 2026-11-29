// Data produk contoh untuk unit test (mirror data seed aplikasi).
module.exports = {
    products: [
        {
            id: 1,
            nama: 'Laptop ASUS ROG Strix SCAR 15 Core i9 RTX 3070Ti',
            kategori: 'Laptop',
            harga: 21500000,
            stok: true,
            gambar: 'https://example.com/rog.jpg',
            lokasi: 'Sleman, D.I. Yogyakarta',
            waktu_post: 'Hari ini',
            kondisi: 'Bekas',
            deskripsi: 'Kondisi mulus 98%, fullset original box.',
            penjual: { id: 1, nama: 'Budi Hartono', no_hp: '0812-3456-7890', lokasi: 'Sleman, D.I. Yogyakarta' }
        },
        {
            id: 2,
            nama: 'VGA Card NVIDIA GeForce RTX 4070 Ti Super 16GB GDDR6X',
            kategori: 'Komponen PC',
            harga: 14850000,
            stok: true,
            gambar: 'https://example.com/vga.jpg',
            lokasi: 'Depok, Sleman',
            waktu_post: 'Kemarin',
            kondisi: 'Baru',
            deskripsi: 'BNIB garansi resmi 3 tahun.',
            penjual: { id: 1, nama: 'Stalin Official Store', no_hp: '0811-2233-4455', lokasi: 'Depok, Sleman' }
        },
        {
            id: 3,
            nama: 'PC Gaming Fullset Core i5 Gen 12 + RTX 3060 12GB',
            kategori: 'Komputer',
            harga: 11200000,
            stok: false,
            gambar: 'https://example.com/pc.jpg',
            lokasi: 'Kota Yogyakarta',
            waktu_post: '3 hari yang lalu',
            kondisi: 'Bekas',
            deskripsi: 'Spek lengkap siap pakai.',
            penjual: { id: 1, nama: 'Budi Hartono', no_hp: '0812-3456-7890', lokasi: 'Kota Yogyakarta' }
        },
        {
            id: 4,
            nama: 'RAM Corsair Vengeance RGB PRO 32GB DDR4 3600MHz',
            kategori: 'Komponen PC',
            harga: 1450000,
            stok: true,
            gambar: 'https://example.com/ram.jpg',
            lokasi: 'Bantul, D.I. Yogyakarta',
            waktu_post: 'Hari ini',
            kondisi: 'Bekas',
            deskripsi: 'MemTest86 100% pass.',
            penjual: { id: 1, nama: 'Dian Komputer', no_hp: '0877-9988-1122', lokasi: 'Bantul, D.I. Yogyakarta' }
        },
        {
            id: 5,
            nama: 'Monitor Gaming Xiaomi Curved 34 Inch WQHD 144Hz FreeSync',
            kategori: 'Monitor',
            harga: 4650000,
            stok: true,
            gambar: 'https://example.com/monitor.jpg',
            lokasi: 'Sleman, D.I. Yogyakarta',
            waktu_post: '2 hari yang lalu',
            kondisi: 'Baru',
            deskripsi: '3440x1440 WQHD, no dead pixel.',
            penjual: { id: 1, nama: 'Stalin Official Store', no_hp: '0811-2233-4455', lokasi: 'Sleman, D.I. Yogyakarta' }
        },
        {
            id: 6,
            nama: 'Keyboard Mechanical Keychron K2 Wireless RGB Gateron Brown',
            kategori: 'Aksesoris Gaming',
            harga: 1100000,
            stok: true,
            gambar: 'https://example.com/keyboard.jpg',
            lokasi: 'Kota Yogyakarta',
            waktu_post: 'Hari ini',
            kondisi: 'Bekas',
            deskripsi: 'Bluetooth 5.1, baterai 4000mAh.',
            penjual: { id: 1, nama: 'Budi Hartono', no_hp: '0812-3456-7890', lokasi: 'Kota Yogyakarta' }
        },
        {
            id: 7,
            nama: 'Processor AMD Ryzen 7 7800X3D Box Garansi Resmi',
            kategori: 'Komponen PC',
            harga: 6450000,
            stok: true,
            gambar: 'https://example.com/cpu.jpg',
            lokasi: 'Mlati, Sleman',
            waktu_post: 'Kemarin',
            kondisi: 'Baru',
            deskripsi: '3D V-Cache teknologi, segel dus aman.',
            penjual: { id: 1, nama: 'Dian Komputer', no_hp: '0877-9988-1122', lokasi: 'Mlati, Sleman' }
        },
        {
            id: 8,
            nama: 'Mouse Gaming Wireless Logitech G Pro X Superlight White',
            kategori: 'Aksesoris Gaming',
            harga: 1250000,
            stok: false,
            gambar: 'https://example.com/mouse.jpg',
            lokasi: 'Sleman, D.I. Yogyakarta',
            waktu_post: '4 hari yang lalu',
            kondisi: 'Bekas',
            deskripsi: 'Sensor HERO 25K, bobot di bawah 63 gram.',
            penjual: { id: 1, nama: 'Budi Hartono', no_hp: '0812-3456-7890', lokasi: 'Sleman, D.I. Yogyakarta' }
        }
    ],

    newProduct: {
        nama: 'Webcam Logitech C922 Pro Stream Full HD 1080p',
        kategori: 'Aksesoris Gaming',
        harga: 1250000,
        kondisi: 'Baru',
        lokasi: 'Sleman, D.I. Yogyakarta',
        gambar: 'https://example.com/webcam.jpg',
        deskripsi: 'Webcam kualitas tinggi 60 fps dengan tripod.',
        stok: true
    }
};
