import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CategoryTranslationModel } from 'src/shared/models/category-translation.share.model';
import { PaginationQuerySchema } from 'src/shared/dtos/pagination.dto';

export const CreateCategoryTranslationSchema = CategoryTranslationModel.pick({
  categoryId: true,
  languageId: true,
  name: true,
  description: true,
});

export class CreateCategoryTranslationDto extends createZodDto(CreateCategoryTranslationSchema) {}
export type CreateCategoryTranslationType = z.infer<typeof CreateCategoryTranslationSchema>;

export const UpdateCategoryTranslationSchema = CreateCategoryTranslationSchema.omit({ categoryId: true, languageId: true }).partial();

export class UpdateCategoryTranslationDto extends createZodDto(UpdateCategoryTranslationSchema) {}
export type UpdateCategoryTranslationType = z.infer<typeof UpdateCategoryTranslationSchema>;

export const QueryCategoryTranslationSchema = PaginationQuerySchema.extend({
  categoryId: z.coerce.number().optional(),
  languageId: z.string().optional(),
});

export class QueryCategoryTranslationDto extends createZodDto(QueryCategoryTranslationSchema) {}
export type QueryCategoryTranslationType = z.infer<typeof QueryCategoryTranslationSchema>;
