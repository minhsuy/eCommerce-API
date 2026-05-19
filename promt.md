# Cart Module Specification

Implement Cart module theo kiến trúc enterprise NestJS + Prisma.

Structure:

routes/
└── cart/
├── cart.controller.ts
├── cart.service.ts
├── cart.repository.ts
├── cart.module.ts
├── dto/
│ └── cart.dto.ts
└── response/
└── cart.response.ts

---

# 1. Prisma Model

model CartItem {
id Int @id @default(autoincrement())

quantity Int

skuId Int

sku SKU @relation(
fields: [skuId],
references: [id],
onDelete: Cascade,
onUpdate: NoAction
)

userId Int

user User @relation(
fields: [userId],
references: [id],
onDelete: Cascade,
onUpdate: NoAction
)

createdAt DateTime @default(now())
updatedAt DateTime @updatedAt

@@unique([userId, skuId])
@@index([userId])
}

---

# 2. Cart Philosophy

Cart là temporary realtime state.

Cart KHÔNG phải historical data.

CartItem chỉ lưu:

- skuId
- quantity

KHÔNG lưu:

- productName
- price snapshot
- image snapshot

Snapshot chỉ được tạo lúc checkout/order.

---

# 3. Cart Rules

- DELETE CỨNG
- không soft delete
- quantity phải > 0
- quantity phải <= sku.stock

---

# 4. Routes

GET /cart
POST /cart
PATCH /cart/:id
DELETE /cart/:id

---

# 5. Add To Cart Flow

POST /cart

Payload:

{
"skuId": 1,
"quantity": 2
}

Flow:

1. Validate SKU tồn tại
2. Validate SKU chưa bị delete
3. Validate Product chưa bị delete
4. Validate Product đã publish
5. Validate stock
6. Check existing cart item
7. Nếu tồn tại:
   - update quantity

8. Nếu chưa tồn tại:
   - create cart item

---

# 6. Important Validation

Không cho add/update cart nếu:

- SKU không tồn tại
- SKU.deletedAt != null
- Product.deletedAt != null
- Product.publishedAt > now()
- SKU.stock <= 0
- requested quantity > stock

---

# 7. Duplicate Cart Logic

Vì:

@@unique([userId, skuId])

Nếu user add lại SKU đã tồn tại:

KHÔNG create row mới.

Ví dụ:

Existing:
{
skuId: 1,
quantity: 1
}

Payload:
{
skuId: 1,
quantity: 2
}

Result:
{
quantity: 3
}

---

# 8. Repository Responsibilities

Repository chỉ:

- query prisma
- include/select relations
- database access

Repository KHÔNG:

- validate business logic
- validate stock
- validate publish
- throw business exceptions

---

# 9. Suggested Repository Methods

CartRepository:

- findUserCart(userId)
- findCartItem(userId, skuId)
- findCartItemById(id)
- createCartItem(data)
- updateCartItem(id, data)
- deleteCartItem(id)

SKU Repository / Product Repository:

- findSKUForCart(skuId)

---

# 10. SKU Query For Cart Validation

Query phải include:

include: {
product: {
select: {
id: true,
name: true,
publishedAt: true,
deletedAt: true
}
},

createdBy: {
select: {
id: true,
name: true
}
}
}

---

# 11. Service Responsibilities

CartService chịu trách nhiệm:

- validate SKU
- validate stock
- validate product publish
- validate ownership
- group cart by seller
- merge duplicate cart items
- hard delete

---

# 12. Get Cart

GET /cart

Cart phải:

- group theo seller/shop
- support future split-order architecture

Group theo:

sku.createdById

Mỗi group là:

- 1 seller
- 1 shop

---

# 13. Cart Query Include

Cart query phải include:

include: {
sku: {
include: {
product: {
select: {
id: true,
name: true,
images: true
}
},

```
  createdBy: {
    select: {
      id: true,
      name: true
    }
  }
}
```

}
}

---

# 14. Response Shape

{
"data": [
{
"shop": {
"id": 2,
"name": "Apple Store"
},

```
  "items": [
    {
      "cartItemId": 1,

      "quantity": 2,

      "sku": {
        "id": 1,
        "value": "Black-256GB",
        "price": 30000000,
        "image": "..."
      },

      "product": {
        "id": 1,
        "name": "iPhone 15"
      }
    }
  ]
}
```

]
}

---

# 15. Why Group By Seller?

Để support:

- split orders
- multi-shop checkout
- shipping by shop
- voucher by seller
- seller analytics

Architecture này giống:

- Shopee
- Lazada
- Tokopedia

---

# 16. Update Cart Quantity

PATCH /cart/:id

Payload:

{
"quantity": 5
}

Rules:

- quantity > 0
- quantity <= stock
- cart item phải thuộc current user

---

# 17. Ownership Validation

User chỉ được:

- update cart của chính mình
- delete cart của chính mình

Ví dụ:

where: {
id,
userId
}

---

# 18. Delete Cart Item

DELETE /cart/:id

DELETE CỨNG:

await prisma.cartItem.delete({
where: {
id
}
})

Cart không cần audit/history.

---

# 19. Cart Lifecycle

Product
|
v
SKU
|
v
CartItem
|
v
Checkout
|
v
Order
|
v
ProductSKUSnapshot

---

# 20. Checkout Notes

CartItem KHÔNG phải order item.

Khi checkout:

- load CartItems
- validate lại stock
- create Order
- create ProductSKUSnapshots
- decrease stock
- clear cart

---

# 21. DTO

CreateCartBodyDTO:

{
skuId: number
quantity: number
}

UpdateCartBodyDTO:

{
quantity: number
}

---

# 22. Suggested Exceptions

SKU not found:
NotFoundException('SKU not found')

Out of stock:
BadRequestException('Insufficient stock')

Product unpublished:
BadRequestException('Product is not available')

Forbidden cart access:
ForbiddenException('Cart item does not belong to current user')

---

# 23. Suggested Future Extensions

Cart architecture phải support tương lai:

- selected cart items
- seller vouchers
- platform vouchers
- shipping fee estimation
- multi-seller checkout
- partial checkout
- buy now
- inventory reservation

---

# 24. Important Production Notes

Cart luôn là:

- realtime state
- mutable state

KHÔNG phải immutable historical record.

Order mới là immutable transaction.

```

```
