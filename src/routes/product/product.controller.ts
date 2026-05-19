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
  Query,
} from '@nestjs/common';
import { ZodSerializerDto } from 'nestjs-zod';
import { ProductService } from './product.service';
import { ProductManageService } from './product-manage.service';
import {
  CreateProductDto,
  QueryProductDto,
  UpdateProductDto,
} from './dto/product.dto';
import {
  ProductListResponseDto,
  ProductResponseDto,
} from './response/product.response';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { Public } from 'src/shared/decorators/public.decorator';

@ApiBearerAuth('access-token')
@Controller()
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly productManageService: ProductManageService,
  ) {}

  // ===================== PUBLIC =====================
  @Public()
  @Get('products')
  @ZodSerializerDto(ProductListResponseDto)
  getPublicList(@Query() query: QueryProductDto) {
    return this.productService.findAll(query);
  }
  @Public()
  @Get('products/:id')
  @ZodSerializerDto(ProductResponseDto)
  getPublicDetail(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  // ===================== MANAGE =====================

  @Get('manage/products')
  @ZodSerializerDto(ProductListResponseDto)
  getManageList(@Query() query: QueryProductDto) {
    return this.productManageService.findAll(query);
  }

  @Get('manage/products/:id')
  @ZodSerializerDto(ProductResponseDto)
  getManageDetail(@Param('id', ParseIntPipe) id: number) {
    return this.productManageService.findOne(id);
  }

  @Post('manage/products')
  @ZodSerializerDto(ProductResponseDto)
  create(@Body() dto: CreateProductDto, @CurrentUser('userId') userId: number) {
    return this.productManageService.create(dto, userId);
  }

  @Patch('manage/products/:id')
  @ZodSerializerDto(ProductResponseDto)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.productManageService.update(id, dto, userId);
  }

  @Delete('manage/products/:id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.productManageService.delete(id, userId);
  }
}
