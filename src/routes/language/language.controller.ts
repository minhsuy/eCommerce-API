import { ApiBearerAuth } from '@nestjs/swagger';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { LanguageService } from './language.service';
import { ZodSerializerDto } from 'nestjs-zod';
import {
  LanguageListResponseDto,
  LanguageResponseDto,
} from './response/language.response';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import {
  CreateLanguageDto,
  QueryLanguageDto,
  UpdateLanguageDto,
} from './dto/language.dto';
import { Roles } from 'src/shared/decorators/role.decorator';
import { RoleName } from 'src/shared/constants/constant';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';

@ApiBearerAuth('access-token')
@Controller('languages')
export class LanguageController {
  constructor(private readonly languageService: LanguageService) {}

  @Post()
  @ZodSerializerDto(LanguageResponseDto)
  create(
    @Body() dto: CreateLanguageDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.languageService.create(dto, userId);
  }

  @Get()
  @ZodSerializerDto(LanguageListResponseDto)
  findAll(@Query() query: QueryLanguageDto) {
    return this.languageService.findAll(query);
  }

  @Get(':id')
  @ZodSerializerDto(LanguageResponseDto)
  findOne(@Param('id') id: string) {
    return this.languageService.findOne(id);
  }

  @Patch(':id')
  @ZodSerializerDto(LanguageResponseDto)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateLanguageDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.languageService.update(id, dto, userId);
  }

  @Delete(':id')
  @ZodSerializerDto(MessageResponseDto)
  delete(@Param('id') id: string, @CurrentUser('userId') userId: number) {
    return this.languageService.delete(id, userId);
  }
}
