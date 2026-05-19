import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import {
  CreatePermissionType,
  UpdatePermissionType,
} from './dto/permission.dto';

@Injectable()
export class PermissionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreatePermissionType & { createdById?: number }) {
    return this.prisma.permission.create({
      data,
      include: {
        roles: true,
      },
    });
  }

  async findMany(params: { skip: number; take: number; search?: string }) {
    const { skip, take, search } = params;

    return this.prisma.permission.findMany({
      where: {
        deletedAt: null,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { path: { contains: search, mode: 'insensitive' } },
            { module: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async count(params: { search?: string }) {
    const { search } = params;

    return this.prisma.permission.count({
      where: {
        deletedAt: null,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { path: { contains: search, mode: 'insensitive' } },
            { module: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
    });
  }

  async findById(id: number) {
    return this.prisma.permission.findFirst({
      where: { id, deletedAt: null },
    });
  }

  async update(
    id: number,
    data: UpdatePermissionType & { updatedById?: number },
  ) {
    return this.prisma.permission.update({
      where: { id },
      include: {
        roles: {
          select: {
            id: true,
          },
        },
      },
      data,
    });
  }
  async softDelete(id: number, userId: number) {
    return this.prisma.permission.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: userId,
      },
      include: {
        roles: {
          select: {
            id: true,
          },
        },
      },
    });
  }
}
