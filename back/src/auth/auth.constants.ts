import type { Request } from 'express';
import type { User } from '../users/entities/user.entity';

export const AUTH_COOKIE = 'casernahub_session';

export const BCRYPT_ROUNDS = 10;

export const IS_PUBLIC_KEY = 'auth:isPublic';
export const STAFF_ONLY_KEY = 'auth:staffOnly';
export const ADMIN_ONLY_KEY = 'auth:adminOnly';

export interface JwtPayload {
  sub: number;
}

export interface AuthenticatedRequest extends Request {
  user?: User;
}
