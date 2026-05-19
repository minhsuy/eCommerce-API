import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from './product.repo';
import { QueryProductType } from './dto/product.dto';

@Injectable()
export class ProductService {
  constructor(private readonly productRepo: ProductRepository) {}

  async findAll(query: QueryProductType) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const inStock = query.inStock === 'true' ? true : undefined;

    const [data, totalItems] = await Promise.all([
      this.productRepo.findManyPublic({
        skip,
        take: limit,
        search: query.search,
        brandId: query.brandId,
        categoryId: query.categoryId,
        sort: query.sort ?? 'newest',
        inStock,
      }),
      this.productRepo.countPublic({
        search: query.search,
        brandId: query.brandId,
        categoryId: query.categoryId,
        inStock,
      }),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    };
  }

  async findOne(id: number) {
    const product = await this.productRepo.findByIdPublic(id);
    if (!product) {
      throw new NotFoundException('Product not found or not yet published');
    }
    return product;
  }
}
