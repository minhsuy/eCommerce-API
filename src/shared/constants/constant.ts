export const RoleName = {
  Admin: 'ADMIN',
  Client: 'CLIENT',
  Seller: 'SELLER',
} as const;

export const HTTPMethod = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
  PATCH: 'PATCH',
  OPTIONS: 'OPTIONS',
  HEAD: 'HEAD',
} as const;

export const VerificationCode = {
  Register: 'REGISTER',
  Forgot_Password: 'FORGOT_PASSWORD',
} as const;

export const IS_PUBLIC_KEY = 'isPublic' as const;

export const ROLES_KEY = 'roles' as const;

export const payment_queue = 'payment';

export const payment_cancel_queue = 'payment_cancel';
