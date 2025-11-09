"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const codeGenerator_1 = require("./utils/codeGenerator");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Starting seed...');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    const invite1 = await prisma.invite.create({
        data: {
            code: (0, codeGenerator_1.generateInviteCode)(),
            maxUses: 5,
            expiresAt: expiresAt,
            createdBy: 'admin@example.com',
        },
    });
    console.log(`Created invite: ${invite1.code} (max uses: ${invite1.maxUses})`);
    const invite2 = await prisma.invite.create({
        data: {
            code: (0, codeGenerator_1.generateInviteCode)(),
            maxUses: 1,
            allowedDomain: 'example.com',
            createdBy: 'admin@example.com',
        },
    });
    console.log(`Created invite: ${invite2.code} (allowed domain: ${invite2.allowedDomain})`);
    console.log('Seed completed!');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map