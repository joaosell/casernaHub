import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { NAME_PATTERN } from '../../auth/dto/register.dto';
import { collapseSpaces, trimOrNull } from '../../common/validation/transforms';

export class UpdateProfileDto {
  @Matches(NAME_PATTERN, {
    message: 'O nome deve conter apenas letras e espaços',
  })
  @Length(2, 100, { message: 'O nome deve ter entre 2 e 100 caracteres' })
  @IsNotEmpty({ message: 'Informe o nome' })
  @IsString({ message: 'Informe o nome' })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(collapseSpaces)
  name?: string;

  @MaxLength(500, { message: 'A bio deve ter no máximo 500 caracteres' })
  @IsString({ message: 'A bio deve ser um texto' })
  @IsOptional()
  @Transform(trimOrNull)
  bio?: string | null;

  @Matches(/^\/api\/uploads\/\d+\.(?:jpg|jpeg|png|webp|gif)$/, {
    message: 'Imagem de perfil inválida',
  })
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsOptional()
  avatarUrl?: string | null;
}
