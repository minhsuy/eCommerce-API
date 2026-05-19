import { HTTPMethod } from 'generated/prisma/enums';
import { z } from 'zod';
import { coerceDateNullableSchema, coerceDateSchema } from 'src/shared/models/date.schema';

export const PermissionModel = z.object({
  id: z.number(),
  name: z.string().max(500),
  description: z.string().default(''),
  path: z.string().max(1000),
  method: z.nativeEnum(HTTPMethod),
  module: z.string().max(500).default(''),

  createdById: z.number().nullable().optional(),
  updatedById: z.number().nullable().optional(),
  deletedById: z.number().nullable().optional(),

  deletedAt: coerceDateNullableSchema.optional(),
  createdAt: coerceDateSchema,
  updatedAt: coerceDateSchema,
});

export type PermissionType = z.infer<typeof PermissionModel>;
