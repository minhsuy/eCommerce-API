import { z } from 'zod';
import { coerceDateNullableSchema, coerceDateSchema } from './date.schema';

export const CategoryTranslationModel = z.object({
  id: z.number(),
  categoryId: z.number(),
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

export type CategoryTranslationType = z.infer<typeof CategoryTranslationModel>;
