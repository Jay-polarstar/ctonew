import { Response } from 'express';
export declare enum ErrorCode {
    INVALID_INPUT = "INVALID_INPUT",
    INVITE_NOT_FOUND = "INVITE_NOT_FOUND",
    INVITE_EXPIRED = "INVITE_EXPIRED",
    INVITE_EXHAUSTED = "INVITE_EXHAUSTED",
    DOMAIN_MISMATCH = "DOMAIN_MISMATCH",
    ALREADY_REDEEMED = "ALREADY_REDEEMED",
    RATE_LIMITED = "RATE_LIMITED",
    INTERNAL_ERROR = "INTERNAL_ERROR"
}
export declare function sendError(res: Response, statusCode: number, code: ErrorCode, message: string): Response;
export declare function sendSuccess(res: Response, data: Record<string, unknown>): Response;
//# sourceMappingURL=errorHandler.d.ts.map