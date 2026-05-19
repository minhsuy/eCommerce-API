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
import { BrandService } from './brand.service';
import { CreateBrandDto, QueryBrandDto, UpdateBrandDto } from './dto/brand.dto';
import {
  BrandListResponseDto,
  BrandResponseDto,
} from './response/brand.response';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';

@ApiBearerAuth('access-token')
@Controller('brands')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Post()
  @ZodSerializerDto(BrandResponseDto)
  create(@Body() dto: CreateBrandDto, @CurrentUser('userId') userId: number) {
    return this.brandService.create(dto, userId);
  }

  @Get()
  @ZodSerializerDto(BrandListResponseDto)
  findAll(@Query() query: QueryBrandDto) {
    return this.brandService.findAll(query);
  }

  @Get(':id')
  @ZodSerializerDto(BrandResponseDto)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.brandService.findOne(id);
  }

  @Patch(':id')
  @ZodSerializerDto(BrandResponseDto)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBrandDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.brandService.update(id, dto, userId);
  }

  @Delete(':id')
  @ZodSerializerDto(MessageResponseDto)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.brandService.delete(id, userId);
  }
}
