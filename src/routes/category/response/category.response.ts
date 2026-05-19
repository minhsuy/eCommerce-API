import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CategoryModel } from 'src/shared/models/category.share.model';
import { CategoryTranslationModel } from 'src/shared/models/category-translation.share.model';
import { createPaginatedResponseSchema } from 'src/shared/dtos/pagination.dto';

export const CategoryTranslationItemSchema = CategoryTranslationModel.omit({
  deletedAt: true,
  deletedById: true,
  updatedById: true,
});

export const BaseCategoryResponseSchema = CategoryModel.omit({
  deletedAt: true,
  deletedById: true,
  updatedById: true,
}).extend({
  categoryTranslations: z.array(CategoryTranslationItemSchema).optional(),
});

export type CategoryResponseType = z.infer<typeof BaseCategoryResponseSchema> & {
  parentCategory?: CategoryResponseType | null;
  childrenCategories?: CategoryResponseType[];
};

export const CategoryResponseSchema: z.ZodType<CategoryResponseType> = BaseCategoryResponseSchema.extend({
  parentCategory: z.lazy(() => CategoryResponseSchema).nullable().optional(),
  childrenCategories: z.lazy(() => z.array(CategoryResponseSchema)).optional(),
});

export class CategoryResponseDto extends createZodDto(CategoryResponseSchema) {}

export const CategoryListResponseSchema = createPaginatedResponseSchema(CategoryResponseSchema);

export class CategoryListResponseDto extends createZodDto(CategoryListResponseSchema) {}
export type CategoryListResponseType = z.infer<typeof CategoryListResponseSchema>;
