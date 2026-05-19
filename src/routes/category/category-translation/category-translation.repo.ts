import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { CreateCategoryTranslationType, UpdateCategoryTranslationType } from './dto/category-translation.dto';

@Injectable()
export class CategoryTranslationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCategoryTranslationType & { createdById?: number }) {
    return this.prisma.categoryTranslation.create({ data });
  }

  async findMany(params: { skip: number; take: number; search?: string; categoryId?: number; languageId?: string }) {
    const { skip, take, search, categoryId, languageId } = params;

    return this.prisma.categoryTranslation.findMany({
      where: {
        deletedAt: null,
        ...(categoryId && { categoryId }),
        ...(languageId && { languageId }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async count(params: { search?: string; categoryId?: number; languageId?: string }) {
    const { search, categoryId, languageId } = params;

    return this.prisma.categoryTranslation.count({
      where: {
        deletedAt: null,
        ...(categoryId && { categoryId }),
        ...(languageId && { languageId }),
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
    return this.prisma.categoryTranslation.findFirst({
      where: { id, deletedAt: null },
    });
  }
  
  async findByCategoryAndLanguage(categoryId: number, languageId: string) {
    return this.prisma.categoryTranslation.findFirst({
      where: { categoryId, languageId, deletedAt: null },
    });
  }

  async update(id: number, data: UpdateCategoryTranslationType & { updatedById?: number }) {
    return this.prisma.categoryTranslation.update({
      where: { id },
      data,
    });
  }

  async softDelete(id: number, userId: number) {
    return this.prisma.categoryTranslation.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: userId,
      },
    });
  }
}
