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
import { OrderService } from './order.service';
import { CreateOrderBodyDto, UpdateOrderStatusBodyDto } from './dto/order.dto';
import {
  CheckoutResponseDto,
  OrderListResponseDto,
  OrderResponseDto,
} from './response/order.response';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { Roles } from 'src/shared/decorators/role.decorator';
import { RoleName } from 'src/shared/constants/constant';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';

@ApiBearerAuth('access-token')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // ===================== USER ROUTES =====================

  /**
   * GET /orders
   * - Client → own orders
   * - Seller → orders belonging to their shop
   * - Admin  → all orders
   */
  @Get()
  @ZodSerializerDto(OrderListResponseDto)
  findOrders(
    @CurrentUser('userId') userId: number,
    @CurrentUser('roleName') roleName: string,
  ) {
    return this.orderService.findOrders(userId, roleName);
  }

  /**
   * GET /orders/:id
   * Ownership enforced in service.
   */
  @Get(':id')
  @ZodSerializerDto(OrderResponseDto)
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @CurrentUser('roleName') roleName: string,
  ) {
    return this.orderService.findOne(id, userId, roleName);
  }

  /**
   * POST /orders
   * Authenticated users — checkout selected cart items.
   * Body: { cartItemIds: number[], receiver: { name, phone, address } }
   * Backend creates Payment internally — frontend must NOT send paymentId.
   */
  @Post()
  @ZodSerializerDto(CheckoutResponseDto)
  createOrders(
    @CurrentUser('userId') userId: number,
    @Body() dto: CreateOrderBodyDto,
  ) {
    return this.orderService.createOrders(userId, dto);
  }

  // ===================== ADMIN / SELLER ROUTES =====================

  /**
   * PATCH /orders/:id/status
   * Admin: any order. Seller: own shop orders only (enforced in service).
   */
  @Patch(':id/status')
  @Roles(RoleName.Admin, RoleName.Seller)
  @ZodSerializerDto(OrderResponseDto)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderStatusBodyDto,
    @CurrentUser('userId') userId: number,
    @CurrentUser('roleName') roleName: string,
  ) {
    return this.orderService.updateStatus(id, dto, userId, roleName);
  }

  /**
   * DELETE /orders/:id
   * Soft delete. Admin only (clients can cancel via status update).
   */
  @Delete(':id')
  @Roles(RoleName.Admin)
  @ZodSerializerDto(MessageResponseDto)
  softDelete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @CurrentUser('roleName') roleName: string,
  ) {
    return this.orderService.softDelete(id, userId, roleName);
  }
}
