// UNIT TEST: model user dengan mock database (mode standalone & mode PostgreSQL)
import { createRequire } from 'node:module';
import fixture from '../../fixtures/users.js';

const nodeRequire = createRequire(import.meta.url);
const userModel = nodeRequire('../../../models/userModel.js');
const db = nodeRequire('../../../config/database.js');

const { adminUser, newUser } = fixture;

const userRow = {
    id: 55,
    nama: 'User Database',
    email: 'db@stalinstore.com',
    password: 'rahasia',
    no_hp: null,
    lokasi: null,
    bio: null,
    avatar: null,
    bergabung: null,
    created_at: '2026-11-29T00:00:00.000Z'
};

describe('models/userModel', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('mode standalone', () => {
        it('findByEmail membandingkan email secara case-insensitive', async () => {
            const user = await userModel.findByEmail('  USER@STALINSTORE.COM ');
            expect(user).toMatchObject({ id: 1, email: adminUser.email });
            expect(await userModel.findByEmail(null)).toBeNull();
            expect(await userModel.findByEmail('tidak@ada.com')).toBeNull();
        });

        it('findById mengembalikan null untuk ID invalid atau tidak ada', async () => {
            expect(await userModel.findById('abc')).toBeNull();
            expect(await userModel.findById(9999)).toBeNull();
            expect((await userModel.findById(1)).nama).toBe(adminUser.nama);
        });

        it('createUser dan updateProfile bekerja pada data standalone', async () => {
            const created = await userModel.createUser(newUser);
            expect(created.id).toBeGreaterThan(1);
            expect(created.email).toBe(newUser.email);
            expect(created.bergabung).toBe('November 2026');
            expect(created.avatar).toContain('dicebear.com');

            const updated = await userModel.updateProfile(created.id, {
                nama: '  Siti Updated  ', no_hp: '0813-9999-9999', lokasi: 'Depok, Sleman', bio: 'Bio baru'
            });
            expect(updated.nama).toBe('Siti Updated');
            expect(updated.bio).toBe('Bio baru');

            expect(await userModel.updateProfile(9999, { nama: 'X' })).toBeNull();
            expect(await userModel.updateProfile(created.id, {})).toMatchObject({ nama: 'Siti Updated' });
        });
    });

    describe('mode PostgreSQL terhubung (query dimock)', () => {
        beforeEach(() => {
            vi.spyOn(db, 'isConnected', 'get').mockReturnValue(true);
        });

        it('findByEmail memformat baris database', async () => {
            const querySpy = vi.spyOn(db, 'query').mockResolvedValue({ rows: [userRow] });

            const user = await userModel.findByEmail('db@stalinstore.com');

            expect(user).toMatchObject({ id: 55, no_hp: '0812-0000-0000', lokasi: 'Sleman, D.I. Yogyakarta' });
            expect(querySpy.mock.calls[0][0]).toContain('LOWER(email)');
        });

        it('findByEmail mengembalikan null bila tidak ada', async () => {
            vi.spyOn(db, 'query').mockResolvedValue({ rows: [] });
            expect(await userModel.findByEmail('none@x.com')).toBeNull();
        });

        it('findById memformat baris database', async () => {
            vi.spyOn(db, 'query').mockResolvedValue({ rows: [userRow] });
            expect((await userModel.findById(55)).email).toBe('db@stalinstore.com');
        });

        it('createUser mengirim 8 parameter ke database', async () => {
            const querySpy = vi.spyOn(db, 'query').mockResolvedValue({ rows: [userRow] });

            const result = await userModel.createUser(newUser);

            expect(result.id).toBe(55);
            expect(querySpy.mock.calls[0][0]).toContain('INSERT INTO users');
            expect(querySpy.mock.calls[0][1]).toHaveLength(8);
        });

        it('updateProfile memakai data lama dan mengembalikan null bila user tidak ada', async () => {
            vi.spyOn(db, 'query').mockImplementation(async (sql) => {
                if (sql.startsWith('SELECT')) return { rows: [userRow] };
                return { rows: [{ ...userRow, nama: 'User Update' }] };
            });

            expect((await userModel.updateProfile(55, { nama: 'User Update' })).nama).toBe('User Update');

            vi.spyOn(db, 'query').mockResolvedValue({ rows: [] });
            expect(await userModel.updateProfile(55, { nama: 'X' })).toBeNull();
        });
    });
});
