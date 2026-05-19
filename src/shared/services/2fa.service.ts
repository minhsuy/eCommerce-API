import { Injectable } from '@nestjs/common';
import * as OTPAuth from 'otpauth';
import { AuthRepository } from 'src/routes/auth/auth.repo';
import { TwoFAStatusType } from 'src/routes/auth/dto/auth.dto';

@Injectable()
export class TwoFactorService {
  constructor() {}
  setup2FA({ email }: { email: string }): TwoFAStatusType {
    const secret = new OTPAuth.Secret({ size: 20 });
    const totp = new OTPAuth.TOTP({
      issuer: 'Ecommerce Platform',
      label: email,
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: secret || new OTPAuth.Secret(),
    });
    return {
      secret: secret.base32,
      uri: totp.toString(),
    };
  }

  verify2FA({
    code,
    secret,
    email,
  }: {
    code: string;
    secret: string;
    email?: string;
  }): boolean {
    if (!secret || !code) return false;

    try {
      const totp = new OTPAuth.TOTP({
        issuer: 'Ecommerce Platform',
        label: email,
        secret: OTPAuth.Secret.fromBase32(secret),
        digits: 6,
        period: 30,
        algorithm: 'SHA1',
      });

      const delta = totp.validate({
        token: code,
        window: 1,
      });

      return delta !== null;
    } catch (error) {
      return false;
    }
  }
}
