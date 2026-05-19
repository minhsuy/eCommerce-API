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
import { UserService } from './user.service';
import { ZodSerializerDto } from 'nestjs-zod';
import { UserListResponseDto, UserResponseDto } from './response/user.response';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import { CreateUserDto, QueryUserDto, UpdateUserDto } from './dto/user.dto';
import { Roles } from 'src/shared/decorators/role.decorator';
import { RoleName } from 'src/shared/constants/constant';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';

@ApiBearerAuth('access-token')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @ZodSerializerDto(UserResponseDto)
  create(
    @Body() dto: CreateUserDto,
    @CurrentUser('userId') currentUserId: number,
  ) {
    return this.userService.create(dto, currentUserId);
  }

  @Get()
  @ZodSerializerDto(UserListResponseDto)
  findAll(@Query() query: QueryUserDto) {
    return this.userService.findAll(query);
  }

  @Get(':id')
  @ZodSerializerDto(UserResponseDto)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  @ZodSerializerDto(UserResponseDto)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
    @CurrentUser('userId') currentUserId: number,
  ) {
    return this.userService.update(id, dto, currentUserId);
  }

  @Delete(':id')
  @Roles(RoleName.Admin)
  @ZodSerializerDto(MessageResponseDto)
  delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') currentUserId: number,
  ) {
    return this.userService.delete(id, currentUserId);
  }
}
