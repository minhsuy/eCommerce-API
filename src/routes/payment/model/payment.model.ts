import { z } from 'zod';
import { coerceDateSchema } from 'src/shared/models/date.schema';

const lenientDateSchema = z.preprocess((arg) => {
  if (typeof arg === 'string') {
    const date = new Date(arg);
    if (!isNaN(date.getTime())) {
      return date.toISOString();
    }
  }
  return arg;
}, coerceDateSchema);

export const WebhookPaymentModel = z.object({
  id: z.number(),

  gateway: z.string().min(1).max(100),
  transactionDate: lenientDateSchema,
  accountNumber: z.string().nullable(),
  subAccount: z.string().nullable(),
  code: z.string().nullable(),
  content: z.string().nullable(),
  transferType: z.enum(['in', 'out']),
  description: z.string(),
  transferAmount: z.number().nonnegative(),
  accumulated: z.number().nonnegative(),
  referenceCode: z.string().nullable(),
});

export type WebhookType = z.infer<typeof WebhookPaymentModel>;

export const PaymentTransactionModel = z.object({
  id: z.number(),
  gateway: z.string().max(100),
  transactionDate: z.coerce.date(),
  accountNumber: z.string().max(100).nullable(),
  subAccount: z.string().max(250).nullable(),
  amountIn: z.number().int().nonnegative(),
  amountOut: z.number().int().nonnegative(),
  accumulated: z.number().int().nonnegative(),
  code: z.string().max(250).nullable(),
  transactionContent: z.string().nullable(),
  referenceNumber: z.string().max(255).nullable(),
  body: z.string().nullable(),
  createdAt: z.coerce.date(),
});

export type PaymentTransactionType = z.infer<typeof PaymentTransactionModel>;
