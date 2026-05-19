import { z } from 'zod';
import { coerceDateNullableSchema, coerceDateSchema } from './date.schema';

export const BrandTranslationModel = z.object({
  id: z.number(),
  brandId: z.number(),
  languageId: z.string(),
  name: z.string().max(500),
  description: z.string(),

  createdById: z.number().nullable().optional(),
  updatedById: z.number().nullable().optional(),
  deletedById: z.number().nullable().optional(),

  deletedAt: coerceDateNullableSchema.optional(),
  createdAt: coerceDateSchema,
  updatedAt: coerceDateSchema,
});

export type BrandTranslationType = z.infer<typeof BrandTranslationModel>;
