import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { OrderStatus, PaymentStatus } from 'generated/prisma/client';
import { Prisma } from 'generated/prisma/client';

// ==================== Include shapes ====================

/**
 * Full cart-item include for checkout.
 * Loads everything we need for:
 *  - ownership check (userId via where clause)
 *  - SKU/product validation (deletedAt, stock, publishedAt)
 *  - snapshot creation (productTranslations)
 *  - seller grouping (createdBy)
 */
const checkoutCartInclude = {
  sku: {
    include: {
      product: {
        include: {
          productTranslations: true,
        },
      },
      createdBy: {
        select: { id: true, name: true },
      },
    },
  },
} as const;

/**
 * Full order include for GET endpoints.
 * Reads from immutable snapshots — never live Product/SKU data.
 */
const orderInclude = {
  items: true,
  payment: true,
  shop: {
    select: { id: true, name: true },
  },
} as const;

// ==================== Repository ====================

@Injectable()
export class OrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Expose prisma.$transaction so the service can orchestrate
   * multi-step atomic operations without leaking Prisma internals.
   */
  get $transaction() {
    return this.prisma.$transaction.bind(this.prisma);
  }

  // ==================== Cart for checkout ====================

  /**
   * Load only the CartItems selected by the user.
   * The caller is responsible for validating that the returned count
   * matches the requested count (existence check).
   */
  async findCheckoutCartItems(userId: number, cartItemIds: number[]) {
    return this.prisma.cartItem.findMany({
      where: {
        id: { in: cartItemIds },
        userId, // ownership filter — only the owner's items
      },
      include: checkoutCartInclude,
      orderBy: { createdAt: 'asc' },
    });
  }

  // ==================== Payment ====================

  /**
   * Create a new Payment record inside a transaction.
   * Status starts as PENDING — updated later by webhook / manual flow.
   */
  async createPayment(tx: Prisma.TransactionClient) {
    return tx.payment.create({
      data: { status: PaymentStatus.PENDING },
    });
  }

  // ==================== Orders ====================

  /**
   * Create a single Order for one seller group (one Order per seller per checkout).
   * productIds populates the implicit _OrderToProduct join table.
   */
  async createOrder(
    tx: Prisma.TransactionClient,
    data: {
      userId: number;
      shopId: number;
      paymentId: number;
      receiver: object;
      createdById: number;
      productIds: number[];
    },
  ) {
    return tx.order.create({
      data: {
        userId: data.userId,
        shopId: data.shopId,
        paymentId: data.paymentId,
        status: OrderStatus.PENDING_PAYMENT,
        receiver: data.receiver as any,
        createdById: data.createdById,
        // Connect all products purchased in this order (n-n via _OrderToProduct)
        products: {
          connect: data.productIds.map((id) => ({ id })),
        },
      },
    });
  }

  // ==================== Snapshots ====================

  /**
   * Create a ProductSKUSnapshot — an immutable copy of the SKU/Product state
   * at the moment of checkout. Order history is always read from snapshots,
   * never from live Product/SKU tables.
   */
  async createSnapshot(
    tx: Prisma.TransactionClient,
    data: {
      orderId: number;
      skuId: number;
      productId: number;
      productName: string;
      skuValue: string;
      skuPrice: number;
      image: string;
      quantity: number;
      productTranslations: any;
    },
  ) {
    return tx.productSKUSnapshot.create({ data });
  }

  // ==================== Stock ====================

  /**
   * Decrement stock for a SKU by the purchased quantity.
   * Called inside the transaction AFTER the in-tx stock re-validation.
   */
  async decrementSKUStock(
    tx: Prisma.TransactionClient,
    skuId: number,
    quantity: number,
  ) {
    return tx.sKU.update({
      where: { id: skuId },
      data: { stock: { decrement: quantity } },
    });
  }

  // ==================== Cart cleanup ====================

  /**
   * Delete ONLY the cart items that were checked out.
   * Never wipes the entire cart.
   */
  async clearCheckoutCartItems(
    tx: Prisma.TransactionClient,
    cartItemIds: number[],
  ) {
    return tx.cartItem.deleteMany({
      where: { id: { in: cartItemIds } },
    });
  }

  // ==================== Find orders ====================

  async findMyOrders(userId: number) {
    return this.prisma.order.findMany({
      where: { userId, deletedAt: null },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllOrders() {
    return this.prisma.order.findMany({
      where: { deletedAt: null },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findSellerOrders(shopId: number) {
    return this.prisma.order.findMany({
      where: { shopId, deletedAt: null },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOrderById(id: number) {
    return this.prisma.order.findFirst({
      where: { id, deletedAt: null },
      include: orderInclude,
    });
  }

  async updateOrderStatus(id: number, status: OrderStatus, updatedById: number) {
    return this.prisma.order.update({
      where: { id },
      data: { status, updatedById },
      include: orderInclude,
    });
  }

  async softDeleteOrder(id: number, deletedById: number) {
    return this.prisma.order.update({
      where: { id },
      data: { deletedAt: new Date(), deletedById },
    });
  }
}
