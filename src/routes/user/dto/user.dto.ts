import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { UserModel } from 'src/shared/models/user.share.model';

export const CreateUserSchema = UserModel.pick({
  email: true,
  name: true,
  password: true,
  phoneNumber: true,
  roleId: true,
  status: true,
  avatar: true,
  deletedAt: true,
});

export class CreateUserDto extends createZodDto(CreateUserSchema) {}
export type CreateUserType = z.infer<typeof CreateUserSchema>;

export const UpdateUserSchema = CreateUserSchema.partial();

export class UpdateUserDto extends createZodDto(UpdateUserSchema) {}
export type UpdateUserType = z.infer<typeof UpdateUserSchema>;

export const QueryUserSchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
});

export class QueryUserDto extends createZodDto(QueryUserSchema) {}
export type QueryUserType = z.infer<typeof QueryUserSchema>;
