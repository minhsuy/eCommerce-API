import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  payment_cancel_queue,
  payment_queue,
} from 'src/shared/constants/constant';
import { PaymentShareRepository } from 'src/shared/repository/payment.share.repository';

@Processor(payment_queue)
export class PaymentConsumer extends WorkerHost {
  constructor(private readonly paymentShareRepo: PaymentShareRepository) {
    super();
  }
  async process(job: Job<{ paymentId: number }, any, string>): Promise<any> {
    switch (job.name) {
      case payment_cancel_queue: {
        const { paymentId } = job.data;
        await this.paymentShareRepo.cancelExpiredPayment(paymentId);
      }
    }
  }
}
