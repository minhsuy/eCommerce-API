import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';

// ==================== Include shapes ====================

/**
 * Full cart include used by GET /cart.
 * Groups by seller via sku.createdBy.
 */
const cartItemInclude = {
  sku: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
          images: true,
        },
      },
      createdBy: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  },
} as const;

/**
 * Minimal SKU include needed for stock/publish validation.
 */
const skuForCartInclude = {
  product: {
    select: {
      id: true,
      name: true,
      publishedAt: true,
      deletedAt: true,
    },
  },
  createdBy: {
    select: {
      id: true,
      name: true,
    },
  },
} as const;

@Injectable()
export class CartRepository {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== Cart queries ====================

  async findUserCart(userId: number) {
    return this.prisma.cartItem.findMany({
      where: { userId },
      include: cartItemInclude,
      orderBy: { createdAt: 'asc' },
    });
  }

  async findCartItem(userId: number, skuId: number) {
    return this.prisma.cartItem.findUnique({
      where: { userId_skuId: { userId, skuId } },
    });
  }

  async findCartItemById(id: number) {
    return this.prisma.cartItem.findUnique({
      where: { id },
    });
  }

  async createCartItem(data: { userId: number; skuId: number; quantity: number }) {
    return this.prisma.cartItem.create({ data });
  }

  async updateCartItem(id: number, data: { quantity: number }) {
    return this.prisma.cartItem.update({ where: { id }, data });
  }

  async deleteCartItem(id: number) {
    return this.prisma.cartItem.delete({ where: { id } });
  }

  // ==================== SKU queries ====================

  async findSKUForCart(skuId: number) {
    return this.prisma.sKU.findUnique({
      where: { id: skuId },
      include: skuForCartInclude,
    });
  }
}
