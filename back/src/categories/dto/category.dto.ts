import { PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';
import { collapseSpaces, trimOrNull } from '../../common/validation/transforms';

export class CreateCategoryDto {
  @Length(2, 60, { message: 'O nome deve ter entre 2 e 60 caracteres' })
  @IsNotEmpty({ message: 'Informe o nome' })
  @IsString({ message: 'Informe o nome' })
  @Transform(collapseSpaces)
  name: string;

  @MaxLength(300, {
    message: 'A descrição deve ter no máximo 300 caracteres',
  })
  @IsString({ message: 'A descrição deve ser um texto' })
  @IsOptional()
  @Transform(trimOrNull)
  description?: string | null;
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto, {
  skipNullProperties: false,
}) {}

export class CategoryDto {
  id: number;
  name: string;
  description: string | null;
  topicsCount: number;
}
