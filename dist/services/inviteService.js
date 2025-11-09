"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inviteService = exports.InviteService = void 0;
const client_1 = require("@prisma/client");
const codeGenerator_1 = require("../utils/codeGenerator");
const errorHandler_1 = require("../utils/errorHandler");
const prisma = new client_1.PrismaClient();
class InviteService {
    async generateInvite(request, createdBy) {
        const code = (0, codeGenerator_1.generateInviteCode)();
        const invite = await prisma.invite.create({
            data: {
                code,
                maxUses: request.maxUses ?? 1,
                expiresAt: request.expiresAt ? new Date(request.expiresAt) : null,
                allowedDomain: request.allowedDomain,
                createdBy: createdBy,
            },
        });
        return {
            code: invite.code,
            expiresAt: invite.expiresAt,
            maxUses: invite.maxUses,
        };
    }
    async getInviteMetadata(code) {
        const invite = await prisma.invite.findUnique({
            where: { code },
            select: {
                maxUses: true,
                usedCount: true,
                expiresAt: true,
            },
        });
        if (!invite) {
            return null;
        }
        return {
            remainingUses: invite.maxUses - invite.usedCount,
            expiresAt: invite.expiresAt,
        };
    }
    async redeemInvite(request, ip) {
        const invite = await prisma.invite.findUnique({
            where: { code: request.code },
            include: {
                redemptions: {
                    where: { email: request.email },
                },
            },
        });
        if (!invite) {
            return {
                error: errorHandler_1.ErrorCode.INVITE_NOT_FOUND,
                message: 'Invite code not found',
            };
        }
        if (invite.expiresAt && new Date() > invite.expiresAt) {
            return {
                error: errorHandler_1.ErrorCode.INVITE_EXPIRED,
                message: 'Invite code has expired',
            };
        }
        if (invite.usedCount >= invite.maxUses) {
            return {
                error: errorHandler_1.ErrorCode.INVITE_EXHAUSTED,
                message: 'Invite code has reached maximum uses',
            };
        }
        if (invite.allowedDomain) {
            const emailDomain = request.email.split('@')[1];
            if (emailDomain !== invite.allowedDomain) {
                return {
                    error: errorHandler_1.ErrorCode.DOMAIN_MISMATCH,
                    message: `Email domain must match ${invite.allowedDomain}`,
                };
            }
        }
        if (invite.redemptions.length > 0) {
            return {
                error: errorHandler_1.ErrorCode.ALREADY_REDEEMED,
                message: 'This email has already redeemed this invite',
            };
        }
        await prisma.$transaction([
            prisma.invite.update({
                where: { code: request.code },
                data: {
                    usedCount: {
                        increment: 1,
                    },
                },
            }),
            prisma.inviteRedemption.create({
                data: {
                    inviteId: invite.id,
                    email: request.email,
                    ip: ip,
                },
            }),
        ]);
        return {
            success: true,
        };
    }
}
exports.InviteService = InviteService;
exports.inviteService = new InviteService();
//# sourceMappingURL=inviteService.js.map