import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { Prisma } from 'generated/prisma/client';

const productInclude = {
  brand: true,
  categories: {
    where: { deletedAt: null },
    select: { id: true, name: true, logo: true },
  },
  skus: { where: { deletedAt: null } },
} satisfies Prisma.ProductInclude;

@Injectable()
export class ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  get product() {
    return this.prisma.product;
  }

  get sku() {
    return this.prisma.sKU;
  }

  get $transaction() {
    return this.prisma.$transaction.bind(this.prisma);
  }

  async findBrandById(id: number) {
    return this.prisma.brand.findFirst({ where: { id, deletedAt: null } });
  }

  async findCategoriesByIds(ids: number[]) {
    return this.prisma.category.findMany({
      where: { id: { in: ids }, deletedAt: null },
      select: { id: true },
    });
  }

  // ============ PUBLIC ============

  async findManyPublic(params: {
    skip: number;
    take: number;
    search?: string;
    brandId?: number;
    categoryId?: number;
    sort: 'newest' | 'oldest' | 'price_asc' | 'price_desc';
    inStock?: boolean;
  }) {
    const { skip, take, search, brandId, categoryId, sort, inStock } = params;

    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      publishedAt: { not: null, lte: new Date() },
      ...(search && { name: { contains: search, mode: 'insensitive' } }),
      ...(brandId && { brandId }),
      ...(categoryId && { categories: { some: { id: categoryId, deletedAt: null } } }),
      ...(inStock && { skus: { some: { stock: { gt: 0 }, deletedAt: null } } }),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === 'oldest' ? { createdAt: 'asc' }
      : sort === 'price_asc' ? { basePrice: 'asc' }
      : sort === 'price_desc' ? { basePrice: 'desc' }
      : { createdAt: 'desc' };

    return this.prisma.product.findMany({ where, skip, take, orderBy, include: productInclude });
  }

  async countPublic(params: {
    search?: string;
    brandId?: number;
    categoryId?: number;
    inStock?: boolean;
  }) {
    const { search, brandId, categoryId, inStock } = params;
    return this.prisma.product.count({
      where: {
        deletedAt: null,
        publishedAt: { not: null, lte: new Date() },
        ...(search && { name: { contains: search, mode: 'insensitive' } }),
        ...(brandId && { brandId }),
        ...(categoryId && { categories: { some: { id: categoryId, deletedAt: null } } }),
        ...(inStock && { skus: { some: { stock: { gt: 0 }, deletedAt: null } } }),
      },
    });
  }

  async findByIdPublic(id: number) {
    return this.prisma.product.findFirst({
      where: { id, deletedAt: null, publishedAt: { not: null, lte: new Date() } },
      include: productInclude,
    });
  }

  // ============ MANAGE ============

  async findManyManage(params: {
    skip: number;
    take: number;
    search?: string;
    brandId?: number;
    categoryId?: number;
    published?: boolean;
  }) {
    const { skip, take, search, brandId, categoryId, published } = params;

    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      ...(search && { name: { contains: search, mode: 'insensitive' } }),
      ...(brandId && { brandId }),
      ...(categoryId && { categories: { some: { id: categoryId } } }),
      ...(published === true && { publishedAt: { not: null, lte: new Date() } }),
      ...(published === false && {
        OR: [{ publishedAt: null }, { publishedAt: { gt: new Date() } }],
      }),
    };

    return this.prisma.product.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: productInclude,
    });
  }

  async countManage(params: {
    search?: string;
    brandId?: number;
    categoryId?: number;
    published?: boolean;
  }) {
    const { search, brandId, categoryId, published } = params;
    return this.prisma.product.count({
      where: {
        deletedAt: null,
        ...(search && { name: { contains: search, mode: 'insensitive' } }),
        ...(brandId && { brandId }),
        ...(categoryId && { categories: { some: { id: categoryId } } }),
        ...(published === true && { publishedAt: { not: null, lte: new Date() } }),
        ...(published === false && {
          OR: [{ publishedAt: null }, { publishedAt: { gt: new Date() } }],
        }),
      },
    });
  }

  async findByIdManage(id: number) {
    return this.prisma.product.findFirst({
      where: { id, deletedAt: null },
      include: productInclude,
    });
  }
}
