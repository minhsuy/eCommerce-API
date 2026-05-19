import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CategoryTranslationModel } from 'src/shared/models/category-translation.share.model';
import { createPaginatedResponseSchema } from 'src/shared/dtos/pagination.dto';

export const CategoryTranslationResponseSchema = CategoryTranslationModel.omit({
  deletedAt: true,
  deletedById: true,
  updatedById: true,
});

export class CategoryTranslationResponseDto extends createZodDto(CategoryTranslationResponseSchema) {}
export type CategoryTranslationResponseType = z.infer<typeof CategoryTranslationResponseSchema>;

export const CategoryTranslationListResponseSchema = createPaginatedResponseSchema(CategoryTranslationResponseSchema);

export class CategoryTranslationListResponseDto extends createZodDto(CategoryTranslationListResponseSchema) {}
export type CategoryTranslationListResponseType = z.infer<typeof CategoryTranslationListResponseSchema>;
