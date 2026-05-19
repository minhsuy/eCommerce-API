import { z } from 'zod';
import { coerceDateNullableSchema, coerceDateSchema } from './date.schema';

export const ProductVariantSchema = z.object({
  name: z.string().min(1),
  values: z.array(z.string().min(1)).min(1),
});

export const ProductModel = z.object({
  id: z.number(),
  publishedAt: coerceDateNullableSchema.optional(),
  name: z.string().max(500),
  basePrice: z.number().min(0),
  virtualPrice: z.number().min(0),
  brandId: z.number(),
  images: z.array(z.string().max(1000)),

  createdById: z.number().nullable().optional(),
  updatedById: z.number().nullable().optional(),
  deletedById: z.number().nullable().optional(),

  deletedAt: coerceDateNullableSchema.optional(),
  createdAt: coerceDateSchema,
  updatedAt: coerceDateSchema,
});

export type ProductVariantType = z.infer<typeof ProductVariantSchema>;
export type ProductType = z.infer<typeof ProductModel>;
