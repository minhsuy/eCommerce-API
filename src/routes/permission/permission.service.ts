import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PermissionRepository } from './permission.repo';
import {
  CreatePermissionType,
  QueryPermissionType,
  UpdatePermissionType,
} from './dto/permission.dto';
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
@Injectable()
export class PermissionService {
  constructor(
    private readonly permissionRepository: PermissionRepository,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async create(data: CreatePermissionType, userId: number) {
    const result = await this.permissionRepository.create({
      ...data,
      createdById: userId,
    });
    return result;
  }

  async findAll(query: QueryPermissionType) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.permissionRepository.findMany({
        skip,
        take: limit,
        search: query.search,
      }),
      this.permissionRepository.count({ search: query.search }),
    ]);

    return { data, total };
  }

  async findOne(id: number) {
    const permission = await this.permissionRepository.findById(id);

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return permission;
  }

  async update(id: number, data: UpdatePermissionType, userId: number) {
    const exist = await this.permissionRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Permission not found');
    }

    const updated = await this.permissionRepository.update(id, {
      ...data,
      updatedById: userId,
    });
    if (updated.roles.length > 0) {
      await Promise.all(
        updated.roles.map((role) =>
          this.cacheManager.del(`permissions:${role.id}`),
        ),
      );
    }

    return updated;
  }

  async delete(id: number, userId: number) {
    const exist = await this.permissionRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Permission not found');
    }
    const deleted = await this.permissionRepository.softDelete(id, userId);

    if (deleted.roles.length > 0) {
      await Promise.all(
        deleted.roles.map((role) =>
          this.cacheManager.del(`permissions:${role.id}`),
        ),
      );
    }
    return { message: 'Deleted successfully' };
  }
}
