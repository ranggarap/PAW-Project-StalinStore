// Data user contoh untuk unit test & integration test autentikasi.
module.exports = {
    adminUser: {
        id: 1,
        nama: 'Budi Hartono',
        email: 'user@stalinstore.com',
        password: 'password123',
        no_hp: '0812-3456-7890',
        lokasi: 'Sleman, D.I. Yogyakarta',
        bio: 'Kolektor dan penjual hardware komputer bekas & baru terpercaya.',
        avatar: 'https://example.com/avatar.jpg',
        bergabung: 'Januari 2024'
    },

    invalidCredentials: {
        email: 'user@stalinstore.com',
        password: 'password-salah'
    },

    newUser: {
        nama: 'Siti Pembeli',
        email: 'siti@stalinstore.com',
        password: 'rahasia123',
        no_hp: '0813-1111-2222',
        lokasi: 'Bantul, D.I. Yogyakarta'
    }
};
