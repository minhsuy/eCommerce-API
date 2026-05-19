import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { CreateBrandType, UpdateBrandType } from './dto/brand.dto';

@Injectable()
export class BrandRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateBrandType & { createdById?: number }) {
    return this.prisma.brand.create({ data });
  }

  async findMany(params: { skip: number; take: number; search?: string }) {
    const { skip, take, search } = params;

    return this.prisma.brand.findMany({
      where: {
        deletedAt: null,
        ...(search && {
          name: { contains: search, mode: 'insensitive' },
        }),
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        brandTranslations: {
          where: { deletedAt: null },
        },
      },
    });
  }

  async count(params: { search?: string }) {
    const { search } = params;

    return this.prisma.brand.count({
      where: {
        deletedAt: null,
        ...(search && {
          name: { contains: search, mode: 'insensitive' },
        }),
      },
    });
  }

  async findById(id: number) {
    return this.prisma.brand.findFirst({
      where: { id, deletedAt: null },
      include: {
        brandTranslations: {
          where: { deletedAt: null },
        },
      },
    });
  }

  async update(id: number, data: UpdateBrandType & { updatedById?: number }) {
    return this.prisma.brand.update({
      where: { id },
      data,
    });
  }

  async softDelete(id: number, userId: number) {
    return this.prisma.brand.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: userId,
      },
    });
  }
}
