import { Global, Module } from '@nestjs/common';
import { PrismaService } from './services/prisma.service';
import { JwtModule } from '@nestjs/jwt';
import { HashService } from './services/hash.service';
import { TokenService } from './services/token.service';
import { UserShareRepository } from './repository/user.share.repo';
import { EmailService } from './services/email.service';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './guards/auth.guard';
import { RolesGuard } from './guards/role.guard';
import { TwoFactorService } from './services/2fa.service';
import { PermissionShareRepository } from './repository/permission.share.repo';
import { PermissionsGuard } from './guards/permission.guard';
import { RoleShareRepository } from './repository/role.share.repo';
import { PaymentShareRepository } from './repository/payment.share.repository';

const provider = [
  PrismaService,
  HashService,
  TokenService,
  UserShareRepository,
  EmailService,
  TwoFactorService,
  RoleShareRepository,
  PermissionShareRepository,
  PaymentShareRepository,
];
@Global()
@Module({
  imports: [JwtModule.register({})],
  providers: [
    ...provider,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,
    },
  ],
  exports: [...provider],
})
export class SharedModule {}
