// UNIT TEST: service Gemini (guardrail, grounding katalog, kartu produk, fallback, API)
import { createRequire } from 'node:module';
import fixture from '../../fixtures/products.js';

// Aplikasi menggunakan CommonJS: ambil modul melalui require asli Node agar
// spy/mock diterapkan pada instance yang sama dengan yang dipakai service.
const nodeRequire = createRequire(import.meta.url);
const geminiService = nodeRequire('../../../services/gemini.service.js');
const geminiConfig = nodeRequire('../../../config/gemini.js');
const produkModel = nodeRequire('../../../models/produkModel.js');

const { products } = fixture;

describe('services/gemini.service', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    describe('buildCatalogContext', () => {
        it('menyusun konteks katalog dari database beserta status stok', async () => {
            vi.spyOn(produkModel, 'getAll').mockResolvedValue(products);

            const context = await geminiService.buildCatalogContext();

            expect(context).toContain('DAFTAR INVENTARIS PRODUK HARDWARE STALIN STORE');
            expect(context).toContain(products[0].nama);
            expect(context).toContain('HABIS (Stok 0)');
            expect(context).toContain(geminiConfig.adminWhatsApp);
            expect(produkModel.getAll).toHaveBeenCalledTimes(1);
        });
    });

    describe('buildSystemInstruction', () => {
        it('memasukkan konteks katalog dan aturan guardrail ke system instruction', () => {
            const instruction = geminiService.buildSystemInstruction('KONTEKS-HALO');

            expect(instruction).toContain('Stalin Store AI Assistant');
            expect(instruction).toContain('KONTEKS-HALO');
            expect(instruction).toContain('TOLAK PERTANYAAN DI LUAR KONTEKS');
            expect(instruction).toContain('TAWAR-MENAWAR');
            expect(instruction).toContain('[PRODUCT_CARD: id]');
        });
    });

    describe('extractProductCards', () => {
        it('membersihkan tag kartu dan mengumpulkan produk unik sesuai ID', () => {
            const text = 'Rekomendasi: [PRODUCT_CARD: 1] dan [PRODUCT_CARD: 6], plus duplikat [PRODUCT_CARD:1]';
            const { cleanReply, referencedProducts } = geminiService.extractProductCards(text, products);

            expect(cleanReply).not.toContain('PRODUCT_CARD');
            expect(cleanReply).toContain('Rekomendasi');
            expect(referencedProducts.map((p) => p.id)).toEqual([1, 6]);
        });

        it('mengembalikan array kosong bila tidak ada tag kartu', () => {
            const result = geminiService.extractProductCards('Balasan tanpa kartu.', products);
            expect(result.referencedProducts).toEqual([]);
            expect(result.cleanReply).toBe('Balasan tanpa kartu.');
        });
    });

    describe('runIntelligentFallback', () => {
        it('memberikan substitusi produk saat mouse stoknya habis (US-02)', () => {
            const result = geminiService.runIntelligentFallback('Saya cari mouse superlight, apakah ada stok?', products);

            expect(result.source).toBe('fallback_substitution');
            expect(result.reply.toLowerCase()).toContain('habis');
            expect(result.products.map((p) => p.id)).toContain(8);
            expect(result.products.map((p) => p.id)).toContain(6);
        });

        it('menyusun panduan rakit PC sesuai budget (US-03)', () => {
            const result = geminiService.runIntelligentFallback('Panduan rakit pc budget 10 juta', products);

            expect(result.source).toBe('fallback_pc_builder');
            expect(result.reply).toContain('Processor');
            expect(result.reply).toContain('Memory RAM');
            expect(result.products).toHaveLength(3);
        });

        it('menjawab pertanyaan laptop dan VGA dari katalog', () => {
            const laptop = geminiService.runIntelligentFallback('Ada rekomendasi laptop?', products);
            expect(laptop.source).toBe('fallback_catalog');
            expect(laptop.products[0].id).toBe(1);

            const vga = geminiService.runIntelligentFallback('Bagaimana VGA RTX 4070?', products);
            expect(vga.products[0].id).toBe(2);
        });

        it('menampilkan daftar produk yang tersedia untuk pertanyaan katalog/stok', () => {
            const result = geminiService.runIntelligentFallback('Produk apa saja yang ada?', products);

            expect(result.source).toBe('fallback_catalog');
            expect(result.products.every((p) => p.stok === true)).toBe(true);
            expect(result.products.length).toBeLessThanOrEqual(4);
        });

        it('memberi sapaan cepat untuk pesan singkat', () => {
            const result = geminiService.runIntelligentFallback('halo', products);
            expect(result.source).toBe('fallback_greeting');
            expect(result.reply).toContain('Stalin Store AI Assistant');
        });

        it('memberi jawaban umum dengan kontak admin untuk pertanyaan lain', () => {
            const result = geminiService.runIntelligentFallback('Bagaimana cara perawatan komputer saya?', products);
            expect(result.source).toBe('fallback_general');
            expect(result.reply).toContain(geminiConfig.adminName);
        });
    });

    describe('generateResponse', () => {
        beforeEach(() => {
            vi.spyOn(geminiConfig, 'isConfigured', 'get').mockReturnValue(false);
        });

        it('memblokir pertanyaan di luar konteks sebelum mengakses database', async () => {
            const getAllSpy = vi.spyOn(produkModel, 'getAll');

            const result = await geminiService.generateResponse('Buatkan saya kode game snake dengan Python');

            expect(result.guardrailBlocked).toBe(true);
            expect(result.reply).toContain('Maaf');
            expect(getAllSpy).not.toHaveBeenCalled();
        });

        it('menolak negosiasi harga sesuai non-goal PRD', async () => {
            const result = await geminiService.generateResponse('Apakah laptop ROG harganya bisa ditawar?');

            expect(result.guardrailBlocked).toBe(false);
            expect(result.reply).toContain('harga pas');
            expect(result.products).toEqual([]);
        });

        it('menggunakan fallback engine ketika API Gemini tidak terkonfigurasi', async () => {
            vi.spyOn(produkModel, 'getAll').mockResolvedValue(products);

            const result = await geminiService.generateResponse('Rekomendasi laptop gaming dong');

            expect(result.source).toBe('fallback_catalog');
            expect(result.reply).toContain('Laptop ASUS ROG');
            expect(result.products).toHaveLength(1);
        });

        it('memakai jawaban Gemini dan mengekstrak kartu produk saat API tersedia', async () => {
            vi.spyOn(geminiConfig, 'isConfigured', 'get').mockReturnValue(true);
            vi.spyOn(produkModel, 'getAll').mockResolvedValue(products);
            vi.spyOn(geminiService, 'callGeminiApi').mockResolvedValue(
                'Berikut laptop yang cocok [PRODUCT_CARD: 1]'
            );

            const result = await geminiService.generateResponse('Rekomendasi laptop');

            expect(result.source).toBe('gemini');
            expect(result.reply).toBe('Berikut laptop yang cocok');
            expect(result.products.map((p) => p.id)).toEqual([1]);
        });

        it('beralih ke fallback saat jawaban Gemini kosong', async () => {
            vi.spyOn(geminiConfig, 'isConfigured', 'get').mockReturnValue(true);
            vi.spyOn(produkModel, 'getAll').mockResolvedValue(products);
            vi.spyOn(geminiService, 'callGeminiApi').mockResolvedValue('   ');
            vi.spyOn(console, 'warn').mockImplementation(() => {});

            const result = await geminiService.generateResponse('Ada laptop?');

            expect(result.source).toBe('fallback_catalog');
            expect(result.reply).toContain('Laptop ASUS ROG');
        });

        it('beralih ke fallback saat panggilan API Gemini gagal', async () => {
            vi.spyOn(geminiConfig, 'isConfigured', 'get').mockReturnValue(true);
            vi.spyOn(produkModel, 'getAll').mockResolvedValue(products);
            vi.spyOn(geminiService, 'callGeminiApi').mockRejectedValue(new Error('network down'));
            vi.spyOn(console, 'warn').mockImplementation(() => {});

            const result = await geminiService.generateResponse('Ada laptop?');

            expect(result.source).toBe('fallback_catalog');
            expect(console.warn).toHaveBeenCalled();
        });
    });

    describe('callGeminiApi', () => {
        const originalKey = geminiConfig.apiKey;

        afterEach(() => {
            geminiConfig.apiKey = originalKey;
        });

        it('mengirim payload ke REST API Gemini dan mengembalikan teks jawaban', async () => {
            geminiConfig.apiKey = 'test-api-key-12345';
            const fetchMock = vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({
                    candidates: [{ content: { parts: [{ text: 'Jawaban dari Gemini' }] } }]
                })
            });
            vi.stubGlobal('fetch', fetchMock);

            const result = await geminiService.callGeminiApi('Halo', 'System instruction');

            expect(result).toBe('Jawaban dari Gemini');
            expect(fetchMock).toHaveBeenCalledTimes(1);
            expect(fetchMock.mock.calls[0][0]).toContain('generativelanguage.googleapis.com');
            expect(fetchMock.mock.calls[0][0]).toContain('test-api-key-12345');
        });

        it('melempar error untuk respons HTTP gagal', async () => {
            vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
                ok: false,
                status: 429,
                text: async () => 'Quota exceeded'
            }));

            await expect(geminiService.callGeminiApi('Halo', 'System'))
                .rejects.toThrow('HTTP 429');
        });

        it('melempar error timeout saat fetch dibatalkan', async () => {
            vi.stubGlobal('fetch', vi.fn().mockRejectedValue(Object.assign(new Error('aborted'), { name: 'AbortError' })));

            await expect(geminiService.callGeminiApi('Halo', 'System'))
                .rejects.toThrow('Timeout');
        });
    });
});
