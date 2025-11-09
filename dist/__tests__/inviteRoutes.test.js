"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const inviteRoutes_1 = __importDefault(require("../routes/inviteRoutes"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use('/api/invites', inviteRoutes_1.default);
const prisma = new client_1.PrismaClient();
beforeAll(async () => {
    await prisma.$connect();
});
afterAll(async () => {
    await prisma.inviteRedemption.deleteMany({});
    await prisma.invite.deleteMany({});
    await prisma.$disconnect();
});
beforeEach(async () => {
    await prisma.inviteRedemption.deleteMany({});
    await prisma.invite.deleteMany({});
});
describe('Invite Routes', () => {
    describe('POST /api/invites/generate', () => {
        it('should generate an invite with default settings', async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({});
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.code).toBeDefined();
            expect(response.body.code).toHaveLength(12);
            expect(response.body.maxUses).toBe(1);
            expect(response.body.expiresAt).toBeNull();
        });
        it('should generate an invite with custom maxUses', async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({ maxUses: 5 });
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.maxUses).toBe(5);
        });
        it('should generate an invite with expiration', async () => {
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({ expiresAt });
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.expiresAt).toBeDefined();
        });
        it('should generate an invite with allowed domain', async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({ allowedDomain: 'example.com' });
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
        });
        it('should reject invalid maxUses', async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({ maxUses: 0 });
            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.error.code).toBe('INVALID_INPUT');
        });
    });
    describe('GET /api/invites/:code', () => {
        it('should return invite metadata', async () => {
            const createResponse = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({ maxUses: 3 });
            const code = createResponse.body.code;
            const response = await (0, supertest_1.default)(app).get(`/api/invites/${code}`);
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.remainingUses).toBe(3);
            expect(response.body.expiresAt).toBeNull();
        });
        it('should return 404 for non-existent code', async () => {
            const response = await (0, supertest_1.default)(app).get('/api/invites/ZZZZZZZZZZZZZ');
            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.error.code).toBe('INVITE_NOT_FOUND');
        });
        it('should reject invalid code format', async () => {
            const response = await (0, supertest_1.default)(app).get('/api/invites/invalid!code');
            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });
    });
    describe('POST /api/invites/redeem', () => {
        let validCode;
        beforeEach(async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({ maxUses: 3 });
            validCode = response.body.code;
        });
        it('should redeem an invite successfully', async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: validCode, email: 'test@example.com' });
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
        });
        it('should prevent double redemption by the same email', async () => {
            await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: validCode, email: 'test@example.com' });
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: validCode, email: 'test@example.com' });
            expect(response.status).toBe(400);
            expect(response.body.error.code).toBe('ALREADY_REDEEMED');
        });
        it('should allow different emails to redeem the same code', async () => {
            await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: validCode, email: 'test1@example.com' });
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: validCode, email: 'test2@example.com' });
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
        });
        it('should respect maxUses limit', async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({ maxUses: 1 });
            const singleUseCode = response.body.code;
            await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: singleUseCode, email: 'test1@example.com' });
            const secondRedemption = await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: singleUseCode, email: 'test2@example.com' });
            expect(secondRedemption.status).toBe(400);
            expect(secondRedemption.body.error.code).toBe('INVITE_EXHAUSTED');
        });
        it('should validate email domain when allowedDomain is set', async () => {
            const domainResponse = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({ allowedDomain: 'company.com' });
            const domainCode = domainResponse.body.code;
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: domainCode, email: 'test@example.com' });
            expect(response.status).toBe(400);
            expect(response.body.error.code).toBe('DOMAIN_MISMATCH');
        });
        it('should accept email with matching domain', async () => {
            const domainResponse = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({ allowedDomain: 'company.com' });
            const domainCode = domainResponse.body.code;
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: domainCode, email: 'test@company.com' });
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
        });
        it('should reject expired invite', async () => {
            const pastDate = new Date(Date.now() - 1000).toISOString();
            const expiredResponse = await (0, supertest_1.default)(app)
                .post('/api/invites/generate')
                .send({ expiresAt: pastDate });
            const expiredCode = expiredResponse.body.code;
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: expiredCode, email: 'test@example.com' });
            expect(response.status).toBe(400);
            expect(response.body.error.code).toBe('INVITE_EXPIRED');
        });
        it('should return 404 for non-existent code', async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: 'ZZZZZZZZZZZZZ', email: 'test@example.com' });
            expect(response.status).toBe(404);
            expect(response.body.error.code).toBe('INVITE_NOT_FOUND');
        });
        it('should validate email format', async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/invites/redeem')
                .send({ code: validCode, email: 'invalid-email' });
            expect(response.status).toBe(400);
            expect(response.body.error.code).toBe('INVALID_INPUT');
        });
    });
});
//# sourceMappingURL=inviteRoutes.test.js.map