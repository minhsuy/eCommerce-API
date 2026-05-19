import { Module } from '@nestjs/common';
import { LanguageService } from './language.service';
import { LanguageRepository } from './language.repo';
import { LanguageController } from './language.controller';

@Module({
  providers: [LanguageService, LanguageRepository],
  controllers: [LanguageController],
})
export class LanguageModule {}
