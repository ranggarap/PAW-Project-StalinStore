// UNIT TEST: utilitas metrik performa (percentile, status, error 5xx, reset)
import { createRequire } from 'node:module';

const nodeRequire = createRequire(import.meta.url);
const metrics = nodeRequire('../../../utils/metrics.js');

describe('utils/metrics', () => {
    beforeEach(() => {
        metrics.resetMetrics();
    });

    it('mencatat total request, status code, dan error 5xx', () => {
        metrics.recordRequest(200, 10);
        metrics.recordRequest(200, 20);
        metrics.recordRequest(404, 30);
        metrics.recordRequest(500, 100);

        const snapshot = metrics.getMetrics();

        expect(snapshot.totalRequests).toBe(4);
        expect(snapshot.statusCodes).toEqual({ 200: 2, 404: 1, 500: 1 });
        expect(snapshot.statusClasses['2xx']).toBe(2);
        expect(snapshot.statusClasses['4xx']).toBe(1);
        expect(snapshot.statusClasses['5xx']).toBe(1);
        expect(snapshot.error5xx).toBe(1);
    });

    it('menghitung p50, p95, p99, dan rata-rata latensi', () => {
        [10, 20, 30, 100].forEach((ms) => metrics.recordRequest(200, ms));

        const { latencyMs } = metrics.getMetrics();

        expect(latencyMs.p50).toBe(20);
        expect(latencyMs.p95).toBe(100);
        expect(latencyMs.p99).toBe(100);
        expect(latencyMs.avg).toBe(40);
        expect(latencyMs.samples).toBe(4);
    });

    it('mengembalikan nol untuk persentil saat belum ada sampel', () => {
        const snapshot = metrics.getMetrics();

        expect(snapshot.totalRequests).toBe(0);
        expect(snapshot.latencyMs.p50).toBe(0);
        expect(snapshot.latencyMs.p95).toBe(0);
        expect(snapshot.latencyMs.p99).toBe(0);
        expect(snapshot.rps).toBe(0);
    });

    it('menyertakan informasi penggunaan memori proses', () => {
        const snapshot = metrics.getMetrics();

        expect(typeof snapshot.memoryUsage.rssBytes).toBe('number');
        expect(snapshot.memoryUsage.rssMB).toBeGreaterThan(0);
        expect(typeof snapshot.memoryUsage.heapUsedMB).toBe('number');
    });

    it('resetMetrics mengosongkan kembali seluruh catatan', () => {
        metrics.recordRequest(500, 50);
        metrics.resetMetrics();

        const snapshot = metrics.getMetrics();

        expect(snapshot.totalRequests).toBe(0);
        expect(snapshot.error5xx).toBe(0);
        expect(snapshot.statusCodes).toEqual({});
    });
});
