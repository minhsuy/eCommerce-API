import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { UserModel } from 'src/shared/models/user.share.model';

export const UpdateProfileSchema = UserModel.pick({
  name: true,
  phoneNumber: true,
  avatar: true,
}).partial();

export class UpdateProfileDto extends createZodDto(UpdateProfileSchema) {}
export type UpdateProfileType = z.infer<typeof UpdateProfileSchema>;

export const ChangePasswordSchema = z
  .object({
    oldPassword: z.string(),
    newPassword: z
      .string()
      .min(8, 'Mật khẩu phải từ 8 ký tự')
      .regex(/[A-Z]/, 'Phải có chữ hoa')
      .regex(/[0-9]/, 'Phải có số'),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });

export class ChangePasswordDto extends createZodDto(ChangePasswordSchema) {}
export type ChangePasswordType = z.infer<typeof ChangePasswordSchema>;
