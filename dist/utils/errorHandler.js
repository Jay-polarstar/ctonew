"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorCode = void 0;
exports.sendError = sendError;
exports.sendSuccess = sendSuccess;
var ErrorCode;
(function (ErrorCode) {
    ErrorCode["INVALID_INPUT"] = "INVALID_INPUT";
    ErrorCode["INVITE_NOT_FOUND"] = "INVITE_NOT_FOUND";
    ErrorCode["INVITE_EXPIRED"] = "INVITE_EXPIRED";
    ErrorCode["INVITE_EXHAUSTED"] = "INVITE_EXHAUSTED";
    ErrorCode["DOMAIN_MISMATCH"] = "DOMAIN_MISMATCH";
    ErrorCode["ALREADY_REDEEMED"] = "ALREADY_REDEEMED";
    ErrorCode["RATE_LIMITED"] = "RATE_LIMITED";
    ErrorCode["INTERNAL_ERROR"] = "INTERNAL_ERROR";
})(ErrorCode || (exports.ErrorCode = ErrorCode = {}));
function sendError(res, statusCode, code, message) {
    return res.status(statusCode).json({
        success: false,
        error: {
            code,
            message,
        },
    });
}
function sendSuccess(res, data) {
    return res.status(200).json({
        success: true,
        ...data,
    });
}
//# sourceMappingURL=errorHandler.js.map