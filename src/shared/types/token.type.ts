export interface AccessTokenPayload {
  userId: number;
  deviceId: number;
  roleId: number;
  roleName: string;

  iat: number;
  exp: number;
}

export interface RefreshTokenPayload {
  userId: number;
  deviceId: number;
  iat: number;
  exp: number;
}

export interface CreateAccessTokenInput {
  userId: number;
  deviceId: number;
  roleId: number;
  roleName?: string;
}

export interface CreateRefreshTokenInput {
  userId: number;
  deviceId: number;
}
