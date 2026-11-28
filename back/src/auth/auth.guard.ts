import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { User } from '../users/entities/user.entity';
import { STAFF_TYPES, UserType } from '../users/enums/user-type.enum';
import { UsersService } from '../users/users.service';
import {
  ADMIN_ONLY_KEY,
  AUTH_COOKIE,
  IS_PUBLIC_KEY,
  STAFF_ONLY_KEY,
  type AuthenticatedRequest,
  type JwtPayload,
} from './auth.constants';

/** Guards para moderacao de user */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(
      IS_PUBLIC_KEY,
      targets,
    );
    const staffOnly = this.reflector.getAllAndOverride<boolean | undefined>(
      STAFF_ONLY_KEY,
      targets,
    );
    const adminOnly = this.reflector.getAllAndOverride<boolean | undefined>(
      ADMIN_ONLY_KEY,
      targets,
    );

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = await this.authenticate(request);

    if (isPublic) {
      if (user && !user.suspendedAt) {
        request.user = user;
      }
      return true;
    }

    if (!user) {
      throw new UnauthorizedException('Faça login para continuar');
    }
    if (user.suspendedAt) {
      throw new ForbiddenException('Sua conta está suspensa');
    }
    if (staffOnly && !STAFF_TYPES.includes(user.type)) {
      throw new ForbiddenException(
        'Apenas moderadores e administradores podem fazer isso',
      );
    }
    if (adminOnly && user.type !== UserType.ADMIN) {
      throw new ForbiddenException('Apenas administradores podem fazer isso');
    }

    request.user = user;
    return true;
  }

  private async authenticate(
    request: AuthenticatedRequest,
  ): Promise<User | null> {
    const token: unknown = request.cookies?.[AUTH_COOKIE];
    if (typeof token !== 'string' || token === '') {
      return null;
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      return null;
    }
    if (typeof payload.sub !== 'number') {
      return null;
    }

    return this.usersService.findById(payload.sub);
  }
}
