import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRepository } from './user.repo';
import { CreateUserType, QueryUserType, UpdateUserType } from './dto/user.dto';
import { HashService } from 'src/shared/services/hash.service';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly hashService: HashService,
  ) {}

  async create(data: CreateUserType, currentUserId: number) {
    const existEmail = await this.userRepository.findByEmail(data.email);
    if (existEmail) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await this.hashService.hash(data.password);

    return this.userRepository.create({
      ...data,
      password: hashedPassword,
      createdById: currentUserId,
    });
  }

  async findAll(query: QueryUserType) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.userRepository.findMany({ skip, take: limit, search: query.search }),
      this.userRepository.count({ search: query.search }),
    ]);

    return { data, total };
  }

  async findOne(id: number) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async update(id: number, data: UpdateUserType, currentUserId: number) {
    if (id === currentUserId) {
      throw new BadRequestException(
        'You cannot update your own account from this endpoint. Please use the profile endpoint.',
      );
    }

    const exist = await this.userRepository.findByIdForUpdate(id);
    if (!exist) {
      throw new NotFoundException('User not found');
    }

    if (data.email && data.email !== exist.email) {
      const emailConflict = await this.userRepository.findByEmail(data.email);
      if (emailConflict) {
        throw new ConflictException('Email already exists');
      }
    }

    let password = data.password;
    if (password) {
      password = await this.hashService.hash(password);
    }

    return this.userRepository.update(id, {
      ...data,
      ...(password && { password }),
      updatedById: currentUserId,
    });
  }

  async delete(id: number, currentUserId: number) {
    if (id === currentUserId) {
      throw new BadRequestException('You cannot delete your own account.');
    }

    const exist = await this.userRepository.findById(id);
    if (!exist) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.softDelete(id, currentUserId);

    return { message: 'Deleted successfully' };
  }
}
