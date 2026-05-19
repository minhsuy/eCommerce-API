import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CategoryTranslationRepository } from './category-translation.repo';
import {
  CreateCategoryTranslationType,
  QueryCategoryTranslationType,
  UpdateCategoryTranslationType,
} from './dto/category-translation.dto';

@Injectable()
export class CategoryTranslationService {
  constructor(
    private readonly categoryTranslationRepository: CategoryTranslationRepository,
  ) {}

  async create(data: CreateCategoryTranslationType, userId: number) {
    const existing =
      await this.categoryTranslationRepository.findByCategoryAndLanguage(
        data.categoryId,
        data.languageId,
      );
    if (existing) {
      throw new ConflictException(
        'Category translation for this language already exists',
      );
    }

    return this.categoryTranslationRepository.create({
      ...data,
      createdById: userId,
    });
  }

  async findAll(query: QueryCategoryTranslationType) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, totalItems] = await Promise.all([
      this.categoryTranslationRepository.findMany({
        skip,
        take: limit,
        search: query.search,
        categoryId: query.categoryId,
        languageId: query.languageId,
      }),
      this.categoryTranslationRepository.count({
        search: query.search,
        categoryId: query.categoryId,
        languageId: query.languageId,
      }),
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
    const translation = await this.categoryTranslationRepository.findById(id);

    if (!translation) {
      throw new NotFoundException('Category translation not found');
    }

    return translation;
  }

  async update(
    id: number,
    data: UpdateCategoryTranslationType,
    userId: number,
  ) {
    const exist = await this.categoryTranslationRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Category translation not found');
    }

    return this.categoryTranslationRepository.update(id, {
      ...data,
      updatedById: userId,
    });
  }

  async delete(id: number, userId: number) {
    const exist = await this.categoryTranslationRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Category translation not found');
    }

    await this.categoryTranslationRepository.softDelete(id, userId);

    return { message: 'Deleted successfully' };
  }
}
