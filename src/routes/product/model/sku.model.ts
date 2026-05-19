import { z } from 'zod';
import { coerceDateNullableSchema, coerceDateSchema } from 'src/shared/models/date.schema';

export const SKUModel = z.object({
  id: z.number(),
  value: z.string().max(500),
  price: z.number().positive(),
  stock: z.number().min(0),
  image: z.string(),
  productId: z.number(),
  createdById: z.number(),
  updatedById: z.number().nullable(),
  deletedById: z.number().nullable(),
  deletedAt: coerceDateNullableSchema,
  createdAt: coerceDateSchema,
  updatedAt: coerceDateSchema,
});

export type SKUType = z.infer<typeof SKUModel>;
