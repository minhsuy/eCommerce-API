import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ReceiverSchema, OrderStatusEnum } from '../dto/order.dto';

// ==================== Sub-schemas ====================

const SnapshotItemSchema = z.object({
  id: z.number(),
  productName: z.string(),
  skuValue: z.string(),
  skuPrice: z.number(),
  image: z.string(),
  quantity: z.number(),
});

const PaymentInlineSchema = z.object({
  id: z.number(),
  status: z.string(),
});

const ShopInlineSchema = z
  .object({
    id: z.number(),
    name: z.string(),
  })
  .nullable();

// ==================== Single Order Response ====================

export const OrderResponseSchema = z.object({
  id: z.number(),
  status: OrderStatusEnum,
  receiver: ReceiverSchema,
  shop: ShopInlineSchema,
  payment: PaymentInlineSchema,
  items: z.array(SnapshotItemSchema),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export class OrderResponseDto extends createZodDto(OrderResponseSchema) {}
export type OrderResponseType = z.infer<typeof OrderResponseSchema>;

// ==================== Order List Response ====================

export const OrderListResponseSchema = z.object({
  data: z.array(OrderResponseSchema),
});

export class OrderListResponseDto extends createZodDto(OrderListResponseSchema) {}
export type OrderListResponseType = z.infer<typeof OrderListResponseSchema>;

// ==================== Checkout Response (POST /orders) ====================

/**
 * Returned after a successful checkout.
 * Contains the shared Payment record and all created Orders (one per seller).
 */
export const CheckoutResponseSchema = z.object({
  payment: PaymentInlineSchema,
  orders: z.array(
    z.object({
      id: z.number(),
      status: OrderStatusEnum,
      shopId: z.number().nullable(),
      paymentId: z.number(),
      createdAt: z.coerce.date(),
    }),
  ),
});

export class CheckoutResponseDto extends createZodDto(CheckoutResponseSchema) {}
export type CheckoutResponseType = z.infer<typeof CheckoutResponseSchema>;
