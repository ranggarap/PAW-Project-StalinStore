// UNIT TEST: konfigurasi Gemini & logika pengecekan API key
import { createRequire } from 'node:module';

const nodeRequire = createRequire(import.meta.url);
const geminiConfig = nodeRequire('../../../config/gemini.js');

describe('config/gemini', () => {
    const originalKey = geminiConfig.apiKey;

    afterEach(() => {
        geminiConfig.apiKey = originalKey;
    });

    it('menyediakan nilai konfigurasi default', () => {
        expect(geminiConfig.model).toBeTruthy();
        expect(geminiConfig.timeoutMs).toBeGreaterThan(0);
        expect(geminiConfig.maxInputLength).toBe(500);
        expect(geminiConfig.adminWhatsApp).toBeTruthy();
        expect(geminiConfig.adminName).toBeTruthy();
    });

    it('isConfigured bernilai false untuk API key kosong/pendek/placeholder', () => {
        geminiConfig.apiKey = '';
        expect(geminiConfig.isConfigured).toBe(false);

        geminiConfig.apiKey = 'short';
        expect(geminiConfig.isConfigured).toBe(false);

        geminiConfig.apiKey = 'your_gemini_api_key_placeholder';
        expect(geminiConfig.isConfigured).toBe(false);
    });

    it('isConfigured bernilai true untuk API key yang valid', () => {
        geminiConfig.apiKey = 'AIzaSyDUMMYKEY1234567890abcdef';
        expect(geminiConfig.isConfigured).toBe(true);
    });
});
