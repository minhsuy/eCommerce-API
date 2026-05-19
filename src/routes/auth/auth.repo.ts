import { Injectable } from '@nestjs/common';
import { UserStatus, VerificationCodeType } from 'generated/prisma/enums';
import { RegisterDto } from './dto/auth.dto';
import { PrismaService } from 'src/shared/services/prisma.service';
import { VerificationType } from './model/verification.model';
import { CreateDeviceType } from 'src/shared/models/device.share.model';
import { Prisma } from 'generated/prisma/client';
@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(data: Omit<RegisterDto, 'code'> & { roleId: number }) {
    const { confirmPassword, ...rest } = data;
    return await this.prisma.user.create({
      data: {
        ...rest,
        status: UserStatus.ACTIVE,
      },
    });
  }
  async createRefreshToken(data: {
    token: string;
    userId: number;
    deviceId: number;
    expiresAt: Date;
  }) {
    return await this.prisma.refreshToken.create({
      data: {
        token: data.token,
        userId: data.userId,
        deviceId: data.deviceId,
        expiresAt: data.expiresAt,
      },
    });
  }
  async createOtpCode(data: VerificationType): Promise<VerificationType> {
    return this.prisma.verificationCode.upsert({
      where: {
        email_type: {
          email: data.email,
          type: data.type,
        },
      },
      update: {
        code: data.code,
        expiresAt: data.expiresAt,
      },
      create: data,
    });
  }
  async createDevice(data: CreateDeviceType) {
    const existingDevice = await this.prisma.device.findFirst({
      where: {
        userId: data.userId,
        userAgent: data.userAgent,
      },
    });

    if (existingDevice) {
      return await this.prisma.device.update({
        where: { id: existingDevice.id },
        data: {
          ip: data.ip,
          lastActive: new Date(),
          isActive: true,
        },
      });
    }

    return await this.prisma.device.create({ data });
  }
  async findRefreshToken(token: string) {
    return await this.prisma.refreshToken.findUnique({
      where: { token },
    });
  }

  async deleteRefreshToken(token: string) {
    return await this.prisma.refreshToken.delete({
      where: { token },
    });
  }
  async findDeviceById(id: number) {
    return await this.prisma.device.findUnique({
      where: { id },
    });
  }
  async updateDevice({ id, status }: { id: number; status: boolean }) {
    return await this.prisma.device.update({
      where: { id },
      data: {
        isActive: status,
      },
    });
  }

  async deleteOtpByEmailType(params: {
    email: string;
    type: VerificationCodeType;
  }) {
    const { email, type } = params;

    return this.prisma.verificationCode.delete({
      where: {
        email_type: {
          email,
          type: type as any,
        },
      },
    });
  }
}
