import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';

@Injectable()
export class PermissionShareRepository {
  constructor(private readonly prisma: PrismaService) {}
  async findManyByIds(ids: number[]) {
    return this.prisma.permission.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
  }
}
