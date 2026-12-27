// INTEGRATION TEST: endpoint monitoring, X-Request-Id, dan metrics (Week 15)
import request from 'supertest';
import app from '../../app.js';

describe('Integration: Monitoring & Metrik', () => {
    it('GET /health mengembalikan status ok dan header X-Request-Id', async () => {
        const res = await request(app).get('/health');

        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
        expect(res.body.service).toBe('stalin-store');
        expect(typeof res.body.uptimeSeconds).toBe('number');
        expect(res.headers['x-request-id']).toMatch(/^req-[a-f0-9]+$/);
    });

    it('meneruskan X-Request-Id dari klien bila formatnya valid', async () => {
        const customId = 'req-test-12345';
        const res = await request(app).get('/health').set('X-Request-Id', customId);

        expect(res.status).toBe(200);
        expect(res.headers['x-request-id']).toBe(customId);
        expect(res.body.requestId).toBe(customId);
    });

    it('GET /ready melaporkan kesiapan aplikasi dan status database', async () => {
        const res = await request(app).get('/ready');

        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ready');
        expect(['up', 'fallback']).toContain(res.body.checks.database.status);
        expect(res.body.checks.database.mode).toBeTruthy();
    });

    it('GET /api/metrics menampilkan ringkasan metrik performa', async () => {
        await request(app).get('/health');

        const res = await request(app).get('/api/metrics');

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        const data = res.body.data;
        expect(data.totalRequests).toBeGreaterThanOrEqual(1);
        expect(typeof data.error5xx).toBe('number');
        expect(typeof data.latencyMs.p50).toBe('number');
        expect(typeof data.latencyMs.p95).toBe('number');
        expect(typeof data.latencyMs.p99).toBe('number');
        expect(typeof data.rps).toBe('number');
        expect(data.memoryUsage).toBeTruthy();
        expect(data.statusCodes).toBeTruthy();
        expect(data.timestamp).toBeTruthy();
    });

    it('endpoint API yang tidak ada mengembalikan 404 berformat JSON', async () => {
        const res = await request(app).get('/api/tidak-ada');

        expect(res.status).toBe(404);
        expect(res.body.sukses).toBe(false);
        expect(res.headers['x-request-id']).toBeTruthy();
    });

    it('halaman web yang tidak ada mengembalikan 404', async () => {
        const res = await request(app).get('/halaman-tidak-ada');

        expect(res.status).toBe(404);
        expect(res.text).toContain('tidak ditemukan');
    });
});
