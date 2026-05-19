import { ApiBearerAuth } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ZodSerializerDto } from 'nestjs-zod';
import { BrandTranslationService } from './brand-translation.service';
import { CreateBrandTranslationDto, QueryBrandTranslationDto, UpdateBrandTranslationDto } from './dto/brand-translation.dto';
import { BrandTranslationListResponseDto, BrandTranslationResponseDto } from './response/brand-translation.response';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';

@ApiBearerAuth('access-token')
@Controller('brand-translations')
export class BrandTranslationController {
  constructor(private readonly brandTranslationService: BrandTranslationService) {}

  @Post()
  @ZodSerializerDto(BrandTranslationResponseDto)
  create(@Body() dto: CreateBrandTranslationDto, @CurrentUser('userId') userId: number) {
    return this.brandTranslationService.create(dto, userId);
  }

  @Get()
  @ZodSerializerDto(BrandTranslationListResponseDto)
  findAll(@Query() query: QueryBrandTranslationDto) {
    return this.brandTranslationService.findAll(query);
  }

  @Get(':id')
  @ZodSerializerDto(BrandTranslationResponseDto)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.brandTranslationService.findOne(id);
  }

  @Patch(':id')
  @ZodSerializerDto(BrandTranslationResponseDto)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBrandTranslationDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.brandTranslationService.update(id, dto, userId);
  }

  @Delete(':id')
  @ZodSerializerDto(MessageResponseDto)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser('userId') userId: number) {
    return this.brandTranslationService.delete(id, userId);
  }
}
