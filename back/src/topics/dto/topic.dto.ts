import { PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { AuthorDto } from '../../common/dto/author.dto';
import { VoteType } from '../../common/enums/vote-type.enum';
import { collapseSpaces, trim } from '../../common/validation/transforms';

export class CreateTopicDto {
  @Length(5, 150, { message: 'O título deve ter entre 5 e 150 caracteres' })
  @IsNotEmpty({ message: 'Informe o título' })
  @IsString({ message: 'Informe o título' })
  @Transform(collapseSpaces)
  title: string;

  @MaxLength(20000, {
    message: 'O conteúdo deve ter no máximo 20000 caracteres',
  })
  @IsNotEmpty({ message: 'Escreva o conteúdo do tópico' })
  @IsString({ message: 'Escreva o conteúdo do tópico' })
  @Transform(trim)
  content: string;

  @ArrayUnique({ message: 'Categoria repetida' })
  @ArrayMaxSize(5, { message: 'Escolha no máximo 5 categorias' })
  @ArrayMinSize(1, { message: 'Escolha pelo menos uma categoria' })
  @Max(2_147_483_647, { each: true, message: 'Categoria inválida' })
  @Min(1, { each: true, message: 'Categoria inválida' })
  @IsInt({ each: true, message: 'Categoria inválida' })
  @Type(() => Number)
  @IsArray({ message: 'Escolha pelo menos uma categoria' })
  categoryIds: number[];
}

export class UpdateTopicDto extends PartialType(CreateTopicDto, {
  skipNullProperties: false,
}) {}

export class TopicCategoryDto {
  id: number;
  name: string;
}

export class TopicSummaryDto {
  id: number;
  title: string;
  excerpt: string;
  /** URLs das imagens do conteúdo, para prévia no feed. */
  images: string[];
  author: AuthorDto;
  categories: TopicCategoryDto[];
  likes: number;
  dislikes: number;
  commentsCount: number;
  myVote: VoteType | null;
  favorited: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class TopicDetailDto extends TopicSummaryDto {
  content: string;
}
