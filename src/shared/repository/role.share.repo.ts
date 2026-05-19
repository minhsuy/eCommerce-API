import { Injectable, OnModuleInit } from '@nestjs/common';
import { RoleName } from 'src/shared/constants/constant';
import { PrismaService } from 'src/shared/services/prisma.service';

@Injectable()
export class RoleShareRepository implements OnModuleInit {
  private clientRoleId: number;

  constructor(private readonly prisma: PrismaService) {
    this.clientRoleId = 0;
  }

  async onModuleInit() {
    const role = await this.prisma.role.findUnique({
      where: { name: RoleName.Client },
    });

    if (!role) {
      throw new Error(`Role CLIENT chưa được seed`);
    }

    this.clientRoleId = role.id;
  }

  getClientRoleId(): number {
    return this.clientRoleId;
  }
}
