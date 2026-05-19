import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CreatePaymentBodyDto } from './dto/payment.dto';
import { PaymentService } from './payment.service';
import { ZodSerializerDto } from 'nestjs-zod';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import { PaymentAPIKeyGuard } from 'src/shared/guards/payment-api-key.guard';
import { Public } from 'src/shared/decorators/public.decorator';
import { ApiSecurity } from '@nestjs/swagger';
@ApiSecurity('payment-api-key')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Public()
  @Post('/receiver')
  @UseGuards(PaymentAPIKeyGuard)
  @ZodSerializerDto(MessageResponseDto)
  receiver(@Body() body: CreatePaymentBodyDto) {
    return this.paymentService.receiver(body);
  }
}
