"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetInviteSchema = exports.RedeemInviteSchema = exports.GenerateInviteSchema = void 0;
const zod_1 = require("zod");
exports.GenerateInviteSchema = zod_1.z.object({
    maxUses: zod_1.z.number().int().min(1).max(10000).optional().default(1),
    expiresAt: zod_1.z.string().datetime().optional(),
    allowedDomain: zod_1.z.string().email().optional().or(zod_1.z.string().includes('.').optional()),
    createdBy: zod_1.z.string().email().optional(),
});
exports.RedeemInviteSchema = zod_1.z.object({
    code: zod_1.z.string().regex(/^[A-Z2-7]{12,16}$/, 'Invalid invite code format'),
    email: zod_1.z.string().email('Invalid email format'),
});
exports.GetInviteSchema = zod_1.z.object({
    code: zod_1.z.string().regex(/^[A-Z2-7]{12,16}$/, 'Invalid invite code format'),
});
//# sourceMappingURL=inviteValidators.js.map