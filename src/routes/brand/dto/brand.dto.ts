import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { BrandModel } from 'src/shared/models/brand.share.model';
import { PaginationQuerySchema } from 'src/shared/dtos/pagination.dto';

export const CreateBrandSchema = BrandModel.pick({
  name: true,
  logo: true,
});

export class CreateBrandDto extends createZodDto(CreateBrandSchema) {}
export type CreateBrandType = z.infer<typeof CreateBrandSchema>;

export const UpdateBrandSchema = CreateBrandSchema.partial();

export class UpdateBrandDto extends createZodDto(UpdateBrandSchema) {}
export type UpdateBrandType = z.infer<typeof UpdateBrandSchema>;

export class QueryBrandDto extends createZodDto(PaginationQuerySchema) {}
export type QueryBrandType = z.infer<typeof PaginationQuerySchema>;
