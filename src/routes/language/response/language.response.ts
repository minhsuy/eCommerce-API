import { createZodDto } from 'nestjs-zod';
import z from 'zod';

export const LanguageResponseSchema = z.object({
  id: z.string(),
  name: z.string(),

  createdAt: z.date(),
  updatedAt: z.date(),
});

export class LanguageResponseDto extends createZodDto(LanguageResponseSchema) {}
export type LanguageResponseType = z.infer<typeof LanguageResponseSchema>;

export const LanguageListResponseSchema = z.object({
  data: z.array(LanguageResponseSchema),
  total: z.number(),
});

export class LanguageListResponseDto extends createZodDto(
  LanguageListResponseSchema,
) {}
export type LanguageListResponseType = z.infer<
  typeof LanguageListResponseSchema
>;
