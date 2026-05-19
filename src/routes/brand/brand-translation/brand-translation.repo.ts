import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { CreateBrandTranslationType, UpdateBrandTranslationType } from './dto/brand-translation.dto';

@Injectable()
export class BrandTranslationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateBrandTranslationType & { createdById?: number }) {
    return this.prisma.brandTranslation.create({ data });
  }

  async findMany(params: { skip: number; take: number; search?: string; brandId?: number; languageId?: string }) {
    const { skip, take, search, brandId, languageId } = params;

    return this.prisma.brandTranslation.findMany({
      where: {
        deletedAt: null,
        ...(brandId && { brandId }),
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

  async count(params: { search?: string; brandId?: number; languageId?: string }) {
    const { search, brandId, languageId } = params;

    return this.prisma.brandTranslation.count({
      where: {
        deletedAt: null,
        ...(brandId && { brandId }),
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
    return this.prisma.brandTranslation.findFirst({
      where: { id, deletedAt: null },
    });
  }
  
  async findByBrandAndLanguage(brandId: number, languageId: string) {
    return this.prisma.brandTranslation.findFirst({
      where: { brandId, languageId, deletedAt: null },
    });
  }

  async update(id: number, data: UpdateBrandTranslationType & { updatedById?: number }) {
    return this.prisma.brandTranslation.update({
      where: { id },
      data,
    });
  }

  async softDelete(id: number, userId: number) {
    return this.prisma.brandTranslation.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: userId,
      },
    });
  }
}
