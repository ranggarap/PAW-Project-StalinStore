// UNIT TEST: controller autentikasi & profil dengan mock model user/produk
import { createRequire } from 'node:module';
import fixture from '../../fixtures/users.js';
import { createMockReq, createMockRes } from '../../setup/mockExpress.js';

const nodeRequire = createRequire(import.meta.url);
const authController = nodeRequire('../../../controllers/authController.js');
const userModel = nodeRequire('../../../models/userModel.js');
const produkModel = nodeRequire('../../../models/produkModel.js');

const { adminUser, invalidCredentials, newUser } = fixture;

describe('controllers/authController', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('halaman login & register', () => {
        it('getLoginPage me-render form login dengan redirectUrl', () => {
            const res = createMockRes();
            authController.getLoginPage(createMockReq({ query: { redirect: '/jual' }, session: {} }), res);

            expect(res.view).toBe('login');
            expect(res.viewOptions.redirectUrl).toBe('/jual');
            expect(res.viewOptions.error).toBeNull();
        });

        it('getLoginPage redirect ke profil bila sudah login', () => {
            const res = createMockRes();
            authController.getLoginPage(createMockReq({ session: { user: adminUser } }), res);

            expect(res.redirectUrl).toBe('/profile');
            expect(res.view).toBeNull();
        });

        it('getRegisterPage me-render form register', () => {
            const res = createMockRes();
            authController.getRegisterPage(createMockReq({ session: {} }), res);

            expect(res.view).toBe('register');
            expect(res.viewOptions.error).toBeNull();
        });

        it('getRegisterPage redirect ke profil bila sudah login', () => {
            const res = createMockRes();
            authController.getRegisterPage(createMockReq({ session: { user: adminUser } }), res);

            expect(res.redirectUrl).toBe('/profile');
        });
    });

    describe('proses login', () => {
        it('postLogin menolak email/password salah', async () => {
            vi.spyOn(userModel, 'findByEmail').mockResolvedValue(adminUser);
            const req = createMockReq({ body: invalidCredentials, session: {} });
            const res = createMockRes();

            await authController.postLogin(req, res);

            expect(res.view).toBe('login');
            expect(res.viewOptions.error).toContain('salah');
            expect(req.session.user).toBeUndefined();
        });

        it('postLogin menolak email yang tidak terdaftar', async () => {
            vi.spyOn(userModel, 'findByEmail').mockResolvedValue(null);
            const res = createMockRes();

            await authController.postLogin(createMockReq({ body: newUser, session: {} }), res);

            expect(res.view).toBe('login');
            expect(res.viewOptions.error).toBeTruthy();
        });

        it('postLogin berhasil menyimpan user ke session dan redirect', async () => {
            vi.spyOn(userModel, 'findByEmail').mockResolvedValue(adminUser);
            const req = createMockReq({
                body: { email: adminUser.email, password: adminUser.password, redirectUrl: '/profile' },
                session: {}
            });
            const res = createMockRes();

            await authController.postLogin(req, res);

            expect(req.session.user.id).toBe(1);
            expect(req.session.flash.type).toBe('success');
            expect(res.redirectUrl).toBe('/profile');
        });

        it('postLogin memakai redirect default /profile', async () => {
            vi.spyOn(userModel, 'findByEmail').mockResolvedValue(adminUser);
            const req = createMockReq({
                body: { email: adminUser.email, password: adminUser.password }, session: {}
            });
            const res = createMockRes();

            await authController.postLogin(req, res);

            expect(res.redirectUrl).toBe('/profile');
        });

        it('postLogin menampilkan error sistem saat model gagal', async () => {
            vi.spyOn(userModel, 'findByEmail').mockRejectedValue(new Error('DB down'));
            const res = createMockRes();

            await authController.postLogin(
                createMockReq({ body: { email: 'x', password: 'y' }, session: {} }), res
            );

            expect(res.view).toBe('login');
            expect(res.viewOptions.error).toContain('kesalahan sistem');
        });
    });

    describe('proses register', () => {
        it('postRegister menolak field wajib kosong', async () => {
            const createSpy = vi.spyOn(userModel, 'createUser');
            const res = createMockRes();

            await authController.postRegister(createMockReq({ body: { nama: '' }, session: {} }), res);

            expect(res.view).toBe('register');
            expect(res.viewOptions.error).toContain('field wajib');
            expect(createSpy).not.toHaveBeenCalled();
        });

        it('postRegister menolak email yang sudah terdaftar', async () => {
            vi.spyOn(userModel, 'findByEmail').mockResolvedValue(adminUser);
            const createSpy = vi.spyOn(userModel, 'createUser');
            const res = createMockRes();

            await authController.postRegister(createMockReq({ body: newUser, session: {} }), res);

            expect(res.viewOptions.error).toContain('sudah terdaftar');
            expect(createSpy).not.toHaveBeenCalled();
        });

        it('postRegister membuat akun baru dan auto-login', async () => {
            vi.spyOn(userModel, 'findByEmail').mockResolvedValue(null);
            const created = { id: 2, ...newUser };
            vi.spyOn(userModel, 'createUser').mockResolvedValue(created);
            const req = createMockReq({ body: newUser, session: {} });
            const res = createMockRes();

            await authController.postRegister(req, res);

            expect(req.session.user).toEqual(created);
            expect(req.session.flash.type).toBe('success');
            expect(res.redirectUrl).toBe('/profile');
        });

        it('postRegister menampilkan error sistem saat model gagal', async () => {
            vi.spyOn(userModel, 'findByEmail').mockRejectedValue(new Error('DB down'));
            const res = createMockRes();

            await authController.postRegister(createMockReq({ body: newUser, session: {} }), res);

            expect(res.viewOptions.error).toContain('kesalahan sistem');
        });
    });

    describe('logout & profil', () => {
        it('getLogout menghancurkan session dan redirect ke beranda', () => {
            const session = { destroy: vi.fn() };
            const res = createMockRes();

            authController.getLogout(createMockReq({ session }), res);

            expect(session.destroy).toHaveBeenCalledTimes(1);
            expect(res.redirectUrl).toBe('/');
        });

        it('getProfilePage me-render profil beserta iklan user', async () => {
            vi.spyOn(produkModel, 'getByUserId').mockResolvedValue([]);
            const res = createMockRes();

            await authController.getProfilePage(createMockReq({ session: { user: adminUser } }), res);

            expect(res.view).toBe('profile');
            expect(res.viewOptions.profileUser).toEqual(adminUser);
            expect(res.viewOptions.userAds).toEqual([]);
        });

        it('getProfilePage redirect ke beranda saat model gagal', async () => {
            vi.spyOn(produkModel, 'getByUserId').mockRejectedValue(new Error('DB down'));
            const res = createMockRes();

            await authController.getProfilePage(createMockReq({ session: { user: adminUser } }), res);

            expect(res.redirectUrl).toBe('/');
        });

        it('postUpdateProfile menyimpan perubahan dan memperbarui session', async () => {
            const updated = { ...adminUser, nama: 'Budi Hartono Update' };
            vi.spyOn(userModel, 'updateProfile').mockResolvedValue(updated);
            vi.spyOn(produkModel, 'getByUserId').mockResolvedValue([]);
            const req = createMockReq({
                body: { nama: 'Budi Hartono Update', no_hp: '0812-0000-0000', lokasi: 'Sleman', bio: 'Bio baru' },
                session: { user: adminUser }
            });
            const res = createMockRes();

            await authController.postUpdateProfile(req, res);

            expect(req.session.user).toEqual(updated);
            expect(res.view).toBe('profile');
            expect(res.viewOptions.message).toContain('berhasil diperbarui');
        });

        it('postUpdateProfile mempertahankan user lama bila update gagal', async () => {
            vi.spyOn(userModel, 'updateProfile').mockResolvedValue(null);
            vi.spyOn(produkModel, 'getByUserId').mockResolvedValue([]);
            const req = createMockReq({ body: { nama: 'Nama Valid', no_hp: '081234567890', lokasi: 'Sleman', bio: 'Bio' }, session: { user: adminUser } });
            const res = createMockRes();

            await authController.postUpdateProfile(req, res);

            expect(req.session.user).toEqual(adminUser);
            expect(res.viewOptions.profileUser).toEqual(adminUser);
        });

        it('postUpdateProfile redirect ke profil saat model gagal', async () => {
            vi.spyOn(userModel, 'updateProfile').mockRejectedValue(new Error('DB down'));
            const res = createMockRes();

            await authController.postUpdateProfile(
                createMockReq({ body: { nama: 'Nama Valid', no_hp: '081234567890', lokasi: 'Sleman', bio: 'Bio' }, session: { user: adminUser } }), res
            );

            expect(res.redirectUrl).toBe('/profile');
        });
    });
});
