import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from './product.repo';
import {
  CreateProductType,
  QueryProductType,
  UpdateProductType,
} from './dto/product.dto';

@Injectable()
export class ProductManageService {
  constructor(private readonly productRepo: ProductRepository) {}

  async create(data: CreateProductType, userId: number) {
    const { skus, categoryIds, variants, ...productFields } = data;

    // Validate brand exists
    const brand = await this.productRepo.findBrandById(productFields.brandId);
    if (!brand) {
      throw new BadRequestException(`Brand with id ${productFields.brandId} not found`);
    }

    // Validate all categories exist
    const foundCategories = await this.productRepo.findCategoriesByIds(categoryIds);
    if (foundCategories.length !== categoryIds.length) {
      const foundIds = foundCategories.map((c) => c.id);
      const missingIds = categoryIds.filter((id) => !foundIds.includes(id));
      throw new BadRequestException(`Categories not found: [${missingIds.join(', ')}]`);
    }

    return this.productRepo.$transaction((tx) => {
      return tx.product.create({
        data: {
          ...productFields,
          variants: variants as any,
          createdById: userId,
          categories: {
            connect: categoryIds.map((id) => ({ id })),
          },
          skus: {
            create: skus.map((sku) => ({
              ...sku,
              createdById: userId,
            })),
          },
        },
        include: {
          brand: true,
          categories: {
            where: { deletedAt: null },
            select: { id: true, name: true, logo: true },
          },
          skus: { where: { deletedAt: null } },
        },
      });
    });
  }

  async findAll(query: QueryProductType) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const published =
      query.published === 'true'
        ? true
        : query.published === 'false'
          ? false
          : undefined;

    const [data, totalItems] = await Promise.all([
      this.productRepo.findManyManage({
        skip,
        take: limit,
        search: query.search,
        brandId: query.brandId,
        categoryId: query.categoryId,
        published,
      }),
      this.productRepo.countManage({
        search: query.search,
        brandId: query.brandId,
        categoryId: query.categoryId,
        published,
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
    const product = await this.productRepo.findByIdManage(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async update(id: number, data: UpdateProductType, userId: number) {
    const exist = await this.productRepo.findByIdManage(id);
    if (!exist) {
      throw new NotFoundException('Product not found');
    }

    const { skus, categoryIds, variants, ...productFields } = data;

    // Validate brand if provided
    if (productFields.brandId !== undefined) {
      const brand = await this.productRepo.findBrandById(productFields.brandId);
      if (!brand) {
        throw new BadRequestException(`Brand with id ${productFields.brandId} not found`);
      }
    }

    // Validate categories if provided
    if (categoryIds !== undefined) {
      const foundCategories = await this.productRepo.findCategoriesByIds(categoryIds);
      if (foundCategories.length !== categoryIds.length) {
        const foundIds = foundCategories.map((c) => c.id);
        const missingIds = categoryIds.filter((id) => !foundIds.includes(id));
        throw new BadRequestException(`Categories not found: [${missingIds.join(', ')}]`);
      }
    }

    return this.productRepo.$transaction(async (tx) => {
      // ----------- SKU Synchronization -----------
      if (skus !== undefined) {
        const existingSkus = await tx.sKU.findMany({
          where: { productId: id, deletedAt: null },
        });

        const payloadIds = skus
          .filter((s) => s.id !== undefined)
          .map((s) => s.id!);

        // Soft delete: in DB but NOT in payload
        const toDelete = existingSkus.filter((s) => !payloadIds.includes(s.id));
        for (const sku of toDelete) {
          await tx.sKU.update({
            where: { id: sku.id },
            data: { deletedAt: new Date(), deletedById: userId },
          });
        }

        // Update: in DB AND in payload
        const toUpdate = skus.filter((s) => s.id !== undefined);
        for (const sku of toUpdate) {
          const { id: skuId, ...skuData } = sku;
          await tx.sKU.update({
            where: { id: skuId },
            data: { ...skuData, updatedById: userId },
          });
        }

        // Create: in payload but NO id
        const toCreate = skus.filter((s) => s.id === undefined);
        if (toCreate.length > 0) {
          await tx.sKU.createMany({
            data: toCreate.map(({ id: _id, ...sku }) => ({
              ...sku,
              productId: id,
              createdById: userId,
            })),
          });
        }
      }

      // ----------- Update product fields -----------
      const updateData: any = {
        ...productFields,
        updatedById: userId,
        ...(variants !== undefined && { variants: variants as any }),
        ...(categoryIds !== undefined && {
          categories: {
            set: categoryIds.map((categoryId) => ({ id: categoryId })),
          },
        }),
      };

      return tx.product.update({
        where: { id },
        data: updateData,
        include: {
          brand: true,
          categories: {
            where: { deletedAt: null },
            select: { id: true, name: true, logo: true },
          },
          skus: { where: { deletedAt: null } },
        },
      });
    });
  }

  async delete(id: number, userId: number) {
    const exist = await this.productRepo.findByIdManage(id);
    if (!exist) {
      throw new NotFoundException('Product not found');
    }

    await this.productRepo.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: { deletedAt: new Date(), deletedById: userId },
      });
      // Also soft delete all child SKUs
      await tx.sKU.updateMany({
        where: { productId: id, deletedAt: null },
        data: { deletedAt: new Date(), deletedById: userId },
      });
    });

    return { message: 'Deleted successfully' };
  }
}
