import { ErrorCode } from '../utils/errorHandler';
import { GenerateInviteRequest, RedeemInviteRequest } from '../validators/inviteValidators';
export declare class InviteService {
    generateInvite(request: GenerateInviteRequest, createdBy?: string): Promise<{
        code: string;
        expiresAt: Date | null;
        maxUses: number;
    }>;
    getInviteMetadata(code: string): Promise<{
        remainingUses: number;
        expiresAt: Date | null;
    } | null>;
    redeemInvite(request: RedeemInviteRequest, ip?: string): Promise<{
        success: true;
    } | {
        error: ErrorCode;
        message: string;
    }>;
}
export declare const inviteService: InviteService;
//# sourceMappingURL=inviteService.d.ts.map