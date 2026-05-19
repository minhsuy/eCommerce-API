import { UserStatus } from 'generated/prisma/enums';
import z from 'zod';
import { RoleModel } from './role.share.model';
import { coerceDateNullableSchema, coerceDateSchema } from './date.schema';

export const UserModel = z.object({
  id: z.number(),
  email: z.string(),
  name: z.string(),
  password: z.string(),
  phoneNumber: z.string(),
  avatar: z.string().nullable().optional(),
  status: z.nativeEnum(UserStatus),
  roleId: z.number(),
  totpSecret: z.string().nullable().optional(),
  createdAt: coerceDateSchema,
  updatedAt: coerceDateSchema,
  deletedAt: coerceDateNullableSchema.optional(),
});

export type UserResponseType = z.infer<typeof UserModel>;

export const UserWithRoleSchema = UserModel.extend({
  role: RoleModel.omit({
    createdById: true,
    updatedById: true,
    deletedById: true,
    deletedAt: true,
    createdAt: true,
    updatedAt: true,
  }),
});

export type UserResponseTypeWithRole = z.infer<typeof UserWithRoleSchema>;
