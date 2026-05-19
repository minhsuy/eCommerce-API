import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import { PrismaService } from '../services/prisma.service';
import { IS_PUBLIC_KEY, RoleName } from '../constants/constant';
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Không tìm thấy user');
    }

    if (user.roleName === RoleName.Admin) {
      return true;
    }

    const method = request.method;
    const path = request.route.path;
    const cacheKey = `permissions:${user.roleId}`;
    let permissions =
      await this.cacheManager.get<{ path: string; method: string }[]>(cacheKey);
    if (!permissions) {
      const role = await this.prisma.role.findFirst({
        where: {
          id: user.roleId,
          deletedAt: null,
        },
        include: {
          permissions: {
            where: {
              deletedAt: null,
            },
            select: {
              path: true,
              method: true,
            },
          },
        },
      });
      if (!role) {
        throw new ForbiddenException('Role không tồn tại');
      }

      if (role.permissions.length === 0) {
        throw new ForbiddenException('Bạn không có quyền truy cập');
      }
      permissions = role.permissions;
      await this.cacheManager.set(cacheKey, permissions, 60 * 30);
    }
    const hasPermission = permissions.some(
      (permission) => permission.path === path && permission.method === method,
    );

    if (!hasPermission) {
      throw new ForbiddenException('Bạn không có quyền truy cập');
    }

    return true;
  }
}
