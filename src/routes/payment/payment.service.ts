import { BadRequestException, Injectable } from '@nestjs/common';
import { PaymentRepository } from './payment.repo';
import { WebhookType } from './model/payment.model';
import { PaymentStatus } from 'generated/prisma/enums';

@Injectable()
export class PaymentService {
  constructor(private readonly paymentRepo: PaymentRepository) {}

  async receiver(body: WebhookType) {
    let amountIn = 0;

    let amountOut = 0;

    if (body.transferType === 'in') {
      amountIn = body.transferAmount;
    } else {
      amountOut = body.transferAmount;
    }
    const paymentTransaction = await this.paymentRepo.findTransactionById(
      body.id,
    );
    if (paymentTransaction) {
      return {
        message: 'Payment already processed',
      };
    }
    const content = body.content || '';

    const regex = /DH-(\d+)/i;
    const matched = content.match(regex);

    if (!matched) {
      throw new BadRequestException('Payment code not found');
    }

    const paymentId = Number(matched[1]);

    const payment = await this.paymentRepo.findPaymentById(paymentId);

    if (!payment) {
      throw new BadRequestException('Payment not found');
    }

    if (payment.status === PaymentStatus.SUCCESS) {
      return {
        message: 'Payment already processed',
      };
    }

    const expectedAmount = payment.orders.reduce((total, order) => {
      const orderTotal = order.items.reduce((sum, item) => {
        return sum + item.skuPrice * item.quantity;
      }, 0);

      return total + orderTotal;
    }, 0);

    if (body.transferAmount !== expectedAmount) {
      throw new BadRequestException(
        `Invalid transfer amount. Expected ${expectedAmount} but got ${body.transferAmount}`,
      );
    }

    await this.paymentRepo.$transaction(async (tx) => {
      // Save webhook transaction
      await this.paymentRepo.createTransaction(
        {
          id: body.id,
          gateway: body.gateway,
          transactionDate: new Date(body.transactionDate),
          accountNumber: body.accountNumber,
          subAccount: body.subAccount,
          amountIn,
          amountOut,
          accumulated: body.accumulated,
          code: body.code,
          transactionContent: body.content,
          referenceNumber: body.referenceCode,
          body: JSON.stringify(body),
        },
        tx,
      );

      await this.paymentRepo.updatePaymentSuccess(tx, payment.id);

      await this.paymentRepo.updateOrdersPendingPickup(tx, payment.id);
    });
    return {
      message: 'Payment successfully',
    };
  }
}
