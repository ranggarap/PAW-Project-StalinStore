// UNIT TEST: controller AI chat dengan mock service Gemini
import { createRequire } from 'node:module';
import fixture from '../../fixtures/products.js';
import { createMockReq, createMockRes } from '../../setup/mockExpress.js';

const nodeRequire = createRequire(import.meta.url);
const chatController = nodeRequire('../../../controllers/chat.controller.js');
const geminiService = nodeRequire('../../../services/gemini.service.js');

const { products } = fixture;

describe('controllers/chat.controller', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('postChatMessage mengembalikan balasan AI dalam format sukses', async () => {
        vi.spyOn(geminiService, 'generateResponse').mockResolvedValue({
            reply: 'Ada laptop gaming untuk Anda.',
            products: [products[0]],
            guardrailBlocked: false,
            source: 'fallback_catalog'
        });
        const res = createMockRes();

        await chatController.postChatMessage(
            createMockReq({ body: { message: 'Ada laptop?' } }), res
        );

        expect(res.statusCode).toBe(200);
        expect(res.payload.success).toBe(true);
        expect(res.payload.data.reply).toContain('laptop');
        expect(res.payload.data.products).toHaveLength(1);
        expect(res.payload.data.source).toBe('fallback_catalog');
        expect(res.payload.data.responseTimeMs).toBeGreaterThanOrEqual(0);
        expect(res.payload.data.timestamp).toBeTruthy();
    });

    it('postChatMessage memakai sanitizedMessage bila tersedia', async () => {
        const spy = vi.spyOn(geminiService, 'generateResponse').mockResolvedValue({ reply: 'Halo', products: [] });
        const res = createMockRes();

        await chatController.postChatMessage(
            createMockReq({ body: { message: 'mentah', sanitizedMessage: 'Bersih' } }), res
        );

        expect(spy).toHaveBeenCalledWith('Bersih');
        expect(res.payload.data.guardrailBlocked).toBe(false);
    });

    it('postChatMessage mengembalikan 500 dengan kontak admin saat service gagal', async () => {
        vi.spyOn(geminiService, 'generateResponse').mockRejectedValue(new Error('AI down'));
        const res = createMockRes();

        await chatController.postChatMessage(createMockReq({ body: { message: 'Halo' } }), res);

        expect(res.statusCode).toBe(500);
        expect(res.payload.success).toBe(false);
        expect(res.payload.details).toBe('AI down');
        expect(res.payload.emergencyContact.whatsapp).toBeTruthy();
    });

    it('getChatPage me-render antarmuka AI Assistant', () => {
        const res = createMockRes();

        chatController.getChatPage(createMockReq(), res);

        expect(res.view).toBe('chat');
        expect(res.viewOptions.title).toContain('Stalin Store AI Assistant');
        expect(res.viewOptions.adminName).toBeTruthy();
        expect(typeof res.viewOptions.formatRupiah).toBe('function');
    });
});
