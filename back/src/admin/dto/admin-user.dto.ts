import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { AuthUserDto } from '../../auth/dto/auth-user.dto';
import { PageQueryDto } from '../../common/dto/page-query.dto';
import { trimOrNull } from '../../common/validation/transforms';
import type { User } from '../../users/entities/user.entity';
import { UserType } from '../../users/enums/user-type.enum';

export class AdminUserDto extends AuthUserDto {
  suspendedAt: Date | null;

  static fromEntity(user: User): AdminUserDto {
    return { ...AuthUserDto.fromEntity(user), suspendedAt: user.suspendedAt };
  }
}

export class ListUsersQueryDto extends PageQueryDto {
  @MaxLength(100, { message: 'Busca muito longa' })
  @IsString({ message: 'A busca deve ser um texto' })
  @IsOptional()
  @Transform(trimOrNull)
  q?: string | null;
}

export class UpdateUserAdminDto {
  @IsEnum(UserType, { message: 'Tipo de usuário inválido' })
  @IsOptional()
  type?: UserType;

  @IsBoolean({ message: 'Aceita apenas true ou false' })
  @IsOptional()
  suspended?: boolean;
}
