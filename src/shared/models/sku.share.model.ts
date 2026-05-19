import { z } from 'zod';
import { coerceDateNullableSchema, coerceDateSchema } from './date.schema';

export const SKUModel = z.object({
  id: z.number(),
  value: z.string().max(500),
  price: z.number().min(0),
  stock: z.number().min(0),
  image: z.string().max(1000),
  productId: z.number(),

  createdById: z.number().nullable().optional(),
  updatedById: z.number().nullable().optional(),
  deletedById: z.number().nullable().optional(),

  deletedAt: coerceDateNullableSchema.optional(),
  createdAt: coerceDateSchema,
  updatedAt: coerceDateSchema,
});

export type SKUType = z.infer<typeof SKUModel>;
