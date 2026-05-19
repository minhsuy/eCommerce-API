import { ApiBearerAuth } from '@nestjs/swagger';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ZodSerializerDto } from 'nestjs-zod';
import { CartService } from './cart.service';
import { CreateCartBodyDto, UpdateCartBodyDto } from './dto/cart.dto';
import { CartResponseDto } from './response/cart.response';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';

@ApiBearerAuth('access-token')
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // GET /cart
  @Get()
  @ZodSerializerDto(CartResponseDto)
  getCart(@CurrentUser('userId') userId: number) {
    return this.cartService.getCart(userId);
  }

  // POST /cart
  @Post()
  addToCart(
    @CurrentUser('userId') userId: number,
    @Body() dto: CreateCartBodyDto,
  ) {
    return this.cartService.addToCart(userId, dto);
  }

  // PATCH /cart/:id
  @Patch(':id')
  updateCartItem(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @Body() dto: UpdateCartBodyDto,
  ) {
    return this.cartService.updateCartItem(id, userId, dto);
  }

  // DELETE /cart/:id
  @Delete(':id')
  deleteCartItem(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.cartService.deleteCartItem(id, userId);
  }
}
