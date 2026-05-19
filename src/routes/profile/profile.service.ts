import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProfileRepository } from './profile.repo';
import { ChangePasswordType, UpdateProfileType } from './dto/profile.dto';
import { HashService } from 'src/shared/services/hash.service';

@Injectable()
export class ProfileService {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly hashService: HashService,
  ) {}

  async getProfile(userId: number) {
    const user = await this.profileRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(userId: number, data: UpdateProfileType) {
    const user = await this.profileRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.profileRepository.update(userId, data);
  }

  async changePassword(userId: number, data: ChangePasswordType) {
    const user = await this.profileRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isMatch = await this.hashService.compare(
      data.oldPassword,
      user.password,
    );
    if (!isMatch) {
      throw new BadRequestException('Old password is not correct');
    }

    const hashedPassword = await this.hashService.hash(data.newPassword);
    await this.profileRepository.update(userId, { password: hashedPassword });

    return { message: 'Password changed successfully' };
  }
}
