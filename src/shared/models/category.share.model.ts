import { z } from 'zod';
import { coerceDateNullableSchema, coerceDateSchema } from './date.schema';

export const CategoryModel = z.object({
  id: z.number(),
  name: z.string().max(500),
  logo: z.string().max(1000).nullable().optional(),
  parentCategoryId: z.number().nullable().optional(),

  createdById: z.number().nullable().optional(),
  updatedById: z.number().nullable().optional(),
  deletedById: z.number().nullable().optional(),

  deletedAt: coerceDateNullableSchema.optional(),
  createdAt: coerceDateSchema,
  updatedAt: coerceDateSchema,
});

export type CategoryType = z.infer<typeof CategoryModel>;
