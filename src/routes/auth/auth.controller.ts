import { ApiBearerAuth } from '@nestjs/swagger';
import { Body, Controller, Post, Ip, Get, Query, Res } from '@nestjs/common';

import { AuthService } from './auth.service';
import { ZodSerializerDto } from 'nestjs-zod';
import {
  DisableTwoFADto,
  ForgotPasswordDto,
  LoginDto,
  RefreshTokenDto,
  RegisterDto,
} from './dto/auth.dto';
import { VerificationCodeDto } from './model/verification.model';
import {
  LoginResponseDTO,
  RegisterResponseDTO,
  TwoFAStatusResponseDTO,
} from './response/auth.respone.dto';
import { UserAgent } from 'src/shared/decorators/user-agent.decorator';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import { Public } from 'src/shared/decorators/public.decorator';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { GoogleService } from './google.service';
import { Response } from 'express';
import { envConfig } from 'src/shared/config';
import { TwoFactorService } from 'src/shared/services/2fa.service';
import { CheckI18nTranslationsOptions, I18n, I18nContext } from 'nestjs-i18n';
@ApiBearerAuth('access-token')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleService: GoogleService,
    private readonly twoFactorService: TwoFactorService,
  ) {}

  @Public()
  @Post('register')
  @ZodSerializerDto(RegisterResponseDTO)
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('send-otp')
  @ZodSerializerDto(MessageResponseDto)
  otp(@Body() dto: VerificationCodeDto) {
    return this.authService.createOtp(dto);
  }

  @Public()
  @Post('login')
  @ZodSerializerDto(LoginResponseDTO)
  async login(
    @Body() loginDto: LoginDto,
    @Ip() ip: string,
    @UserAgent() userAgent: string,
  ) {
    return this.authService.login({ loginDto, ip, userAgent });
  }
  @Public()
  @Post('refresh-token')
  @ZodSerializerDto(LoginResponseDTO)
  async refreshToken(
    @Body() dto: RefreshTokenDto,
    @Ip() ip: string,
    @UserAgent() userAgent: string,
  ) {
    return await this.authService.handleRefreshToken({ dto, ip, userAgent });
  }

  @Post('logout')
  @ZodSerializerDto(MessageResponseDto)
  async logout(@Body() dto: RefreshTokenDto) {
    return await this.authService.logout(dto);
  }

  // oauth google
  @Public()
  @Get('google-link')
  getGoogleLink(@Ip() ip: string, @UserAgent() userAgent: string) {
    return this.googleService.generateAuthUrl({ ip, userAgent });
  }
  // oauth google callback

  @Public()
  @Get('google/callback')
  async googleCallback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    try {
      const tokens = await this.googleService.handleGoogleCallback({
        code,
        state,
      });

      return res.redirect(
        `${envConfig.GOOGLE_CLIENT_REDIRECT_URI}?accessToken=${tokens?.accessToken}&refreshToken=${tokens?.refreshToken}`,
      );
    } catch (error) {
      console.error('Google callback error:', error);

      return res.redirect(
        `${envConfig.GOOGLE_CLIENT_REDIRECT_URI}?error=google_auth_failed`,
      );
    }
  }
  @Public()
  @Post('forgot-password')
  @ZodSerializerDto(MessageResponseDto)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('2fa/setup')
  @ZodSerializerDto(TwoFAStatusResponseDTO)
  setup2fa(@CurrentUser('userId') userId: number) {
    return this.authService.setup2FA(userId);
  }

  @Post('2fa/disable')
  @ZodSerializerDto(MessageResponseDto)
  disable2FA(
    @CurrentUser('userId') userId: number,
    @Body() dto: DisableTwoFADto,
  ) {
    return this.authService.disable2FA(userId, dto);
  }
}
