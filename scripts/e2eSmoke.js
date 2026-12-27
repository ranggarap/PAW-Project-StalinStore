/**
 * Skrip End-to-End smoke test terhadap server aplikasi yang benar-benar berjalan.
 * Menjalankan skenario berhasil dan gagal melalui HTTP.
 * Pemakaian: npm run test:e2e (pastikan server sudah berjalan).
 */
const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:4000';

/**
 * Menghitung hasil pemeriksaan sederhana.
 * @param {string} name - Nama skenario.
 * @param {boolean} pass - Status lulus.
 * @param {string} detail - Detail hasil.
 * @returns {boolean} Status lulus.
 */
function report(name, pass, detail) {
    console.log(`${pass ? 'PASS' : 'FAIL'} | ${name} | ${detail}`);
    return pass;
}

/**
 * Menjalankan seluruh skenario E2E.
 * @returns {Promise<number>} Exit code (0 sukses, 1 gagal).
 */
async function run() {
    let lulus = true;

    const health = await fetch(`${BASE_URL}/health`);
    const healthBody = await health.json();
    lulus = report('GET /health', health.status === 200 && healthBody.status === 'ok' && Boolean(health.headers.get('x-request-id')), `status=${health.status}`) && lulus;

    const home = await fetch(`${BASE_URL}/`);
    const homeText = await home.text();
    lulus = report('GET / (halaman utama)', home.status === 200 && homeText.includes('Stalin Store'), `status=${home.status}`) && lulus;

    const produk = await fetch(`${BASE_URL}/api/produk`);
    const produkBody = await produk.json();
    lulus = report('GET /api/produk', produk.status === 200 && produkBody.sukses === true && Array.isArray(produkBody.data), `status=${produk.status} total=${produkBody.total}`) && lulus;

    const produkNotFound = await fetch(`${BASE_URL}/api/produk/999999`);
    const produkNotFoundBody = await produkNotFound.json();
    lulus = report('GET /api/produk/999999 (gagal 404)', produkNotFound.status === 404 && produkNotFoundBody.sukses === false, `status=${produkNotFound.status}`) && lulus;

    const loginProtected = await fetch(`${BASE_URL}/jual`, { redirect: 'manual' });
    lulus = report('GET /jual tanpa login (redirect)', loginProtected.status === 302 && (loginProtected.headers.get('location') || '').includes('/login'), `status=${loginProtected.status}`) && lulus;

    const chatEmpty = await fetch(`${BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: '' })
    });
    const chatEmptyBody = await chatEmpty.json();
    lulus = report('POST /api/chat pesan kosong (gagal 400)', chatEmpty.status === 400 && chatEmptyBody.success === false, `status=${chatEmpty.status}`) && lulus;

    const chatOk = await fetch(`${BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Apakah ada laptop yang tersedia?' })
    });
    const chatOkBody = await chatOk.json();
    lulus = report('POST /api/chat pertanyaan valid (sukses 200)', chatOk.status === 200 && chatOkBody.success === true && typeof chatOkBody.data?.reply === 'string', `status=${chatOk.status}`) && lulus;

    console.log(lulus ? '\nSEMUA SKENARIO E2E LULUS' : '\nADA SKENARIO E2E GAGAL');
    return lulus ? 0 : 1;
}

run()
    .then((code) => process.exit(code))
    .catch((err) => {
        console.error('E2E ERROR:', err.message);
        process.exit(1);
    });
