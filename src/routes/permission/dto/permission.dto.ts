import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { PermissionModel } from '../model/permission.model';

export const CreatePermissionSchema = PermissionModel.pick({
  name: true,
  description: true,
  path: true,
  method: true,
  module: true,
});

export class CreatePermissionDto extends createZodDto(CreatePermissionSchema) {}
export type CreatePermissionType = z.infer<typeof CreatePermissionSchema>;

export const UpdatePermissionSchema = PermissionModel.pick({
  name: true,
  description: true,
  path: true,
  method: true,
  module: true,
}).partial();

export class UpdatePermissionDto extends createZodDto(UpdatePermissionSchema) {}
export type UpdatePermissionType = z.infer<typeof UpdatePermissionSchema>;

export const QueryPermissionSchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
});

export class QueryPermissionDto extends createZodDto(QueryPermissionSchema) {}
export type QueryPermissionType = z.infer<typeof QueryPermissionSchema>;
