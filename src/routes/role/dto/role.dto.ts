import { createZodDto } from 'nestjs-zod';
import { RoleModel } from 'src/shared/models/role.share.model';
import { z } from 'zod';

export const CreateRoleSchema = RoleModel.pick({
  description: true,
  isActive: true,
  name: true,
}).extend({
  permissionIds: z.array(z.number().int().positive()).optional().default([]),
});

export class CreateRoleDto extends createZodDto(CreateRoleSchema) {}
export type CreateRoleType = z.infer<typeof CreateRoleSchema>;

export const UpdateRoleSchema = RoleModel.pick({
  name: true,
  description: true,
  isActive: true,
})
  .partial()
  .extend({
    permissionIds: z.array(z.number().int().positive()).optional(),
  });

export class UpdateRoleDto extends createZodDto(UpdateRoleSchema) {}
export type UpdateRoleType = z.infer<typeof UpdateRoleSchema>;

export const QueryRoleSchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
});

export class QueryRoleDto extends createZodDto(QueryRoleSchema) {}
export type QueryRoleType = z.infer<typeof QueryRoleSchema>;
