import { Module } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { OrderRepository } from './order.repository';
import { BullModule } from '@nestjs/bullmq';
import { payment_queue } from 'src/shared/constants/constant';
import { OrderProducer } from './order.producer';

@Module({
  imports: [
    BullModule.registerQueue({
      name: payment_queue,
    }),
  ],
  controllers: [OrderController],
  providers: [OrderService, OrderRepository, OrderProducer],
})
export class OrderModule {}
