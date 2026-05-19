import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

// ==================== Create ====================

export const CreateCartBodySchema = z.object({
  skuId: z.number().int().positive(),
  quantity: z.number().int().positive({ message: 'quantity must be > 0' }),
});

export class CreateCartBodyDto extends createZodDto(CreateCartBodySchema) {}
export type CreateCartBodyType = z.infer<typeof CreateCartBodySchema>;

// ==================== Update ====================

export const UpdateCartBodySchema = z.object({
  quantity: z.number().int().positive({ message: 'quantity must be > 0' }),
});

export class UpdateCartBodyDto extends createZodDto(UpdateCartBodySchema) {}
export type UpdateCartBodyType = z.infer<typeof UpdateCartBodySchema>;
