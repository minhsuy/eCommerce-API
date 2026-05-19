import { ApiBearerAuth } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ZodSerializerDto } from 'nestjs-zod';
import { CategoryTranslationService } from './category-translation.service';
import { CreateCategoryTranslationDto, QueryCategoryTranslationDto, UpdateCategoryTranslationDto } from './dto/category-translation.dto';
import { CategoryTranslationListResponseDto, CategoryTranslationResponseDto } from './response/category-translation.response';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';

@ApiBearerAuth('access-token')
@Controller('category-translations')
export class CategoryTranslationController {
  constructor(private readonly categoryTranslationService: CategoryTranslationService) {}

  @Post()
  @ZodSerializerDto(CategoryTranslationResponseDto)
  create(@Body() dto: CreateCategoryTranslationDto, @CurrentUser('userId') userId: number) {
    return this.categoryTranslationService.create(dto, userId);
  }

  @Get()
  @ZodSerializerDto(CategoryTranslationListResponseDto)
  findAll(@Query() query: QueryCategoryTranslationDto) {
    return this.categoryTranslationService.findAll(query);
  }

  @Get(':id')
  @ZodSerializerDto(CategoryTranslationResponseDto)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoryTranslationService.findOne(id);
  }

  @Patch(':id')
  @ZodSerializerDto(CategoryTranslationResponseDto)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoryTranslationDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.categoryTranslationService.update(id, dto, userId);
  }

  @Delete(':id')
  @ZodSerializerDto(MessageResponseDto)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser('userId') userId: number) {
    return this.categoryTranslationService.delete(id, userId);
  }
}
