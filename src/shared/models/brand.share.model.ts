import { z } from 'zod';
import { coerceDateNullableSchema, coerceDateSchema } from './date.schema';

export const BrandModel = z.object({
  id: z.number(),
  logo: z.string().max(1000),
  name: z.string().max(500),

  createdById: z.number().nullable().optional(),
  updatedById: z.number().nullable().optional(),
  deletedById: z.number().nullable().optional(),

  deletedAt: coerceDateNullableSchema.optional(),
  createdAt: coerceDateSchema,
  updatedAt: coerceDateSchema,
});

export type BrandType = z.infer<typeof BrandModel>;
