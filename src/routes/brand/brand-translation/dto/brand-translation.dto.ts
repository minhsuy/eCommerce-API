import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { BrandTranslationModel } from 'src/shared/models/brand-translation.share.model';
import { PaginationQuerySchema } from 'src/shared/dtos/pagination.dto';

export const CreateBrandTranslationSchema = BrandTranslationModel.pick({
  brandId: true,
  languageId: true,
  name: true,
  description: true,
});

export class CreateBrandTranslationDto extends createZodDto(CreateBrandTranslationSchema) {}
export type CreateBrandTranslationType = z.infer<typeof CreateBrandTranslationSchema>;

export const UpdateBrandTranslationSchema = CreateBrandTranslationSchema.omit({ brandId: true, languageId: true }).partial();

export class UpdateBrandTranslationDto extends createZodDto(UpdateBrandTranslationSchema) {}
export type UpdateBrandTranslationType = z.infer<typeof UpdateBrandTranslationSchema>;

export const QueryBrandTranslationSchema = PaginationQuerySchema.extend({
  brandId: z.coerce.number().optional(),
  languageId: z.string().optional(),
});

export class QueryBrandTranslationDto extends createZodDto(QueryBrandTranslationSchema) {}
export type QueryBrandTranslationType = z.infer<typeof QueryBrandTranslationSchema>;
