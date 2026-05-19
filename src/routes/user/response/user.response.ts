import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { UserWithRoleSchema } from 'src/shared/models/user.share.model';

export const UserResponseSchema = UserWithRoleSchema.omit({
  password: true,
  totpSecret: true,
  deletedAt: true,
});

export class UserResponseDto extends createZodDto(UserResponseSchema) {}
export type UserResponseType = z.infer<typeof UserResponseSchema>;

export const UserListResponseSchema = z.object({
  data: z.array(UserResponseSchema),
  total: z.number(),
});

export class UserListResponseDto extends createZodDto(UserListResponseSchema) {}
export type UserListResponseType = z.infer<typeof UserListResponseSchema>;
