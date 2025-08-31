// src/schemas.ts
import { z } from "zod";

export const PriorRequest = z.object({
  transactionType: z.literal("PriorRequest"),
  memberId: z.string().min(1),
  providerId: z.string().min(1),
  serviceCode: z.string().min(1),
  diagnosisCodes: z.array(z.string()).nonempty(),
  requestedDate: z.string(), // ISO
});

export const PriorAuthorization = z.object({
  transactionType: z.literal("PriorAuthorization"),
  priorRequestId: z.string().uuid(),
  status: z.enum(["APPROVED","PARTIAL","DENIED"]),
  expiresOn: z.string(), // ISO
  approvedCodes: z.array(z.string()).optional(),
});

export const ClaimSubmission = z.object({
  transactionType: z.literal("ClaimSubmission"),
  claimId: z.string().uuid(),
  memberId: z.string(),
  providerId: z.string(),
  dos: z.string(), // date of service
  diagnosisCodes: z.array(z.string()).nonempty(),
  procedureCodes: z.array(z.string()).nonempty(),
  priorAuthRef: z.string().uuid().optional(),
  amount: z.number().nonnegative(),
  lines: z.array(z.object({
    lineNo: z.number().int().positive(),
    code: z.string(),
    qty: z.number().positive(),
    price: z.number().nonnegative()
  })).nonempty()
});

export const RemittanceAdvice = z.object({
  transactionType: z.literal("RemittanceAdvice"),
  claimId: z.string().uuid(),
  paymentRef: z.string(),
  paidAmount: z.number().nonnegative(),
  adjudications: z.array(z.object({
    lineNo: z.number(),
    status: z.enum(["PAID","PARTIAL","DENIED"]),
    denialCode: z.string().optional(),
    paid: z.number().nonnegative()
  })),
});
