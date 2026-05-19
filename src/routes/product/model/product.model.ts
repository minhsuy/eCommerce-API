import { z } from 'zod';
import { coerceDateNullableSchema, coerceDateSchema } from 'src/shared/models/date.schema';

export const ProductModel = z.object({
  id: z.number(),
  publishedAt: coerceDateNullableSchema,
  name: z.string().max(500),
  basePrice: z.number(),
  virtualPrice: z.number(),
  brandId: z.number(),
  images: z.array(z.string()),
  createdById: z.number(),
  updatedById: z.number().nullable(),
  deletedById: z.number().nullable(),
  deletedAt: coerceDateNullableSchema,
  createdAt: coerceDateSchema,
  updatedAt: coerceDateSchema,
});

export type ProductType = z.infer<typeof ProductModel>;
