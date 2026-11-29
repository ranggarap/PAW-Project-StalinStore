// UNIT TEST: utility formatRupiah, formatDate, dan formatTanggalLokal
import { createRequire } from 'node:module';

const nodeRequire = createRequire(import.meta.url);
const { formatRupiah, formatDate, formatTanggalLokal } = nodeRequire('../../../utils/formatter.js');

describe('utils/formatter', () => {
    describe('formatRupiah', () => {
        it('memformat harga besar ke format Rupiah Indonesia', () => {
            const result = formatRupiah(21500000);
            expect(result).toContain('Rp');
            expect(result).toContain('21.500.000');
        });

        it('memformat nilai kecil tanpa desimal', () => {
            expect(formatRupiah(1500)).toContain('1.500');
            expect(formatRupiah(0)).toContain('0');
        });

        it('mengembalikan Rp 0 untuk input bukan angka (kondisi error)', () => {
            expect(formatRupiah('bukan-angka')).toContain('0');
            expect(formatRupiah(undefined)).toContain('0');
        });
    });

    describe('formatDate', () => {
        it('menghasilkan timestamp ISO yang valid', () => {
            const result = formatDate();
            expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
            expect(Number.isNaN(Date.parse(result))).toBe(false);
        });
    });

    describe('formatTanggalLokal', () => {
        it('memformat tanggal valid ke format lokal Indonesia', () => {
            const result = formatTanggalLokal('2026-11-29');
            expect(result).toContain('2026');
            expect(result).toContain('Nov');
        });

        it('memakai fallback "Hari ini" untuk tanggal tidak valid', () => {
            expect(formatTanggalLokal('tanggal-tidak-valid')).toBe('Hari ini');
        });
    });
});
