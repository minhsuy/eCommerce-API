import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { CategoryRepository } from './category.repo';
import { CategoryTranslationService } from './category-translation/category-translation.service';
import { CategoryTranslationController } from './category-translation/category-translation.controller';
import { CategoryTranslationRepository } from './category-translation/category-translation.repo';

@Module({
  providers: [
    CategoryService,
    CategoryRepository,
    CategoryTranslationService,
    CategoryTranslationRepository,
  ],
  controllers: [CategoryController, CategoryTranslationController],
})
export class CategoryModule {}
