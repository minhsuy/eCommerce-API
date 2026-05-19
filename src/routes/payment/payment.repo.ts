import { Injectable } from '@nestjs/common';
import { OrderStatus, PaymentStatus, Prisma } from 'generated/prisma/client';
import { PrismaService } from 'src/shared/services/prisma.service';

@Injectable()
export class PaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  createTransaction(
    data: Prisma.PaymentTransactionUncheckedCreateInput,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.paymentTransaction.create({
      data,
    });
  }
  findTransactionById(id: number) {
    return this.prisma.paymentTransaction.findUnique({
      where: {
        id,
      },
    });
  }

  findPaymentById(id: number) {
    return this.prisma.payment.findUnique({
      where: {
        id,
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

  updatePaymentSuccess(tx: Prisma.TransactionClient, paymentId: number) {
    return tx.payment.update({
      where: {
        id: paymentId,
      },

      data: {
        status: PaymentStatus.SUCCESS,
      },
    });
  }

  updateOrdersPendingPickup(tx: Prisma.TransactionClient, paymentId: number) {
    return tx.order.updateMany({
      where: {
        paymentId,
      },

      data: {
        status: OrderStatus.PENDING_PICKUP,
      },
    });
  }

  $transaction<T>(callback: (tx: Prisma.TransactionClient) => Promise<T>) {
    return this.prisma.$transaction(callback);
  }
}
