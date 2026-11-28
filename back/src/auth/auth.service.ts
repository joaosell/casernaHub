import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import {
  conflictingFieldsException,
  type FieldErrors,
} from '../common/validation/field-errors';
import type { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { BCRYPT_ROUNDS, type JwtPayload } from './auth.constants';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<User> {
    const taken = await this.usersService.findByEmailOrUsername(
      dto.email,
      dto.username,
    );

    const errors: FieldErrors = {};
    if (taken.some((user) => user.email === dto.email)) {
      errors.email = ['Este e-mail já está cadastrado'];
    }
    if (taken.some((user) => user.username === dto.username)) {
      errors.username = ['Este nome de usuário já está em uso'];
    }
    if (Object.keys(errors).length > 0) {
      throw conflictingFieldsException(errors);
    }

    return this.usersService.createUser({
      name: dto.name,
      username: dto.username,
      email: dto.email,
      bio: dto.bio ?? null,
      passwordHash: await hash(dto.password, BCRYPT_ROUNDS),
    });
  }

  async validateCredentials({ email, password }: LoginDto): Promise<User> {
    const user = await this.usersService.findByEmailWithPassword(email);

    if (!user || !(await compare(password, user.password))) {
      throw new UnauthorizedException('E-mail ou senha incorretos');
    }
    if (user.suspendedAt) {
      throw new ForbiddenException('Sua conta está suspensa');
    }
    return user;
  }

  createToken(user: User): Promise<string> {
    const payload: JwtPayload = { sub: user.id };
    return this.jwtService.signAsync(payload);
  }
}
