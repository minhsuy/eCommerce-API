import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AccessTokenPayload } from '../types/token.type';

type UserPayloadKeys = keyof Omit<AccessTokenPayload, 'iat' | 'exp'>;

export const CurrentUser = createParamDecorator(
  (key: UserPayloadKeys | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request['user'] as AccessTokenPayload;
    return key ? user?.[key] : user;
  },
);
