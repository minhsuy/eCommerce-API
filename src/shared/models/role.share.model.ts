import { z } from 'zod';
import { PermissionModel } from 'src/routes/permission/model/permission.model';
import { coerceDateNullableSchema, coerceDateSchema } from './date.schema';

export const RoleModel = z.object({
  id: z.number(),
  name: z.string().max(500),
  description: z.string().default(''),
  isActive: z.boolean().default(true),

  permissions: z.array(PermissionModel).optional(),

  createdById: z.number().nullable().optional(),
  updatedById: z.number().nullable().optional(),
  deletedById: z.number().nullable().optional(),

  deletedAt: coerceDateNullableSchema.optional(),
  createdAt: coerceDateSchema,
  updatedAt: coerceDateSchema,
});

export type RoleType = z.infer<typeof RoleModel>;
