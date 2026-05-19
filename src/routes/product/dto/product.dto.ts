import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ProductModel } from '../model/product.model';
import { SKUModel } from '../model/sku.model';
import { PaginationQuerySchema } from 'src/shared/dtos/pagination.dto';

export const VariantSchema = z.object({
  name: z.string().min(1),
  values: z.array(z.string().min(1)).min(1),
});

export type VariantType = z.infer<typeof VariantSchema>;

export const CreateSKUSchema = SKUModel.pick({
  value: true,
  price: true,
  stock: true,
  image: true,
});

export const UpdateSKUSchema = CreateSKUSchema.extend({
  id: z.number().optional(),
});

export const CreateProductSchema = ProductModel.pick({
  name: true,
  basePrice: true,
  virtualPrice: true,
  brandId: true,
  images: true,
  publishedAt: true,
})
  .extend({
    images: z.array(z.string().url()).min(1, 'At least 1 image is required'),
    categoryIds: z
      .array(z.number().int().positive())
      .min(1, 'At least 1 category is required'),
    variants: z.array(VariantSchema).min(1, 'At least 1 variant is required'),
    skus: z.array(CreateSKUSchema).min(1, 'At least 1 SKU is required'),
  })
  .refine((data) => data.virtualPrice >= data.basePrice, {
    message: 'virtualPrice must be >= basePrice',
    path: ['virtualPrice'],
  });

export class CreateProductDto extends createZodDto(CreateProductSchema) {}
export type CreateProductType = z.infer<typeof CreateProductSchema>;

export const UpdateProductSchema = ProductModel.pick({
  name: true,
  basePrice: true,
  virtualPrice: true,
  brandId: true,
  images: true,
  publishedAt: true,
})
  .partial()
  .extend({
    images: z.array(z.string().url()).min(1).optional(),
    categoryIds: z.array(z.number().int().positive()).min(1).optional(),
    variants: z.array(VariantSchema).optional(),
    skus: z.array(UpdateSKUSchema).min(1).optional(),
  })
  .refine(
    (data) => {
      if (data.virtualPrice !== undefined && data.basePrice !== undefined) {
        return data.virtualPrice >= data.basePrice;
      }
      return true;
    },
    {
      message: 'virtualPrice must be >= basePrice',
      path: ['virtualPrice'],
    },
  );

export class UpdateProductDto extends createZodDto(UpdateProductSchema) {}
export type UpdateProductType = z.infer<typeof UpdateProductSchema>;

export const QueryProductSchema = PaginationQuerySchema.extend({
  search: z.string().optional(),
  brandId: z.coerce.number().int().positive().optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  sort: z
    .enum(['newest', 'oldest', 'price_asc', 'price_desc'])
    .optional()
    .default('newest'),
  published: z.enum(['true', 'false']).optional(),
  inStock: z.enum(['true', 'false']).optional(),
});

export class QueryProductDto extends createZodDto(QueryProductSchema) {}
export type QueryProductType = z.infer<typeof QueryProductSchema>;
