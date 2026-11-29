import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PageQueryDto } from '../../common/dto/page-query.dto';
import { trimOrNull } from '../../common/validation/transforms';

export enum TopicSort {
  RECENT = 'recent',
  TOP = 'top',
  COMMENTED = 'commented',
}

export class ListTopicsQueryDto extends PageQueryDto {
  @Max(2_147_483_647, { message: 'Categoria inválida' })
  @Min(1, { message: 'Categoria inválida' })
  @IsInt({ message: 'Categoria inválida' })
  @Type(() => Number)
  @IsOptional()
  categoryId?: number;

  @MaxLength(100, { message: 'Busca muito longa' })
  @IsString({ message: 'A busca deve ser um texto' })
  @IsOptional()
  @Transform(trimOrNull)
  q?: string | null;

  @IsEnum(TopicSort, { message: 'Ordenação inválida' })
  @IsOptional()
  sort: TopicSort = TopicSort.RECENT;
}
