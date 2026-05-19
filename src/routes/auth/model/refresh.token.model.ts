import { z } from 'zod';

export const RefreshTokenModel = z.object({
  token: z.string(),

  userId: z.number(),
  deviceId: z.number(),

  expiresAt: z.coerce.date(),
  createdAt: z.coerce.date(),
});

export type RefreshTokenType = z.infer<typeof RefreshTokenModel>;
