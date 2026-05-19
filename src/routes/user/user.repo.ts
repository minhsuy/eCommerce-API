import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { CreateUserType, UpdateUserType } from './dto/user.dto';

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserType & { createdById: number }) {
    return this.prisma.user.create({
      data,
      include: { role: true },
    });
  }

  async findMany(params: { skip: number; take: number; search?: string }) {
    const { skip, take, search } = params;

    return this.prisma.user.findMany({
      where: {
        deletedAt: null,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phoneNumber: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      include: { role: true },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async count(params: { search?: string }) {
    const { search } = params;

    return this.prisma.user.count({
      where: {
        deletedAt: null,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phoneNumber: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
    });
  }

  async findById(id: number) {
    return this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: { role: true },
    });
  }
  async findByIdForUpdate(id: number) {
    return this.prisma.user.findFirst({
      where: { id },
      include: { role: true },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
  }

  async update(id: number, data: UpdateUserType & { updatedById: number }) {
    return this.prisma.user.update({
      where: { id },
      data,
      include: { role: true },
    });
  }

  async softDelete(id: number, deletedById: number) {
    return this.prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById,
      },
    });
  }
}
