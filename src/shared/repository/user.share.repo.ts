import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import {
  UserResponseType,
  UserResponseTypeWithRole,
} from '../models/user.share.model';
import { Prisma } from 'generated/prisma/client';

@Injectable()
export class UserShareRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(
    where: Prisma.UserWhereInput,
  ): Promise<UserResponseType | null> {
    return (await this.prisma.user.findFirst({
      where,
    })) as unknown as UserResponseType | null;
  }
  async findUserAndRole(
    where: Prisma.UserWhereInput,
  ): Promise<UserResponseTypeWithRole | null> {
    return (await this.prisma.user.findFirst({
      where,
      include: {
        role: true,
      },
    })) as unknown as UserResponseTypeWithRole | null;
  }
  async updateUser(
    where: Prisma.UserWhereUniqueInput,
    data: Prisma.UserUpdateInput,
  ) {
    return this.prisma.user.update({
      where,
      data,
    });
  }
}
