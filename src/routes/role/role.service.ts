import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RoleRepository } from './role.repo';
import { CreateRoleType, QueryRoleType, UpdateRoleType } from './dto/role.dto';
import { PermissionShareRepository } from 'src/shared/repository/permission.share.repo';
import { RoleName } from 'src/shared/constants/constant';
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';

@Injectable()
export class RoleService {
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly permissionShareRepository: PermissionShareRepository,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async create(data: CreateRoleType, userId: number) {
    const existing = await this.roleRepository.findByName(data.name);

    if (existing) {
      throw new ConflictException('Role name already exists');
    }

    // validate permissions
    if (data.permissionIds && data.permissionIds.length > 0) {
      const permissions = await this.permissionShareRepository.findManyByIds(
        data.permissionIds,
      );

      const foundIds = permissions.map((permission) => permission.id);

      const missingIds = data.permissionIds.filter(
        (id) => !foundIds.includes(id),
      );

      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Permissions not found: ${missingIds.join(', ')}`,
        );
      }

      const deletedPermissions = permissions.filter(
        (permission) => permission.deletedAt,
      );

      if (deletedPermissions.length > 0) {
        throw new ConflictException(
          `Permissions deleted: ${deletedPermissions
            .map((permission) => permission.id)
            .join(', ')}`,
        );
      }
    }

    return this.roleRepository.create({
      ...data,
      createdById: userId,
    });
  }
  async findAll(query: QueryRoleType) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.roleRepository.findMany({ skip, take: limit, search: query.search }),
      this.roleRepository.count({ search: query.search }),
    ]);

    return { data, total };
  }

  async findOne(id: number) {
    const role = await this.roleRepository.findById(id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }
  async update(id: number, data: UpdateRoleType, userId: number) {
    const existing = await this.roleRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Role not found');
    }
    if (
      existing.name === RoleName.Admin ||
      existing.name === RoleName.Seller ||
      existing.name === RoleName.Client
    ) {
      throw new ConflictException('Can not update these roles');
    }
    if (data.name && data.name !== existing.name) {
      const nameConflict = await this.roleRepository.findByName(data.name);

      if (nameConflict) {
        throw new ConflictException('Role name already exists');
      }
    }

    if (data.permissionIds && data.permissionIds.length > 0) {
      const permissions = await this.permissionShareRepository.findManyByIds(
        data.permissionIds,
      );

      const foundIds = permissions.map((p) => p.id);

      const missingIds = data.permissionIds.filter(
        (id) => !foundIds.includes(id),
      );

      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Permissions not found: ${missingIds.join(', ')}`,
        );
      }

      const deletedPermissions = permissions.filter((p) => p.deletedAt);

      if (deletedPermissions.length > 0) {
        throw new ConflictException(
          `Permissions deleted: ${deletedPermissions
            .map((p) => p.id)
            .join(', ')}`,
        );
      }
    }
    const updateRole = await this.roleRepository.update(id, {
      ...data,
      updatedById: userId,
    });
    await this.cacheManager.del(`permissions:${existing.id}`);

    return updateRole;
  }
  async delete(id: number, userId: number) {
    const existing = await this.roleRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Role not found');
    }

    if (
      existing.name === RoleName.Admin ||
      existing.name === RoleName.Seller ||
      existing.name === RoleName.Client
    ) {
      throw new ConflictException('Can not delete these roles');
    }

    await this.roleRepository.softDelete(id, userId);
    await this.cacheManager.del(`permissions:${existing.id}`);
    return { message: 'Deleted successfully' };
  }
}
