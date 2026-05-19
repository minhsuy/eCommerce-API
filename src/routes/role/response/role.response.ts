import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { PermissionModel } from 'src/routes/permission/model/permission.model';
import { RoleModel } from 'src/shared/models/role.share.model';

const PermissionInRoleSchema = PermissionModel.omit({
  deletedAt: true,
  deletedById: true,
  createdById: true,
  updatedById: true,
  createdAt: true,
  updatedAt: true,
});

export const RoleResponseSchema = RoleModel.omit({
  deletedAt: true,
  deletedById: true,
  createdById: true,
  updatedById: true,
}).extend({
  permissions: z.array(PermissionInRoleSchema).optional(),
});

export class RoleResponseDto extends createZodDto(RoleResponseSchema) {}
export type RoleResponseType = z.infer<typeof RoleResponseSchema>;

export const RoleListResponseSchema = z.object({
  data: z.array(RoleResponseSchema),
  total: z.number(),
});

export class RoleListResponseDto extends createZodDto(RoleListResponseSchema) {}
export type RoleListResponseType = z.infer<typeof RoleListResponseSchema>;
