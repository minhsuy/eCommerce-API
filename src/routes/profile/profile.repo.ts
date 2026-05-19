import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { UpdateProfileType } from './dto/profile.dto';

@Injectable()
export class ProfileRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number) {
    return this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: { role: true },
    });
  }

  async update(id: number, data: UpdateProfileType | { password?: string }) {
    return this.prisma.user.update({
      where: { id },
      data,
      include: { role: true },
    });
  }
}
