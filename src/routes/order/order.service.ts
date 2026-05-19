import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderRepository } from './order.repository';
import {
  CreateOrderBodyType,
  UpdateOrderStatusBodyType,
} from './dto/order.dto';
import { RoleName } from 'src/shared/constants/constant';
import { OrderProducer } from './order.producer';

@Injectable()
export class OrderService {
  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly orderProducer: OrderProducer,
  ) {}

  // ==================== GET /orders ====================

  async findOrders(userId: number, roleName: string) {
    if (roleName === RoleName.Admin) {
      return { data: await this.orderRepo.findAllOrders() };
    }

    if (roleName === RoleName.Seller) {
      return { data: await this.orderRepo.findSellerOrders(userId) };
    }

    // CLIENT and all others — own orders only
    return { data: await this.orderRepo.findMyOrders(userId) };
  }

  // ==================== GET /orders/:id ====================

  async findOne(id: number, userId: number, roleName: string) {
    const order = await this.orderRepo.findOrderById(id);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Admin sees everything
    if (roleName === RoleName.Admin) {
      return order;
    }

    // Seller sees orders belonging to their shop
    if (roleName === RoleName.Seller) {
      if (order.shopId !== userId) {
        throw new ForbiddenException('You do not have access to this order');
      }
      return order;
    }

    // Client sees own orders only
    if (order.userId !== userId) {
      throw new ForbiddenException('You do not have access to this order');
    }

    return order;
  }

  // ==================== POST /orders ====================

  /**
   * Production checkout flow (partial cart, multi-vendor):
   *
   * Pre-transaction:
   *  1. Reject duplicate cartItemIds (fast-fail before any DB hit)
   *  2. Load only the selected CartItems (with SKU + Product + seller)
   *  3. Validate existence — ensure all requested IDs were found
   *  4. Validate ownership — each item must belong to the current user
   *  5. Validate SKU / Product state (deleted, published, stock)
   *  6. Group items by seller (sku.createdById) → one Order per seller
   *
   * Inside $transaction (atomic):
   *  7. Create Payment (status: PENDING)
   *  8. For each seller group:
   *     a. Create Order linked to Payment
   *     b. For each item:
   *        - Re-validate stock inside tx (prevent overselling race)
   *        - Create ProductSKUSnapshot (immutable history record)
   *        - Decrement SKU stock
   *  9. Delete ONLY the checked-out CartItems (not the entire cart)
   * 10. Return { payment, orders }
   */
  async createOrders(userId: number, body: CreateOrderBodyType) {
    const { cartItemIds, receiver } = body;

    // ── 1. Duplicate IDs guard (already enforced by Zod refine, belt-and-suspenders) ──
    const uniqueIds = [...new Set(cartItemIds)];
    if (uniqueIds.length !== cartItemIds.length) {
      throw new BadRequestException(
        'cartItemIds must not contain duplicate values',
      );
    }

    // ── 2. Load selected CartItems ────────────────────────────────────────────
    const cartItems = await this.orderRepo.findCheckoutCartItems(
      userId,
      cartItemIds,
    );

    // ── 3. Existence check — all requested IDs must resolve to real items ─────
    if (cartItems.length !== cartItemIds.length) {
      // Find which IDs were not returned to give a useful error
      const foundIds = new Set(cartItems.map((i) => i.id));
      const missingIds = cartItemIds.filter((id) => !foundIds.has(id));
      throw new BadRequestException(
        `Cart item(s) not found or do not belong to you: [${missingIds.join(', ')}]`,
      );
    }

    // ── 4 – 5. Validate each item ────────────────────────────────────────────
    const now = new Date();

    for (const item of cartItems) {
      const sku = item.sku;
      const product = sku.product;

      // Ownership — redundant after the userId filter in the query,
      // but kept as an explicit guard against logic drift.
      if (item.userId !== userId) {
        throw new ForbiddenException(
          `Cart item ${item.id} does not belong to the current user`,
        );
      }

      // SKU soft-deleted
      if (sku.deletedAt !== null) {
        throw new BadRequestException(
          `SKU "${sku.value}" is no longer available`,
        );
      }

      // Product soft-deleted
      if (product.deletedAt !== null) {
        throw new BadRequestException(
          `Product "${product.name}" has been removed`,
        );
      }

      // Product not yet published
      if (!product.publishedAt || product.publishedAt > now) {
        throw new BadRequestException(
          `Product "${product.name}" is not available for purchase`,
        );
      }

      // Out of stock
      if (sku.stock <= 0) {
        throw new BadRequestException(`SKU "${sku.value}" is out of stock`);
      }

      // Requested quantity exceeds available stock
      if (item.quantity > sku.stock) {
        throw new BadRequestException(
          `Insufficient stock for "${sku.value}": requested ${item.quantity}, available ${sku.stock}`,
        );
      }
    }

    // ── 6. Group cart items by seller ────────────────────────────────────────
    // Each unique seller (sku.createdById) gets their own Order record.
    // This is the multi-vendor split-order pattern used by Shopee/Lazada.
    const sellerMap = new Map<
      number,
      { sellerId: number; items: typeof cartItems }
    >();

    for (const item of cartItems) {
      const sellerId = item.sku.createdBy.id;
      if (!sellerMap.has(sellerId)) {
        sellerMap.set(sellerId, { sellerId, items: [] });
      }
      sellerMap.get(sellerId)!.items.push(item);
    }

    // ── 7 – 9. Atomic transaction ──────────────────────────────────────────
    const { payment, orders } = await this.orderRepo.$transaction(
      async (tx) => {
        // 7. Create Payment FIRST — all Orders share a single Payment record.
        //    Created inside tx so it rolls back if anything fails downstream.
        const payment = await this.orderRepo.createPayment(tx);

        const orders: any[] = [];

        for (const group of sellerMap.values()) {
          // 8a. One Order per seller
          // Collect unique productIds for this seller group to populate _OrderToProduct
          const productIds = [
            ...new Set(group.items.map((i) => i.sku.product.id)),
          ];

          const order = await this.orderRepo.createOrder(tx, {
            userId,
            shopId: group.sellerId,
            paymentId: payment.id,
            receiver,
            createdById: userId,
            productIds,
          });

          for (const item of group.items) {
            const sku = item.sku;
            const product = sku.product;
            await tx.$queryRaw<
              { id: number; stock: number }[]
            >`SELECT stock FROM "SKU" WHERE id = ${sku.id} FOR UPDATE`;
            // 8b-i. Re-validate stock inside tx to prevent overselling
            //       in concurrent checkout races (two users buying last unit).
            const freshSku = await tx.sKU.findUnique({ where: { id: sku.id } });
            if (!freshSku || item.quantity > freshSku.stock) {
              throw new BadRequestException(
                `Stock for "${sku.value}" changed during checkout. Please refresh and try again.`,
              );
            }

            // 8b-ii. Create immutable snapshot (order history never reads live SKU data)
            await this.orderRepo.createSnapshot(tx, {
              orderId: order.id,
              skuId: sku.id,
              productId: product.id,
              productName: product.name,
              skuValue: sku.value,
              skuPrice: sku.price,
              image: sku.image,
              quantity: item.quantity,
              productTranslations: product.productTranslations,
            });

            // 8b-iii. Decrement stock
            await this.orderRepo.decrementSKUStock(tx, sku.id, item.quantity);
          }

          orders.push(order);
        }

        // 9. Delete ONLY the checked-out items — the rest of the cart stays intact.
        await this.orderRepo.clearCheckoutCartItems(tx, cartItemIds);

        return { payment, orders };
      },
    );
    await this.orderProducer.addCancelPaymentJob(payment.id);

    return { payment, orders };
  }

  // ==================== PATCH /orders/:id/status ====================

  async updateStatus(
    id: number,
    body: UpdateOrderStatusBodyType,
    userId: number,
    roleName: string,
  ) {
    const order = await this.orderRepo.findOrderById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Seller can only manage orders belonging to their shop
    if (roleName === RoleName.Seller && order.shopId !== userId) {
      throw new ForbiddenException('You do not have access to this order');
    }

    return this.orderRepo.updateOrderStatus(id, body.status as any, userId);
  }

  // ==================== DELETE /orders/:id ====================

  async softDelete(id: number, userId: number, roleName: string) {
    const order = await this.orderRepo.findOrderById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (roleName !== RoleName.Admin && order.userId !== userId) {
      throw new ForbiddenException('You do not have access to this order');
    }

    await this.orderRepo.softDeleteOrder(id, userId);
    return { message: 'Order deleted successfully' };
  }
}
