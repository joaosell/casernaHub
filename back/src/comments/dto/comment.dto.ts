import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import { AuthorDto } from '../../common/dto/author.dto';
import { VoteType } from '../../common/enums/vote-type.enum';
import { trim } from '../../common/validation/transforms';

export class UpdateCommentDto {
  @Length(1, 5000, {
    message: 'O comentário deve ter entre 1 e 5000 caracteres',
  })
  @IsNotEmpty({ message: 'Escreva o comentário' })
  @IsString({ message: 'Escreva o comentário' })
  @Transform(trim)
  content: string;
}

export class CreateCommentDto extends UpdateCommentDto {
  @Max(2_147_483_647, { message: 'Comentário respondido inválido' })
  @Min(1, { message: 'Comentário respondido inválido' })
  @IsInt({ message: 'Comentário respondido inválido' })
  @Type(() => Number)
  @IsOptional()
  parentId?: number | null;
}

export class CommentDto {
  id: number;
  topicId: number;
  parentId: number | null;
  content: string;
  author: AuthorDto;
  likes: number;
  dislikes: number;
  myVote: VoteType | null;
  createdAt: Date;
  updatedAt: Date;
}

export class CommentTopicDto {
  id: number;
  title: string;
}

export class CommentWithTopicDto extends CommentDto {
  topic: CommentTopicDto;
}
