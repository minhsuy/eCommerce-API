import { TwoFactorService } from 'src/shared/services/2fa.service';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { HashService } from 'src/shared/services/hash.service';
import { TokenService } from 'src/shared/services/token.service';
import { Prisma, VerificationCodeType } from 'generated/prisma/client';
import {
  DisableTwoFAType,
  ForgotPasswordType,
  LoginDto,
  RefreshTokenType,
  RegisterDto,
} from './dto/auth.dto';
import { AuthRepository } from './auth.repo';
import { generateVerificationCode } from 'src/shared/helper';
import { VerificationCodeDto } from './model/verification.model';
import { UserShareRepository } from 'src/shared/repository/user.share.repo';
import { VerificationCode } from 'src/shared/constants/constant';
import { EmailService } from 'src/shared/services/email.service';
import { CreateAccessTokenInput } from 'src/shared/types/token.type';
import {
  UserResponseType,
  UserResponseTypeWithRole,
} from 'src/shared/models/user.share.model';
import { RoleShareRepository } from 'src/shared/repository/role.share.repo';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hashService: HashService,
    private readonly tokenService: TokenService,
    private readonly roleShareRepository: RoleShareRepository,
    private readonly authRepository: AuthRepository,
    private readonly userShareRepository: UserShareRepository,
    private readonly emailService: EmailService,
    private readonly twoFactorService: TwoFactorService,
  ) {}

  async register(registerDto: RegisterDto) {
    try {
      const { email, password, code, ...rest } = registerDto;
      const existedUser = await this.userShareRepository.findOne({
        email,
      });

      if (existedUser) {
        throw new ConflictException('Email đã tồn tại');
      }

      const otp = await this.prisma.verificationCode.findFirst({
        where: {
          email,
          type: VerificationCode.Register,
        },
      });

      if (!otp) {
        throw new NotFoundException('OTP không tồn tại');
      }

      if (otp.expiresAt < new Date()) {
        throw new BadRequestException('OTP đã hết hạn');
      }
      if (otp.code !== code) {
        throw new BadRequestException('OTP không đúng');
      }
      const hashedPassword = await this.hashService.hash(password);

      const user = await this.authRepository.createUser({
        email,
        password: hashedPassword,
        ...rest,
        roleId: this.roleShareRepository.getClientRoleId(),
      });
      await this.authRepository.deleteOtpByEmailType({
        email,
        type: VerificationCodeType.REGISTER,
      });

      return user;
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof ConflictException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Email hoặc số điện thoại đã tồn tại');
        }
      }

      console.error(error);
      throw new InternalServerErrorException('Lỗi trong quá trình đăng ký');
    }
  }

  async createOtp(dto: VerificationCodeDto) {
    try {
      const { email, type } = dto;

      const user = await this.userShareRepository.findOne({ email });

      if (type === VerificationCodeType.REGISTER && user) {
        throw new ConflictException('Email đã tồn tại');
      }

      if (type !== VerificationCodeType.REGISTER && !user) {
        throw new NotFoundException('Email chưa được đăng ký');
      }

      const existingOtp = await this.prisma.verificationCode.findFirst({
        where: {
          email,
          type,
          expiresAt: {
            gt: new Date(),
          },
        },
      });

      if (existingOtp) {
        throw new BadRequestException('OTP đã được gửi, vui lòng thử lại sau');
      }

      const code = generateVerificationCode();
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

      await this.authRepository.createOtpCode({
        email,
        type,
        code,
        expiresAt,
      });

      await this.emailService.sendOtp({
        email,
        subject:
          type === VerificationCodeType.REGISTER
            ? 'Xác thực đăng ký tài khoản'
            : 'Mã xác thực của bạn',
        code,
      });

      return {
        message: 'OTP đã được gửi về email của bạn',
      };
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof ConflictException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      console.error(error);

      throw new InternalServerErrorException('Không thể gửi OTP');
    }
  }

  async login({
    loginDto,
    ip,
    userAgent,
  }: {
    loginDto: LoginDto;
    ip: string;
    userAgent: string;
  }) {
    try {
      const { email, password, totpCode, otpCode } = loginDto;
      const user = await this.userShareRepository.findUserAndRole({ email });

      if (!user) {
        throw new UnauthorizedException('Thông tin đăng nhập không chính xác');
      }

      const isPasswordValid = await this.hashService.compare(
        password,
        user.password,
      );
      if (!isPasswordValid) {
        throw new UnauthorizedException('Thông tin đăng nhập không chính xác');
      }

      if (user.totpSecret) {
        if (!totpCode && !otpCode) {
          throw new BadRequestException('Vui lọc nhập mã xác thực');
        }

        let isValid = false;

        if (totpCode) {
          isValid = this.twoFactorService.verify2FA({
            code: totpCode,
            secret: user.totpSecret,
            email: user.email,
          });
        }

        if (!isValid && otpCode) {
          const otp = await this.prisma.verificationCode.findFirst({
            where: {
              email,
              type: VerificationCodeType.LOGIN,
            },
          });
          if (!otp) {
            throw new BadRequestException(
              'OTP không tồn tại, vui lòng gửi lại mã',
            );
          }

          if (otp.expiresAt < new Date()) {
            throw new BadRequestException('OTP đã hết hạn');
          }
          if (otp.code !== otpCode) {
            throw new BadRequestException('OTP không đúng');
          }

          isValid = true;

          await this.authRepository.deleteOtpByEmailType({
            email,
            type: VerificationCodeType.LOGIN,
          });
        }

        if (!isValid) {
          throw new UnauthorizedException('Mã xác thực không đúng');
        }
      }
      const tokens = await this.generateToken({
        user: {
          ...user,
          roleName: user.role.name,
        } as any,
        userAgent,
        ip,
      });

      return {
        ...tokens,
      };
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new InternalServerErrorException('Lỗi hệ thống khi đăng nhập');
    }
  }
  async accessToken(payload: CreateAccessTokenInput): Promise<string> {
    return this.tokenService.generateAccessToken({
      userId: payload.userId,
      deviceId: payload.deviceId,
      roleId: payload.roleId,
      roleName: payload.roleName,
    });
  }
  async refreshToken(params: {
    userId: number;
    deviceId: number;
  }): Promise<string> {
    const { userId, deviceId } = params;

    const refreshToken = await this.tokenService.generateRefreshToken({
      userId,
      deviceId,
    });
    const { exp } = await this.tokenService.verifyRefreshToken(refreshToken);
    await this.authRepository.createRefreshToken({
      token: refreshToken,
      userId,
      deviceId,
      expiresAt: new Date(exp * 1000),
    });
    return refreshToken;
  }
  async generateToken(params: {
    user: UserResponseTypeWithRole;
    userAgent: string;
    ip: string;
  }) {
    const { user, userAgent, ip } = params;

    const device = await this.authRepository.createDevice({
      userId: user.id,
      userAgent,
      ip,
    });

    const [accessToken, refreshToken] = await Promise.all([
      this.accessToken({
        userId: user.id,
        deviceId: device.id,
        roleId: user.roleId,
        roleName: user.role.name,
      }),
      this.refreshToken({
        userId: user.id,
        deviceId: device.id,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  async handleRefreshToken(params: {
    dto: RefreshTokenType;
    ip: string;
    userAgent: string;
  }) {
    const { dto, ip, userAgent } = params;

    try {
      const payload = await this.tokenService.verifyRefreshToken(
        dto.refreshToken,
      );
      const device = await this.authRepository.findDeviceById(payload.deviceId);
      if (!device || !device.isActive) {
        throw new UnauthorizedException(
          'Thiết bị đã bị đăng xuất hoặc bị khóa',
        );
      }
      const savedToken = await this.authRepository.findRefreshToken(
        dto.refreshToken,
      );
      if (!savedToken) {
        throw new UnauthorizedException(
          'Refresh Token không tồn tại hoặc đã được sử dụng',
        );
      }

      const user = await this.userShareRepository.findUserAndRole({
        id: payload.userId,
      });
      if (!user) {
        throw new UnauthorizedException('Người dùng không tồn tại');
      }

      await this.authRepository.deleteRefreshToken(dto.refreshToken);
      await this.authRepository.createDevice({
        userId: payload.userId,
        ip,
        userAgent,
      });

      return await this.generateToken({
        user: {
          ...user,
          roleName: user.role.name,
        } as any,
        userAgent,
        ip,
      });
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException(
        'Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại',
      );
    }
  }

  async logout(dto: RefreshTokenType) {
    try {
      const payload = await this.tokenService.verifyRefreshToken(
        dto.refreshToken,
      );
      if (!payload) {
        throw new BadRequestException('Token không hợp lệ !');
      }
      const savedToken = await this.authRepository.findRefreshToken(
        dto.refreshToken,
      );
      if (!savedToken) {
        throw new BadRequestException(
          'Phiên đăng nhập đã kết thúc hoặc không hợp lệ !',
        );
      }
      const $deleteRefreshToken = this.authRepository.deleteRefreshToken(
        dto.refreshToken,
      );
      const $updateDevice = this.authRepository.updateDevice({
        id: payload.deviceId,
        status: false,
      });
      await Promise.all([$deleteRefreshToken, $updateDevice]);

      return {
        message: 'Đăng xuất thành công!',
      };
    } catch (error: any) {
      if (error instanceof BadRequestException) throw error;

      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new BadRequestException('Dữ liệu không hợp lệ hoặc đã kết thúc');
      }

      if (
        error?.name === 'JsonWebTokenError' ||
        error?.name === 'TokenExpiredError'
      ) {
        throw new BadRequestException('Token không hợp lệ !');
      }
      throw new InternalServerErrorException('Lỗi hệ thống khi đăng xuất');
    }
  }

  async forgotPassword(dto: ForgotPasswordType) {
    try {
      const { email, code, newPassword } = dto;

      const user = await this.userShareRepository.findOne({ email });

      if (!user) {
        throw new NotFoundException('Email chưa được đăng ký');
      }

      const otp = await this.prisma.verificationCode.findUnique({
        where: {
          email_type: {
            email,
            type: VerificationCode.Forgot_Password,
          },
        },
      });

      if (!otp) {
        throw new NotFoundException('OTP không tồn tại');
      }

      if (otp.expiresAt < new Date()) {
        throw new BadRequestException('OTP đã hết hạn');
      }

      if (otp.code !== code) {
        throw new BadRequestException('OTP không đúng');
      }

      const hashedPassword = await this.hashService.hash(newPassword);

      await this.userShareRepository.updateUser(
        { id: user.id },
        { password: hashedPassword },
      );

      await this.authRepository.deleteOtpByEmailType({
        email,
        type: VerificationCodeType.FORGOT_PASSWORD,
      });

      return {
        message: 'Đổi mật khẩu thành công',
      };
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      console.error(error);
      throw new InternalServerErrorException('Lỗi khi đổi mật khẩu');
    }
  }

  async setup2FA(userId: number) {
    const user = await this.userShareRepository.findOne({ id: userId });

    if (!user) {
      throw new BadRequestException('User không tồn tại');
    }
    const { secret, uri } = this.twoFactorService.setup2FA({
      email: user.email,
    });

    await this.userShareRepository.updateUser(
      { id: userId },
      {
        totpSecret: secret,
      },
    );
    return {
      secret,
      uri,
    };
  }
  async disable2FA(userId: number, dto: DisableTwoFAType) {
    const { totpCode, otpCode } = dto;
    const user = await this.userShareRepository.findOne({ id: userId });

    if (!user) {
      throw new NotFoundException('User không tồn tại');
    }

    if (!user.totpSecret) {
      throw new BadRequestException('2FA chưa được bật');
    }

    if (!totpCode && !otpCode) {
      throw new BadRequestException('Vui lòng nhập mã xác thực');
    }

    if (totpCode && otpCode) {
      throw new BadRequestException(
        'Chỉ được nhập 1 trong 2: totpCode hoặc otpCode',
      );
    }

    let isValid = false;
    if (totpCode) {
      isValid = this.twoFactorService.verify2FA({
        code: totpCode,
        secret: user.totpSecret,
        email: user.email,
      });
    }

    if (!isValid && otpCode) {
      const otp = await this.prisma.verificationCode.findFirst({
        where: {
          email: user.email,
          type: VerificationCodeType.DISABLE_2FA,
        },
      });

      if (!otp) {
        throw new BadRequestException('OTP không tồn tại, vui lòng gửi lại mã');
      }

      if (otp.expiresAt < new Date()) {
        throw new BadRequestException('OTP đã hết hạn');
      }

      if (otp.code !== otpCode) {
        throw new BadRequestException('OTP không đúng');
      }

      isValid = true;

      await this.authRepository.deleteOtpByEmailType({
        email: user.email,
        type: VerificationCodeType.DISABLE_2FA,
      });
    }

    if (!isValid) {
      throw new UnauthorizedException('Mã xác thực không đúng');
    }

    await this.userShareRepository.updateUser(
      { id: userId },
      {
        totpSecret: null,
      },
    );
    return {
      message: 'Đã tắt 2FA thành công',
    };
  }
}
