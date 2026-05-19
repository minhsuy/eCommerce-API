import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CartRepository } from './cart.repository';
import { CreateCartBodyType, UpdateCartBodyType } from './dto/cart.dto';

@Injectable()
export class CartService {
  constructor(private readonly cartRepo: CartRepository) {}

  // ==================== Helpers ====================

  /**
   * Validate that a SKU exists, is not deleted, its product is not deleted,
   * the product is published, and stock is sufficient for the requested quantity.
   */
  private async validateSKU(skuId: number, requestedQty: number) {
    const sku = await this.cartRepo.findSKUForCart(skuId);

    if (!sku) {
      throw new NotFoundException('SKU not found');
    }

    if (sku.deletedAt !== null) {
      throw new NotFoundException('SKU not found');
    }

    const product = sku.product;

    if (product.deletedAt !== null) {
      throw new BadRequestException('Product is not available');
    }

    const now = new Date();
    if (!product.publishedAt || product.publishedAt > now) {
      throw new BadRequestException('Product is not available');
    }

    if (sku.stock <= 0) {
      throw new BadRequestException('Insufficient stock');
    }

    if (requestedQty > sku.stock) {
      throw new BadRequestException('Insufficient stock');
    }

    return sku;
  }

  // ==================== GET /cart ====================

  async getCart(userId: number) {
    const cartItems = await this.cartRepo.findUserCart(userId);

    // Group by seller (sku.createdById)
    const groupMap = new Map<
      number,
      { shop: { id: number; name: string }; items: typeof cartItems }
    >();

    for (const item of cartItems) {
      const seller = item.sku.createdBy;
      if (!groupMap.has(seller.id)) {
        groupMap.set(seller.id, { shop: seller, items: [] });
      }
      groupMap.get(seller.id)!.items.push(item);
    }

    const data = Array.from(groupMap.values()).map((group) => ({
      shop: group.shop,
      items: group.items.map((item) => ({
        cartItemId: item.id,
        quantity: item.quantity,
        sku: {
          id: item.sku.id,
          value: item.sku.value,
          price: item.sku.price,
          image: item.sku.image,
        },
        product: {
          id: item.sku.product.id,
          name: item.sku.product.name,
        },
      })),
    }));

    return { data };
  }

  // ==================== POST /cart ====================

  async addToCart(userId: number, body: CreateCartBodyType) {
    const { skuId, quantity } = body;

    // Validate existence, publish state, and stock
    await this.validateSKU(skuId, quantity);

    // Check for an existing cart item (@@unique([userId, skuId]))
    const existing = await this.cartRepo.findCartItem(userId, skuId);

    if (existing) {
      // Merge quantities – validate merged total against stock
      const mergedQty = existing.quantity + quantity;
      await this.validateSKU(skuId, mergedQty);

      return this.cartRepo.updateCartItem(existing.id, { quantity: mergedQty });
    }

    return this.cartRepo.createCartItem({ userId, skuId, quantity });
  }

  // ==================== PATCH /cart/:id ====================

  async updateCartItem(
    id: number,
    userId: number,
    body: UpdateCartBodyType,
  ) {
    const { quantity } = body;

    // Ownership check
    const cartItem = await this.cartRepo.findCartItemById(id);
    if (!cartItem || cartItem.userId !== userId) {
      throw new ForbiddenException('Cart item does not belong to current user');
    }

    // Validate stock for the new quantity
    await this.validateSKU(cartItem.skuId, quantity);

    return this.cartRepo.updateCartItem(id, { quantity });
  }

  // ==================== DELETE /cart/:id ====================

  async deleteCartItem(id: number, userId: number) {
    const cartItem = await this.cartRepo.findCartItemById(id);
    if (!cartItem || cartItem.userId !== userId) {
      throw new ForbiddenException('Cart item does not belong to current user');
    }

    await this.cartRepo.deleteCartItem(id);
    return { message: 'Deleted successfully' };
  }
}
