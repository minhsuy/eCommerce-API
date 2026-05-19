import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { envConfig } from '../config';

@Injectable()
export class PaymentAPIKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const paymentApiKey = request.headers['payment-api-key'];

    if (!paymentApiKey) {
      throw new UnauthorizedException('Unauthorized');
    }

    if (paymentApiKey !== envConfig.PAYMENT_API_KEY) {
      throw new UnauthorizedException('Invalid payment API key');
    }
    return true;
  }
}
