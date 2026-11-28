import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { MatchesProperty } from '../../common/validation/matches-property.decorator';
import {
  collapseSpaces,
  trimLowercase,
  trimOrNull,
} from '../../common/validation/transforms';

export const NAME_PATTERN = /^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$/u;
const USERNAME_PATTERN = /^[a-z0-9_]+$/;
const PASSWORD_PATTERN = /^(?=.*\p{Lu})(?=.*\d)/u;

export class RegisterDto {
  /**
   * Nome completo: apenas letras e espaços.
   * @example 'João Pedro Sell'
   */
  @Matches(NAME_PATTERN, {
    message: 'O nome deve conter apenas letras e espaços',
  })
  @Length(2, 100, { message: 'O nome deve ter entre 2 e 100 caracteres' })
  @IsNotEmpty({ message: 'Informe o nome' })
  @IsString({ message: 'Informe o nome' })
  @Transform(collapseSpaces)
  name: string;

  /**
   * Nome de usuário público (@username), único. Letras sem acento, números e
   * sublinhado; é salvo em minúsculas.
   * @example 'joao_sell'
   */
  @Matches(USERNAME_PATTERN, {
    message: 'Use apenas letras sem acento, números e _',
  })
  @Length(3, 30, {
    message: 'O nome de usuário deve ter entre 3 e 30 caracteres',
  })
  @IsNotEmpty({ message: 'Informe o nome de usuário' })
  @IsString({ message: 'Informe o nome de usuário' })
  @Transform(trimLowercase)
  username: string;

  /**
   * E-mail único; é salvo em minúsculas.
   * @example 'joao@email.com'
   */
  @MaxLength(255, { message: 'O e-mail deve ter no máximo 255 caracteres' })
  @IsEmail({}, { message: 'Informe um e-mail válido' })
  @IsNotEmpty({ message: 'Informe o e-mail' })
  @IsString({ message: 'Informe o e-mail' })
  @Transform(trimLowercase)
  email: string;

  /**
   * De 6 a 15 caracteres, com pelo menos uma letra maiúscula e um número.
   * @example 'Caserna2026'
   */
  @Matches(PASSWORD_PATTERN, {
    message: 'A senha deve ter pelo menos uma letra maiúscula e um número',
  })
  @Length(6, 15, { message: 'A senha deve ter entre 6 e 15 caracteres' })
  @IsNotEmpty({ message: 'Informe a senha' })
  @IsString({ message: 'Informe a senha' })
  password: string;

  /**
   * Repetição da senha.
   * @example 'Caserna2026'
   */
  @MatchesProperty('password', { message: 'As senhas não conferem' })
  @IsNotEmpty({ message: 'Confirme a senha' })
  @IsString({ message: 'Confirme a senha' })
  passwordConfirmation: string;

  /**
   * Apresentação opcional exibida no perfil.
   * @example 'Sargento da reserva, servi no 1º BIS em Manaus.'
   */
  @MaxLength(500, { message: 'A bio deve ter no máximo 500 caracteres' })
  @IsString({ message: 'A bio deve ser um texto' })
  @IsOptional()
  @Transform(trimOrNull)
  bio?: string | null;
}
