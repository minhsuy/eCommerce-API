import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

// ==================== Inline sub-schemas ====================

const ShopSchema = z.object({
  id: z.number(),
  name: z.string(),
});

const CartSKUSchema = z.object({
  id: z.number(),
  value: z.string(),
  price: z.number(),
  image: z.string(),
});

const CartProductSchema = z.object({
  id: z.number(),
  name: z.string(),
});

const CartItemSchema = z.object({
  cartItemId: z.number(),
  quantity: z.number(),
  sku: CartSKUSchema,
  product: CartProductSchema,
});

// ==================== Grouped cart (by seller) ====================

const CartGroupSchema = z.object({
  shop: ShopSchema,
  items: z.array(CartItemSchema),
});

// ==================== Top-level response ====================

export const CartResponseSchema = z.object({
  data: z.array(CartGroupSchema),
});

export class CartResponseDto extends createZodDto(CartResponseSchema) {}
export type CartResponseType = z.infer<typeof CartResponseSchema>;
