import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CategoryModel } from 'src/shared/models/category.share.model';
import { PaginationQuerySchema } from 'src/shared/dtos/pagination.dto';

export const CreateCategorySchema = CategoryModel.pick({
  name: true,
  logo: true,
  parentCategoryId: true,
});

export class CreateCategoryDto extends createZodDto(CreateCategorySchema) {}
export type CreateCategoryType = z.infer<typeof CreateCategorySchema>;

export const UpdateCategorySchema = CreateCategorySchema.partial();

export class UpdateCategoryDto extends createZodDto(UpdateCategorySchema) {}
export type UpdateCategoryType = z.infer<typeof UpdateCategorySchema>;

export class QueryCategoryDto extends createZodDto(PaginationQuerySchema) {}
export type QueryCategoryType = z.infer<typeof PaginationQuerySchema>;
