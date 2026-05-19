import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { ProductManageService } from './product-manage.service';
import { ProductRepository } from './product.repo';

@Module({
  controllers: [ProductController],
  providers: [ProductService, ProductManageService, ProductRepository],
})
export class ProductModule {}
