import { z } from 'zod';

export const LanguageModel = z.object({
  id: z.string().max(10),
  name: z.string().max(500),

  createdById: z.number().nullable().optional(),
  updatedById: z.number().nullable().optional(),
  deletedById: z.number().nullable().optional(),

  deletedAt: z.coerce.date().nullable().optional(),

  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type LanguageType = z.infer<typeof LanguageModel>;
