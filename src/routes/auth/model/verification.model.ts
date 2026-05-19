import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { VerificationCodeType } from 'generated/prisma/enums';

export const VerificationCodeModel = z.object({
  email: z.string().email('Email không hợp lệ'),
  code: z.string().length(6, 'Mã phải gồm 6 số'),
  type: z.nativeEnum(VerificationCodeType),
  expiresAt: z.coerce.date(),
});

export type VerificationType = z.infer<typeof VerificationCodeModel>;

export class VerificationCodeDto extends createZodDto(
  VerificationCodeModel.omit({ code: true, expiresAt: true }),
) {}
