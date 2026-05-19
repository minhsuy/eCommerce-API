import { SetMetadata } from '@nestjs/common';
import { RoleName, ROLES_KEY } from '../constants/constant';

export const Roles = (
  ...roles: Array<(typeof RoleName)[keyof typeof RoleName]>
) => SetMetadata(ROLES_KEY, roles);
