import { Module } from '@nestjs/common';
import { BrandService } from './brand.service';
import { BrandController } from './brand.controller';
import { BrandRepository } from './brand.repo';
import { BrandTranslationService } from './brand-translation/brand-translation.service';
import { BrandTranslationController } from './brand-translation/brand-translation.controller';
import { BrandTranslationRepository } from './brand-translation/brand-translation.repo';

@Module({
  providers: [
    BrandService,
    BrandRepository,
    BrandTranslationService,
    BrandTranslationRepository,
  ],
  controllers: [BrandController, BrandTranslationController],
})
export class BrandModule {}
