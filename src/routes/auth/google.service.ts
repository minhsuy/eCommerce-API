import { Injectable, UnauthorizedException } from '@nestjs/common';
import { google } from 'googleapis';
import { envConfig } from 'src/shared/config';
import { UserShareRepository } from 'src/shared/repository/user.share.repo';
import { AuthRepository } from './auth.repo';
import { AuthService } from './auth.service';
import { v4 as uuidv4 } from 'uuid';
import { HashService } from 'src/shared/services/hash.service';
import { LoginTypeResponse } from './response/auth.respone.dto';
import { RoleShareRepository } from 'src/shared/repository/role.share.repo';

@Injectable()
export class GoogleService {
  private oauth2Client: InstanceType<typeof google.auth.OAuth2>;

  constructor(
    private readonly userShareRepository: UserShareRepository,
    private readonly authRepository: AuthRepository,
    private readonly roleShareRepository: RoleShareRepository,
    private readonly authService: AuthService,
    private readonly hashService: HashService,
  ) {
    this.oauth2Client = new google.auth.OAuth2(
      envConfig.GOOGLE_CLIENT_ID,
      envConfig.GOOGLE_CLIENT_SECRET,
      envConfig.GOOGLE_REDIRECT_URI,
    );
  }

  generateAuthUrl({ ip, userAgent }: { ip: string; userAgent: string }) {
    const state = Buffer.from(JSON.stringify({ ip, userAgent })).toString(
      'base64',
    );

    const url = this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: [
        'https://www.googleapis.com/auth/userinfo.profile',
        'https://www.googleapis.com/auth/userinfo.email',
      ],
      prompt: 'consent',
      state,
    });

    return { url };
  }
  private async getGoogleUser(code: string) {
    const { tokens } = await this.oauth2Client.getToken(code);

    if (!tokens?.access_token) {
      throw new UnauthorizedException('Không lấy được token từ Google');
    }

    this.oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({
      auth: this.oauth2Client,
      version: 'v2',
    });

    const { data } = await oauth2.userinfo.get();

    if (!data?.email) {
      throw new UnauthorizedException('Không lấy được email từ Google');
    }

    return {
      email: data.email,
      name: data.name,
      googleId: data.id,
      avatar: data.picture,
    };
  }

  async handleGoogleCallback({
    code,
    state,
  }: {
    code: string;
    state: string;
  }): Promise<LoginTypeResponse | undefined> {
    try {
      let ip = '';
      let userAgent = '';
      try {
        if (state) {
          const decoded = JSON.parse(Buffer.from(state, 'base64').toString());
          ip = decoded?.ip || '';
          userAgent = decoded?.userAgent || '';
        }
      } catch (error) {
        console.error('Error', error);
      }

      const googleUser = await this.getGoogleUser(code);

      if (!googleUser.email) {
        throw new UnauthorizedException('Google không trả email');
      }

      const email = googleUser.email;

      let user = await this.userShareRepository.findUserAndRole({ email });

      if (!user) {
        const randomPassword = uuidv4();
        const hashedPassword = await this.hashService.hash(randomPassword);

        await this.authRepository.createUser({
          email,
          name: googleUser.name ?? '',
          roleId: this.roleShareRepository.getClientRoleId(),
          password: hashedPassword,
          avatar: googleUser.avatar ?? '',
          phoneNumber: '',
          confirmPassword: '',
        });

        user = await this.userShareRepository.findUserAndRole({ email });
      }

      if (!user || !user.role) {
        throw new UnauthorizedException('Không thể tạo user');
      }

      const tokens = await this.authService.generateToken({
        user: {
          ...user,
          roleName: user.role.name,
        } as any,
        ip,
        userAgent,
      });

      return tokens;
    } catch (error) {
      console.error('Google login error:', error);
    }
  }
}
