import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { trimLowercase } from '../../common/validation/transforms';

export class LoginDto {
  /** @example 'joao@email.com' */
  @IsEmail({}, { message: 'Informe um e-mail válido' })
  @IsNotEmpty({ message: 'Informe o e-mail' })
  @IsString({ message: 'Informe o e-mail' })
  @Transform(trimLowercase)
  email: string;

  /** @example 'Caserna2026' */
  @IsNotEmpty({ message: 'Informe a senha' })
  @IsString({ message: 'Informe a senha' })
  password: string;
}
