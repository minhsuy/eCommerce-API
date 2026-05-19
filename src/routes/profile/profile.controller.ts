import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { ZodSerializerDto } from 'nestjs-zod';
import { ProfileResponseDto } from './response/profile.response';
import { ChangePasswordDto, UpdateProfileDto } from './dto/profile.dto';
import { MessageResponseDto } from 'src/shared/dtos/response.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from 'src/shared/guards/auth.guard';

@ApiBearerAuth('access-token')
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ZodSerializerDto(ProfileResponseDto)
  getProfile(@CurrentUser('userId') userId: number) {
    return this.profileService.getProfile(userId);
  }

  @Patch()
  @ZodSerializerDto(ProfileResponseDto)
  updateProfile(
    @CurrentUser('userId') userId: number,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.profileService.updateProfile(userId, dto);
  }

  @Patch('change-password')
  @ZodSerializerDto(MessageResponseDto)
  changePassword(
    @CurrentUser('userId') userId: number,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.profileService.changePassword(userId, dto);
  }
}
