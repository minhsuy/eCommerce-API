import { Injectable } from '@nestjs/common';

import { OrderStatus, PaymentStatus } from 'generated/prisma/client';
import { PrismaService } from 'src/shared/services/prisma.service';
@Injectable()
export class PaymentShareRepository {
  constructor(private readonly prisma: PrismaService) {}

  findPaymentById(paymentId: number) {
    return this.prisma.payment.findUnique({
      where: {
        id: paymentId,
      },

      include: {
        orders: {
          where: {
            deletedAt: null,
          },

          include: {
            items: true,
          },
        },
      },
    });
  }

  async cancelExpiredPayment(paymentId: number) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: {
          id: paymentId,
        },

        include: {
          orders: {
            where: {
              deletedAt: null,
            },

            include: {
              items: true,
            },
          },
        },
      });

      if (!payment) {
        throw new Error('Payment not found');
      }

      if (payment.status === PaymentStatus.SUCCESS) {
        console.log('1');
        return payment;
      }

      await tx.payment.update({
        where: {
          id: payment.id,
        },
        data: {
          status: PaymentStatus.FAILED,
        },
      });

      await tx.order.updateMany({
        where: {
          paymentId: payment.id,
        },

        data: {
          status: OrderStatus.CANCELLED,
        },
      });

      for (const order of payment.orders) {
        for (const item of order.items) {
          if (!item.skuId) {
            continue;
          }

          await tx.sKU.update({
            where: {
              id: item.skuId,
            },

            data: {
              stock: {
                increment: item.quantity,
              },
            },
          });
        }
      }
      return payment;
    });
  }
}
