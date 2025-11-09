"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const inviteValidators_1 = require("../validators/inviteValidators");
const inviteService_1 = require("../services/inviteService");
const errorHandler_1 = require("../utils/errorHandler");
const router = (0, express_1.Router)();
router.post('/generate', async (req, res) => {
    try {
        const validatedData = inviteValidators_1.GenerateInviteSchema.parse(req.body);
        const createdBy = req.query.createdBy || undefined;
        const result = await inviteService_1.inviteService.generateInvite(validatedData, createdBy);
        (0, errorHandler_1.sendSuccess)(res, result);
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            return (0, errorHandler_1.sendError)(res, 400, errorHandler_1.ErrorCode.INVALID_INPUT, error.errors[0].message);
        }
        console.error('Error generating invite:', error);
        (0, errorHandler_1.sendError)(res, 500, errorHandler_1.ErrorCode.INTERNAL_ERROR, 'Failed to generate invite');
    }
});
router.post('/redeem', async (req, res) => {
    try {
        const validatedData = inviteValidators_1.RedeemInviteSchema.parse(req.body);
        const ip = (req.ip || req.headers['x-forwarded-for']) || 'unknown';
        const result = await inviteService_1.inviteService.redeemInvite(validatedData, ip);
        if ('success' in result && result.success) {
            (0, errorHandler_1.sendSuccess)(res, result);
        }
        else {
            const errorInfo = result;
            const statusCode = errorInfo.error === errorHandler_1.ErrorCode.INVITE_NOT_FOUND ? 404 : 400;
            (0, errorHandler_1.sendError)(res, statusCode, errorInfo.error, errorInfo.message);
        }
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            return (0, errorHandler_1.sendError)(res, 400, errorHandler_1.ErrorCode.INVALID_INPUT, error.errors[0].message);
        }
        console.error('Error redeeming invite:', error);
        (0, errorHandler_1.sendError)(res, 500, errorHandler_1.ErrorCode.INTERNAL_ERROR, 'Failed to redeem invite');
    }
});
router.get('/:code', async (req, res) => {
    try {
        const validatedData = inviteValidators_1.GetInviteSchema.parse({ code: req.params.code });
        const result = await inviteService_1.inviteService.getInviteMetadata(validatedData.code);
        if (!result) {
            return (0, errorHandler_1.sendError)(res, 404, errorHandler_1.ErrorCode.INVITE_NOT_FOUND, 'Invite code not found');
        }
        (0, errorHandler_1.sendSuccess)(res, result);
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            return (0, errorHandler_1.sendError)(res, 400, errorHandler_1.ErrorCode.INVALID_INPUT, error.errors[0].message);
        }
        console.error('Error fetching invite:', error);
        (0, errorHandler_1.sendError)(res, 500, errorHandler_1.ErrorCode.INTERNAL_ERROR, 'Failed to fetch invite');
    }
});
exports.default = router;
//# sourceMappingURL=inviteRoutes.js.map