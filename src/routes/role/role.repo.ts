import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { CreateRoleType, UpdateRoleType } from './dto/role.dto';

@Injectable()
export class RoleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    data: Omit<CreateRoleType, 'permissionIds'> & {
      createdById?: number;
      permissionIds?: number[];
    },
  ) {
    const { permissionIds = [], createdById, ...rest } = data;

    return this.prisma.role.create({
      data: {
        ...rest,
        createdById,
        permissions: {
          connect: permissionIds.map((id) => ({ id })),
        },
      },
      include: {
        permissions: {
          where: {
            deletedAt: null,
          },
        },
      },
    });
  }

  async findMany(params: { skip: number; take: number; search?: string }) {
    const { skip, take, search } = params;

    return this.prisma.role.findMany({
      where: {
        deletedAt: null,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      include: { permissions: true },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async count(params: { search?: string }) {
    const { search } = params;

    return this.prisma.role.count({
      where: {
        deletedAt: null,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
    });
  }

  async findById(id: number) {
    return this.prisma.role.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        permissions: {
          where: {
            deletedAt: null,
          },
        },
      },
    });
  }

  async findByName(name: string) {
    return this.prisma.role.findFirst({
      where: { name, deletedAt: null },
    });
  }

  async update(
    id: number,
    data: Omit<UpdateRoleType, 'permissionIds'> & {
      updatedById?: number;
      permissionIds?: number[];
    },
  ) {
    const { permissionIds, updatedById, ...rest } = data;

    return this.prisma.role.update({
      where: {
        id,
      },

      data: {
        ...rest,
        updatedById,

        ...(permissionIds !== undefined && {
          permissions: {
            set: permissionIds.map((id) => ({
              id,
            })),
          },
        }),
      },

      include: {
        permissions: {
          where: {
            deletedAt: null,
          },
        },
      },
    });
  }

  async softDelete(id: number, userId: number) {
    return this.prisma.role.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: userId,
      },
    });
  }
}
