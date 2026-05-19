import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CategoryRepository } from './category.repo';
import { CreateCategoryType, QueryCategoryType, UpdateCategoryType } from './dto/category.dto';

@Injectable()
export class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async create(data: CreateCategoryType, userId: number) {
    if (data.parentCategoryId) {
      const parent = await this.categoryRepository.findById(data.parentCategoryId);
      if (!parent) {
        throw new BadRequestException('Invalid parent category');
      }
    }

    return this.categoryRepository.create({
      ...data,
      createdById: userId,
    });
  }

  async findAll(query: QueryCategoryType) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, totalItems] = await Promise.all([
      this.categoryRepository.findMany({ skip, take: limit, search: query.search }),
      this.categoryRepository.count({ search: query.search }),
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
    const category = await this.categoryRepository.findById(id);

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async update(id: number, data: UpdateCategoryType, userId: number) {
    const exist = await this.categoryRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Category not found');
    }

    if (data.parentCategoryId !== undefined) {
      if (data.parentCategoryId === id) {
        throw new BadRequestException('A category cannot be its own parent');
      }

      if (data.parentCategoryId) {
        const parent = await this.categoryRepository.findById(data.parentCategoryId);
        if (!parent) {
          throw new BadRequestException('Invalid parent category');
        }

        // Circular dependency check (checking upwards)
        let currentParentId: number | null = data.parentCategoryId;
        while (currentParentId) {
          if (currentParentId === id) {
            throw new BadRequestException('Circular parent dependency detected');
          }
          const currentParent = await this.categoryRepository.findById(currentParentId);
          currentParentId = currentParent?.parentCategoryId ?? null;
        }
      }
    }

    return this.categoryRepository.update(id, {
      ...data,
      updatedById: userId,
    });
  }

  async delete(id: number, userId: number) {
    const exist = await this.categoryRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Category not found');
    }

    await this.categoryRepository.softDelete(id, userId);

    return { message: 'Deleted successfully' };
  }
}
