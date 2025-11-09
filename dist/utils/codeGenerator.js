"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateInviteCode = generateInviteCode;
exports.validateInviteCode = validateInviteCode;
const crypto_1 = require("crypto");
const BASE32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function generateInviteCode(length = 12) {
    const bytes = (0, crypto_1.randomBytes)(Math.ceil((length * 5) / 8));
    let code = '';
    let bitBuffer = 0;
    let bitCount = 0;
    for (let i = 0; i < bytes.length; i++) {
        bitBuffer = (bitBuffer << 8) | bytes[i];
        bitCount += 8;
        while (bitCount >= 5) {
            bitCount -= 5;
            const index = (bitBuffer >> bitCount) & 0x1f;
            code += BASE32_CHARS[index];
        }
    }
    if (bitCount > 0) {
        const index = (bitBuffer << (5 - bitCount)) & 0x1f;
        code += BASE32_CHARS[index];
    }
    return code.substring(0, length);
}
function validateInviteCode(code) {
    return /^[A-Z2-7]{12,16}$/.test(code);
}
//# sourceMappingURL=codeGenerator.js.map