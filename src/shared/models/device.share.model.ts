import { z } from 'zod';
import { coerceDateSchema } from './date.schema';

export const DeviceModel = z.object({
  id: z.number(),
  userId: z.number(),
  userAgent: z.string(),
  ip: z.string(),

  lastActive: coerceDateSchema,
  createdAt: coerceDateSchema,

  isActive: z.boolean(),
});

export type DeviceType = z.infer<typeof DeviceModel>;

export const CreateDeviceModel = DeviceModel.omit({
  id: true,
  createdAt: true,
  lastActive: true,
  isActive: true,
});

export type CreateDeviceType = z.infer<typeof CreateDeviceModel>;
