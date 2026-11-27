import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { CookieOptions, Response } from 'express';
import { NodeEnv, type EnvironmentVariables } from '../config/env.validation';
import { User } from '../users/entities/user.entity';
import { AUTH_COOKIE } from './auth.constants';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { AuthUserDto } from './dto/auth-user.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  /** Cria a conta (sempre como membro) e já inicia a sessão. */
  @Public()
  @Post('register')
  @ApiConflictResponse({
    description: 'E-mail ou nome de usuário já cadastrado.',
  })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthUserDto> {
    const user = await this.authService.register(dto);
    await this.startSession(response, user);
    return AuthUserDto.fromEntity(user);
  }

  /**
   * Inicia a sessão. O token fica num cookie httpOnly, que o navegador
   * envia sozinho nas próximas requisições (inclusive pelo Swagger).
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiUnauthorizedResponse({ description: 'E-mail ou senha incorretos.' })
  @ApiForbiddenResponse({ description: 'Conta suspensa.' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthUserDto> {
    const user = await this.authService.validateCredentials(dto);
    await this.startSession(response, user);
    return AuthUserDto.fromEntity(user);
  }

  /** Encerra a sessão apagando o cookie. */
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(AUTH_COOKIE, this.cookieOptions());
  }

  /** Usuário da sessão atual. O front usa para restaurar o login ao abrir. */
  @Get('me')
  @ApiUnauthorizedResponse({ description: 'Sem sessão válida.' })
  @ApiForbiddenResponse({ description: 'Conta suspensa.' })
  me(@CurrentUser() user: User): AuthUserDto {
    return AuthUserDto.fromEntity(user);
  }

  private async startSession(response: Response, user: User): Promise<void> {
    const token = await this.authService.createToken(user);
    const days = this.config.get('JWT_EXPIRES_IN_DAYS', { infer: true });
    response.cookie(AUTH_COOKIE, token, {
      ...this.cookieOptions(),
      maxAge: days * DAY_IN_MS,
    });
  }

  private cookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure:
        this.config.get('NODE_ENV', { infer: true }) === NodeEnv.PRODUCTION,
      path: '/',
    };
  }
}
