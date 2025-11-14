"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = require("./prisma");
async function main() {
    console.log('Worker started');
    // Placeholder worker loop
    // Keeps the process alive
    setInterval(() => {
        void prisma_1.prisma.$queryRaw `SELECT 1`; // no-op to keep connection warm
    }, 60000);
}
main().catch(err => {
    console.error('Worker error:', err);
    process.exit(1);
});
