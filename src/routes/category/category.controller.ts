import { ApiBearerAuth } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ZodSerializerDto } from 'nestjs-zod';
import { CategoryService } from './category.service';
import { CreateCategoryDto, QueryCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { CategoryListResponseDto, CategoryResponseDto } from './response/category.response';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';

@ApiBearerAuth('access-token')
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @ZodSerializerDto(CategoryResponseDto)
  create(@Body() dto: CreateCategoryDto, @CurrentUser('userId') userId: number) {
    return this.categoryService.create(dto, userId);
  }

  @Get()
  @ZodSerializerDto(CategoryListResponseDto)
  findAll(@Query() query: QueryCategoryDto) {
    return this.categoryService.findAll(query);
  }

  @Get(':id')
  @ZodSerializerDto(CategoryResponseDto)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.findOne(id);
  }

  @Patch(':id')
  @ZodSerializerDto(CategoryResponseDto)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoryDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.categoryService.update(id, dto, userId);
  }

  @Delete(':id')
  @ZodSerializerDto(MessageResponseDto)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser('userId') userId: number) {
    return this.categoryService.delete(id, userId);
  }
}
