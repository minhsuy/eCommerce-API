import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { CreateCategoryType, UpdateCategoryType } from './dto/category.dto';

@Injectable()
export class CategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCategoryType & { createdById?: number }) {
    return this.prisma.category.create({ data });
  }

  async findMany(params: { skip: number; take: number; search?: string }) {
    const { skip, take, search } = params;

    return this.prisma.category.findMany({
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
        categoryTranslations: {
          where: { deletedAt: null },
        },
      },
    });
  }

  async count(params: { search?: string }) {
    const { search } = params;

    return this.prisma.category.count({
      where: {
        deletedAt: null,
        ...(search && {
          name: { contains: search, mode: 'insensitive' },
        }),
      },
    });
  }

  async findById(id: number) {
    return this.prisma.category.findFirst({
      where: { id, deletedAt: null },
      include: {
        categoryTranslations: {
          where: { deletedAt: null },
        },
        parentCategory: {
          where: { deletedAt: null },
        },
        childrenCategories: {
          where: { deletedAt: null },
        },
      },
    });
  }

  async update(id: number, data: UpdateCategoryType & { updatedById?: number }) {
    return this.prisma.category.update({
      where: { id },
      data,
    });
  }

  async softDelete(id: number, userId: number) {
    return this.prisma.category.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: userId,
      },
    });
  }
}
