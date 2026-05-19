import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ProductModel } from '../model/product.model';
import { SKUModel } from '../model/sku.model';
import { VariantSchema } from '../dto/product.dto';
import { createPaginatedResponseSchema } from 'src/shared/dtos/pagination.dto';

// ----------- Brand & Category inline (avoid circular imports) -----------
const BrandInlineSchema = z.object({
  id: z.number(),
  name: z.string(),
  logo: z.string(),
});

const CategoryInlineSchema = z.object({
  id: z.number(),
  name: z.string(),
  logo: z.string().nullable(),
});

// ----------- SKU Response (omit sensitive audit fields) -----------
export const SKUResponseSchema = SKUModel.omit({
  deletedAt: true,
  deletedById: true,
  updatedById: true,
  createdById: true,
});

export type SKUResponseType = z.infer<typeof SKUResponseSchema>;

// ----------- Product Response (base fields + extended relations) -----------
export const ProductResponseSchema = ProductModel.omit({
  deletedAt: true,
  deletedById: true,
  updatedById: true,
  createdById: true,
}).extend({
  variants: z.array(VariantSchema),
  brand: BrandInlineSchema.optional(),
  categories: z.array(CategoryInlineSchema).optional(),
  skus: z.array(SKUResponseSchema).optional(),
});

export class ProductResponseDto extends createZodDto(ProductResponseSchema) {}
export type ProductResponseType = z.infer<typeof ProductResponseSchema>;

// ----------- Paginated List Response -----------
export const ProductListResponseSchema = createPaginatedResponseSchema(ProductResponseSchema);

export class ProductListResponseDto extends createZodDto(ProductListResponseSchema) {}
export type ProductListResponseType = z.infer<typeof ProductListResponseSchema>;
