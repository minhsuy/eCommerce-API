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

import { PermissionService } from './permission.service';
import {
  CreatePermissionDto,
  QueryPermissionDto,
  UpdatePermissionDto,
} from './dto/permission.dto';
import {
  PermissionListResponseDto,
  PermissionResponseDto,
} from './response/permission.response';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { Roles } from 'src/shared/decorators/role.decorator';
import { RoleName } from 'src/shared/constants/constant';

@ApiBearerAuth('access-token')
@Controller('permissions')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post()
  @ZodSerializerDto(PermissionResponseDto)
  create(
    @Body() dto: CreatePermissionDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.permissionService.create(dto, userId);
  }

  @Get(':id')
  @ZodSerializerDto(PermissionResponseDto)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.permissionService.findOne(id);
  }

  @Get()
  @ZodSerializerDto(PermissionListResponseDto)
  findAll(@Query() query: QueryPermissionDto) {
    return this.permissionService.findAll(query);
  }

  @Patch(':id')
  @ZodSerializerDto(PermissionResponseDto)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePermissionDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.permissionService.update(id, dto, userId);
  }

  @Delete(':id')
  @ZodSerializerDto(MessageResponseDto)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.permissionService.delete(id, userId);
  }
}
