import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { BrandTranslationModel } from 'src/shared/models/brand-translation.share.model';
import { createPaginatedResponseSchema } from 'src/shared/dtos/pagination.dto';

export const BrandTranslationResponseSchema = BrandTranslationModel.omit({
  deletedAt: true,
  deletedById: true,
  updatedById: true,
});

export class BrandTranslationResponseDto extends createZodDto(BrandTranslationResponseSchema) {}
export type BrandTranslationResponseType = z.infer<typeof BrandTranslationResponseSchema>;

export const BrandTranslationListResponseSchema = createPaginatedResponseSchema(BrandTranslationResponseSchema);

export class BrandTranslationListResponseDto extends createZodDto(BrandTranslationListResponseSchema) {}
export type BrandTranslationListResponseType = z.infer<typeof BrandTranslationListResponseSchema>;
