import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { UserModel } from 'src/shared/models/user.share.model';
import { TwoFAStatusSchema } from '../dto/auth.dto';

export const RegisterResponse = UserModel.omit({ password: true });

export class RegisterResponseDTO extends createZodDto(RegisterResponse) {}

export const LoginResponse = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});
export type LoginTypeResponse = z.infer<typeof LoginResponse>;
export class LoginResponseDTO extends createZodDto(LoginResponse) {}

export class TwoFAStatusResponseDTO extends createZodDto(TwoFAStatusSchema) {}
