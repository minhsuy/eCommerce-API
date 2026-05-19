import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

// ==================== Receiver snapshot ====================

export const ReceiverSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  address: z.string().min(1),
});

export type ReceiverType = z.infer<typeof ReceiverSchema>;

// ==================== Create Order ====================

export const CreateOrderBodySchema = z
  .object({
    /**
     * IDs of CartItems the user selected to checkout.
     * Must be non-empty and contain no duplicate IDs.
     * Frontend sends these — backend resolves product/SKU/payment from them.
     */
    cartItemIds: z
      .array(z.number().int().positive())
      .min(1, 'Please select at least one item to checkout'),

    receiver: ReceiverSchema,
  })
  .refine(
    (data) => {
      // Guard against duplicate IDs (e.g. [1, 1, 1])
      const unique = new Set(data.cartItemIds);
      return unique.size === data.cartItemIds.length;
    },
    {
      message: 'cartItemIds must not contain duplicate values',
      path: ['cartItemIds'],
    },
  );

export class CreateOrderBodyDto extends createZodDto(CreateOrderBodySchema) {}
export type CreateOrderBodyType = z.infer<typeof CreateOrderBodySchema>;

// ==================== Update Order Status ====================

/**
 * Uses the OrderStatus enum values from the Prisma schema.
 * PENDING_PAYMENT → PENDING_PICKUP → PENDING_DELIVERY → DELIVERED
 * with RETURNED / CANCELLED as terminal states.
 */
export const OrderStatusEnum = z.enum([
  'PENDING_PAYMENT',
  'PENDING_PICKUP',
  'PENDING_DELIVERY',
  'DELIVERED',
  'RETURNED',
  'CANCELLED',
]);

export const UpdateOrderStatusBodySchema = z.object({
  status: OrderStatusEnum,
});

export class UpdateOrderStatusBodyDto extends createZodDto(UpdateOrderStatusBodySchema) {}
export type UpdateOrderStatusBodyType = z.infer<typeof UpdateOrderStatusBodySchema>;
