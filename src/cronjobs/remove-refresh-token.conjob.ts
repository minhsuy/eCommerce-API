import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from 'src/shared/services/prisma.service';

@Injectable()
export class RemoveRefreshTokenCronjob {
  constructor(private readonly prisma: PrismaService) {}
  private readonly logger = new Logger(RemoveRefreshTokenCronjob.name);

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async removeRefreshToken() {
    const expiredTokens = await this.prisma.refreshToken.deleteMany({
      where: {
        expiresAt: {
          lte: new Date(),
        },
      },
    });
    this.logger.log(`Remove refresh token ${expiredTokens.count} items`);
  }
}
