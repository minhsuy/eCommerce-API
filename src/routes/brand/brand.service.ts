import { Injectable, NotFoundException } from '@nestjs/common';
import { BrandRepository } from './brand.repo';
import { CreateBrandType, QueryBrandType, UpdateBrandType } from './dto/brand.dto';

@Injectable()
export class BrandService {
  constructor(private readonly brandRepository: BrandRepository) {}

  async create(data: CreateBrandType, userId: number) {
    return this.brandRepository.create({
      ...data,
      createdById: userId,
    });
  }

  async findAll(query: QueryBrandType) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, totalItems] = await Promise.all([
      this.brandRepository.findMany({ skip, take: limit, search: query.search }),
      this.brandRepository.count({ search: query.search }),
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
    const brand = await this.brandRepository.findById(id);

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }

  async update(id: number, data: UpdateBrandType, userId: number) {
    const exist = await this.brandRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Brand not found');
    }

    return this.brandRepository.update(id, {
      ...data,
      updatedById: userId,
    });
  }

  async delete(id: number, userId: number) {
    const exist = await this.brandRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Brand not found');
    }

    await this.brandRepository.softDelete(id, userId);

    return { message: 'Deleted successfully' };
  }
}
