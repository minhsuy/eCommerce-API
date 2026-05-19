import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { UserWithRoleSchema } from 'src/shared/models/user.share.model';

export const ProfileResponseSchema = UserWithRoleSchema.omit({
  password: true,
  totpSecret: true,
  deletedAt: true,
});

export class ProfileResponseDto extends createZodDto(ProfileResponseSchema) {}
export type ProfileResponseType = z.infer<typeof ProfileResponseSchema>;
