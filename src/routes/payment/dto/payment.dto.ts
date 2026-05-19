import { createZodDto } from 'nestjs-zod';
import { WebhookPaymentModel } from '../model/payment.model';

export class CreatePaymentBodyDto extends createZodDto(WebhookPaymentModel) {}
