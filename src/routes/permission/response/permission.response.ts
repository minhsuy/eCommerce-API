import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { PermissionModel } from '../model/permission.model';

export const PermissionResponseSchema = PermissionModel.omit({
  deletedAt: true,
  deletedById: true,
  createdById: true,
  updatedById: true,
});

export class PermissionResponseDto extends createZodDto(
  PermissionResponseSchema,
) {}
export type PermissionResponseType = z.infer<typeof PermissionResponseSchema>;

export const PermissionListResponseSchema = z.object({
  data: z.array(PermissionResponseSchema),
  total: z.number(),
});

export class PermissionListResponseDto extends createZodDto(
  PermissionListResponseSchema,
) {}
export type PermissionListResponseType = z.infer<
  typeof PermissionListResponseSchema
>;
