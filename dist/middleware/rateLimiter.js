"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redeemLimiter = exports.generateLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const errorHandler_1 = require("../utils/errorHandler");
exports.generateLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 60 * 1000,
    max: 100,
    message: 'Too many invite generation requests, please try again later',
    standardHeaders: false,
    skip: (_req) => {
        return false;
    },
    handler: (req, res) => {
        (0, errorHandler_1.sendError)(res, 429, errorHandler_1.ErrorCode.RATE_LIMITED, 'Too many requests, please try again later');
    },
});
exports.redeemLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000,
    max: 10,
    message: 'Too many redemption attempts, please try again later',
    standardHeaders: false,
    keyGenerator: (req) => {
        return `${req.ip}-${(req.body?.email || 'unknown')}`;
    },
    handler: (req, res) => {
        (0, errorHandler_1.sendError)(res, 429, errorHandler_1.ErrorCode.RATE_LIMITED, 'Too many redemption attempts, please try again later');
    },
});
//# sourceMappingURL=rateLimiter.js.map