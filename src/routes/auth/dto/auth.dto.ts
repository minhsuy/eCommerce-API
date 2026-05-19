import { VerificationCodeType } from 'generated/prisma/enums';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const LoginSchema = z
  .object({
    email: z.string().email('Email không hợp lệ'),
    password: z
      .string()
      .min(8, 'Mật khẩu phải từ 8 ký tự')
      .regex(/[A-Z]/, 'Phải có chữ hoa')
      .regex(/[0-9]/, 'Phải có số'),
    totpCode: z
      .string()
      .length(6, 'Mã TOTP phải đúng 6 ký tự')
      .optional()
      .or(z.literal('')),
    otpCode: z
      .string()
      .length(6, 'Mã OTP phải đúng 6 ký tự')
      .optional()
      .or(z.literal('')),
  })
  .refine(
    (data) => {
      if (!data.totpCode && !data.otpCode) return true;
      const hasTotp = !!data.totpCode;
      const hasOtp = !!data.otpCode;
      return (hasTotp || hasOtp) && !(hasTotp && hasOtp);
    },
    {
      message: 'Bạn chỉ được nhập một trong hai: TOTP hoặc OTP',
      path: ['totpCode'],
    },
  );
export class LoginDto extends createZodDto(LoginSchema) {}

export const RegisterSchema = LoginSchema.extend({
  confirmPassword: z.string(),
  name: z.string().min(2, 'Tên quá ngắn'),
  code: z.string().length(6, 'Mã phải gồm 6 số'),
  avatar: z.string().optional(),
  phoneNumber: z
    .string()
    .regex(/^(0|\+84)[0-9]{9}$/, 'Số điện thoại không hợp lệ'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Mật khẩu xác nhận không khớp',
  path: ['confirmPassword'],
});

export class RegisterDto extends createZodDto(RegisterSchema) {}

export const CreateVerificationCodeSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  code: z.string().length(6, 'Mã phải gồm 6 số'),
  type: z.nativeEnum(VerificationCodeType),
  expiresAt: z.coerce.date(),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string(),
});

export class RefreshTokenDto extends createZodDto(RefreshTokenSchema) {}

export type RefreshTokenType = z.infer<typeof RefreshTokenSchema>;

export const ForgotPasswordSchema = z
  .object({
    email: z.string().email('Email không hợp lệ'),
    code: z.string().length(6, 'Mã phải gồm 6 số'),
    newPassword: z
      .string()
      .min(8, 'Mật khẩu phải từ 8 ký tự')
      .regex(/[A-Z]/, 'Phải có chữ hoa')
      .regex(/[0-9]/, 'Phải có số'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });

export class ForgotPasswordDto extends createZodDto(ForgotPasswordSchema) {}
export type ForgotPasswordType = z.infer<typeof ForgotPasswordSchema>;

export const TwoFAStatusSchema = z.object({
  secret: z.string(),
  uri: z.string(),
});
export type TwoFAStatusType = z.infer<typeof TwoFAStatusSchema>;
export class TwoFAStatusDto extends createZodDto(TwoFAStatusSchema) {}

export const DisableTwoFASchema = z
  .object({
    totpCode: z.string().length(6).optional(),
    otpCode: z.string().length(6).optional(),
  })
  .superRefine((data, ctx) => {
    const hasTotp = !!data.totpCode;
    const hasOtp = !!data.otpCode;

    if (!hasTotp && !hasOtp) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Bạn phải nhập mã xác thực (totpCode hoặc otpCode)',
        path: ['totpCode'],
      });
    }

    if (hasTotp && hasOtp) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Chỉ được nhập 1 trong 2: totpCode hoặc otpCode',
        path: ['totpCode'],
      });
    }
  });
export class DisableTwoFADto extends createZodDto(DisableTwoFASchema) {}
export type DisableTwoFAType = z.infer<typeof DisableTwoFASchema>;
