import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { BrandModel } from 'src/shared/models/brand.share.model';
import { BrandTranslationModel } from 'src/shared/models/brand-translation.share.model';
import { createPaginatedResponseSchema } from 'src/shared/dtos/pagination.dto';

export const BrandTranslationItemSchema = BrandTranslationModel.omit({
  deletedAt: true,
  deletedById: true,
  updatedById: true,
});

export const BrandResponseSchema = BrandModel.omit({
  deletedAt: true,
  deletedById: true,
  updatedById: true,
}).extend({
  brandTranslations: z.array(BrandTranslationItemSchema).optional(),
});

export class BrandResponseDto extends createZodDto(BrandResponseSchema) {}
export type BrandResponseType = z.infer<typeof BrandResponseSchema>;

export const BrandListResponseSchema = createPaginatedResponseSchema(BrandResponseSchema);

export class BrandListResponseDto extends createZodDto(BrandListResponseSchema) {}
export type BrandListResponseType = z.infer<typeof BrandListResponseSchema>;
