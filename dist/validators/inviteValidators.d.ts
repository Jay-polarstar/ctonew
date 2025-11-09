import { z } from 'zod';
export declare const GenerateInviteSchema: z.ZodObject<{
    maxUses: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    expiresAt: z.ZodOptional<z.ZodString>;
    allowedDomain: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodOptional<z.ZodString>]>;
    createdBy: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    maxUses: number;
    expiresAt?: string | undefined;
    allowedDomain?: string | undefined;
    createdBy?: string | undefined;
}, {
    maxUses?: number | undefined;
    expiresAt?: string | undefined;
    allowedDomain?: string | undefined;
    createdBy?: string | undefined;
}>;
export declare const RedeemInviteSchema: z.ZodObject<{
    code: z.ZodString;
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    code: string;
    email: string;
}, {
    code: string;
    email: string;
}>;
export declare const GetInviteSchema: z.ZodObject<{
    code: z.ZodString;
}, "strip", z.ZodTypeAny, {
    code: string;
}, {
    code: string;
}>;
export type GenerateInviteRequest = z.infer<typeof GenerateInviteSchema>;
export type RedeemInviteRequest = z.infer<typeof RedeemInviteSchema>;
export type GetInviteRequest = z.infer<typeof GetInviteSchema>;
//# sourceMappingURL=inviteValidators.d.ts.map