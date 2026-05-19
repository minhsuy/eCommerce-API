import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BrandTranslationRepository } from './brand-translation.repo';
import { CreateBrandTranslationType, QueryBrandTranslationType, UpdateBrandTranslationType } from './dto/brand-translation.dto';

@Injectable()
export class BrandTranslationService {
  constructor(private readonly brandTranslationRepository: BrandTranslationRepository) {}

  async create(data: CreateBrandTranslationType, userId: number) {
    const existing = await this.brandTranslationRepository.findByBrandAndLanguage(data.brandId, data.languageId);
    if (existing) {
      throw new ConflictException('Brand translation for this language already exists');
    }

    return this.brandTranslationRepository.create({
      ...data,
      createdById: userId,
    });
  }

  async findAll(query: QueryBrandTranslationType) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, totalItems] = await Promise.all([
      this.brandTranslationRepository.findMany({ skip, take: limit, search: query.search, brandId: query.brandId, languageId: query.languageId }),
      this.brandTranslationRepository.count({ search: query.search, brandId: query.brandId, languageId: query.languageId }),
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
      },
    };
  }

  async findOne(id: number) {
    const translation = await this.brandTranslationRepository.findById(id);

    if (!translation) {
      throw new NotFoundException('Brand translation not found');
    }

    return translation;
  }

  async update(id: number, data: UpdateBrandTranslationType, userId: number) {
    const exist = await this.brandTranslationRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Brand translation not found');
    }

    return this.brandTranslationRepository.update(id, {
      ...data,
      updatedById: userId,
    });
  }

  async delete(id: number, userId: number) {
    const exist = await this.brandTranslationRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Brand translation not found');
    }

    await this.brandTranslationRepository.softDelete(id, userId);

    return { message: 'Deleted successfully' };
  }
}
