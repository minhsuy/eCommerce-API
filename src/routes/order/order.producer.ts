import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import {
  payment_cancel_queue,
  payment_queue,
} from 'src/shared/constants/constant';
import { generateJobIdString } from 'src/shared/helper';

@Injectable()
export class OrderProducer {
  constructor(@InjectQueue(payment_queue) private orderQueue: Queue) {}
  async addCancelPaymentJob(paymentId: number) {
    return await this.orderQueue.add(
      payment_cancel_queue,
      { paymentId },
      {
        removeOnComplete: true,
        removeOnFail: true,
        delay: 24 * 60 * 60 * 1000, // 24h
        jobId: generateJobIdString(paymentId),
      },
    );
  }
}
