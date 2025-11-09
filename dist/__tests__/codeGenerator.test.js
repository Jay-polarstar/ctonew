"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const codeGenerator_1 = require("../utils/codeGenerator");
describe('Code Generator', () => {
    describe('generateInviteCode', () => {
        it('should generate a code of default length 12', () => {
            const code = (0, codeGenerator_1.generateInviteCode)();
            expect(code).toHaveLength(12);
        });
        it('should generate a code of specified length', () => {
            const code = (0, codeGenerator_1.generateInviteCode)(16);
            expect(code).toHaveLength(16);
        });
        it('should generate a code with only valid base32 characters', () => {
            const code = (0, codeGenerator_1.generateInviteCode)();
            expect(/^[A-Z2-7]{12}$/.test(code)).toBe(true);
        });
        it('should generate different codes each time', () => {
            const code1 = (0, codeGenerator_1.generateInviteCode)();
            const code2 = (0, codeGenerator_1.generateInviteCode)();
            expect(code1).not.toBe(code2);
        });
        it('should generate codes of different lengths correctly', () => {
            for (let i = 12; i <= 16; i++) {
                const code = (0, codeGenerator_1.generateInviteCode)(i);
                expect(code).toHaveLength(i);
                expect(/^[A-Z2-7]+$/.test(code)).toBe(true);
            }
        });
    });
    describe('validateInviteCode', () => {
        it('should validate a correct code', () => {
            const code = (0, codeGenerator_1.generateInviteCode)();
            expect((0, codeGenerator_1.validateInviteCode)(code)).toBe(true);
        });
        it('should reject codes with lowercase letters', () => {
            expect((0, codeGenerator_1.validateInviteCode)('abcdefghijkl')).toBe(false);
        });
        it('should reject codes with invalid characters', () => {
            expect((0, codeGenerator_1.validateInviteCode)('ABCDEFGHIJKL!')).toBe(false);
        });
        it('should reject codes that are too short', () => {
            expect((0, codeGenerator_1.validateInviteCode)('ABCDEFGHIJK')).toBe(false);
        });
        it('should reject codes that are too long', () => {
            expect((0, codeGenerator_1.validateInviteCode)('ABCDEFGHIJKLMNOPQRST')).toBe(false);
        });
        it('should accept codes of valid lengths (12-16)', () => {
            expect((0, codeGenerator_1.validateInviteCode)('ABCDEFGHIJKL')).toBe(true);
            expect((0, codeGenerator_1.validateInviteCode)('ABCDEFGHIJKLM')).toBe(true);
            expect((0, codeGenerator_1.validateInviteCode)('ABCDEFGHIJKLMN')).toBe(true);
            expect((0, codeGenerator_1.validateInviteCode)('ABCDEFGHIJKLMNO')).toBe(true);
            expect((0, codeGenerator_1.validateInviteCode)('ABCDEFGHIJKLMNOP')).toBe(true);
        });
    });
});
//# sourceMappingURL=codeGenerator.test.js.map