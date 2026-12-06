const request = require('supertest');
process.env.NODE_ENV = 'test';
const app = require('../app');

async function main() {
  const results = {};

  // 1. Server-side validation - huge number
  let r = await request(app).post('/api/produk').send({
    nama: 'Test Produk', kategori: 'Laptop', harga: 999999999999999, kondisi: 'Baru', lokasi: 'Sleman', deskripsi: 'tes'
  });
  results.hugeNumber = { status: r.status, body: r.body };

  // 2. Missing required field (nama missing)
  r = await request(app).post('/api/produk').send({
    kategori: 'Laptop', harga: 1000000, kondisi: 'Baru'
  });
  results.missingName = { status: r.status, body: r.body };

  // 3. Wrong type for harga
  r = await request(app).post('/api/produk').send({
    nama: 'Produk Tes', kategori: 'Laptop', harga: 'abc', kondisi: 'Baru'
  });
  results.wrongType = { status: r.status, body: r.body };

  // 4. Empty/whitespace name + sanitization
  r = await request(app).post('/api/produk').send({
    nama: '   ', kategori: 'Laptop', harga: 1000000, kondisi: 'Baru'
  });
  results.emptySpacesName = { status: r.status, body: r.body };

  // 5. Sanitization - spaces around and HTML tag
  r = await request(app).post('/api/produk').send({
    nama: '  Rizki Ramadan  ', kategori: 'Laptop', harga: 1500000, kondisi: 'Baru', lokasi: '  Sleman  ', deskripsi: '<b>tes</b> deskripsi'
  });
  results.sanitized = { status: r.status, body: { sukses: r.body.sukses, nama: r.body.data?.nama, lokasi: r.body.data?.lokasi, deskripsi: r.body.data?.deskripsi, harga: r.body.data?.harga } };

  // 6. SQL injection on search (API)
  r = await request(app).get("/api/produk").query({ q: "' OR '1'='1" });
  results.sqli = { status: r.status, total: r.body.total, sampleNames: (r.body.data||[]).slice(0,3).map(p=>p.nama) };

  // 7. SQL injection on web search
  r = await request(app).get("/").query({ q: "' OR '1'='1" });
  results.sqliWeb = { status: r.status, containsAllProductsLeak: (r.text.match(/class="product-card|produk-card|detail-produk/g)||[]).length, bodyLength: r.text.length };

  // 8. XSS in chat
  r = await request(app).post('/api/chat').send({ message: "<script>alert('XSS dari ' + document.cookie)</script>" });
  results.xssChat = { status: r.status, body: r.body };

  // 9. Register validation (bad email, short password, spaces-only name)
  r = await request(app).post('/register').type('form').send({ nama: '   ', email: 'bukan-email', password: '123', no_hp: 'abc', lokasi: 'Jogja' });
  results.registerInvalid = { status: r.status, hasError: r.text.includes('wajib diisi') || r.text.includes('Format email') || r.text.includes('Password minimal') };

  // 10. Valid register with spaced name (sanitization) 
  r = await request(app).post('/register').type('form').send({ nama: '  Rizki   Ramadan  ', email: 'rizki.test@example.com', password: 'password123', no_hp: '081234567890', lokasi: '  Sleman  ' });
  results.registerSanitized = { status: r.status, redirected: r.headers.location };

  console.log(JSON.stringify(results, null, 2));
}
main().catch(e => { console.error(e); process.exit(1); });

