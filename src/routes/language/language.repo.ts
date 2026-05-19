import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';

@Injectable()
export class LanguageRepository {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE
  async create(data: { id: string; name: string; createdById?: number }) {
    return this.prisma.language.create({
      data,
    });
  }

  // FIND MANY
  async findMany(params: { skip: number; take: number; search?: string }) {
    const { skip, take, search } = params;

    return this.prisma.language.findMany({
      where: {
        deletedAt: null,
        ...(search && {
          name: {
            contains: search,
            mode: 'insensitive',
          },
        }),
      },
      skip,
      take,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // COUNT
  async count(params: { search?: string }) {
    const { search } = params;

    return this.prisma.language.count({
      where: {
        deletedAt: null,
        ...(search && {
          name: {
            contains: search,
            mode: 'insensitive',
          },
        }),
      },
    });
  }

  // FIND ONE
  async findById(id: string) {
    return this.prisma.language.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });
  }

  // UPDATE
  async update(
    id: string,
    data: {
      name: string;
      updatedById?: number;
    },
  ) {
    return this.prisma.language.update({
      where: { id },
      data,
    });
  }

  // SOFT DELETE
  async softDelete(id: string, userId: number) {
    return this.prisma.language.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: userId,
      },
    });
  }
}
