import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateLanguageSchema = z.object({
  id: z.string().max(10),
  name: z.string().max(500),
});

export class CreateLanguageDto extends createZodDto(CreateLanguageSchema) {}
export type CreateLanguageType = z.infer<typeof CreateLanguageSchema>;

export const UpdateLanguageSchema = z.object({
  name: z.string().max(500),
});

export class UpdateLanguageDto extends createZodDto(UpdateLanguageSchema) {}
export type UpdateLanguageType = z.infer<typeof UpdateLanguageSchema>;

export const QueryLanguageSchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
});

export class QueryLanguageDto extends createZodDto(QueryLanguageSchema) {}
export type QueryLanguageType = z.infer<typeof QueryLanguageSchema>;
