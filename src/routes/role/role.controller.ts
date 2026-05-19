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

import { RoleService } from './role.service';
import { CreateRoleDto, QueryRoleDto, UpdateRoleDto } from './dto/role.dto';
import { RoleListResponseDto, RoleResponseDto } from './response/role.response';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { Roles } from 'src/shared/decorators/role.decorator';
import { RoleName } from 'src/shared/constants/constant';

@ApiBearerAuth('access-token')
@Controller('roles')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @ZodSerializerDto(RoleResponseDto)
  create(@Body() dto: CreateRoleDto, @CurrentUser('userId') userId: number) {
    return this.roleService.create(dto, userId);
  }
  @Get(':id')
  @ZodSerializerDto(RoleResponseDto)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.roleService.findOne(id);
  }

  @Get()
  @ZodSerializerDto(RoleListResponseDto)
  findAll(@Query() query: QueryRoleDto) {
    return this.roleService.findAll(query);
  }

  @Patch(':id')
  @ZodSerializerDto(RoleResponseDto)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoleDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.roleService.update(id, dto, userId);
  }

  @Delete(':id')
  @ZodSerializerDto(MessageResponseDto)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.roleService.delete(id, userId);
  }
}
