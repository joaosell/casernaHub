import { Transform } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';
import { collapseSpaces, trim } from '../../common/validation/transforms';
import type { Announcement } from '../entities/announcement.entity';
import { AnnouncementType } from '../enums/announcement-type.enum';

export class CreateAnnouncementDto {
  @IsEnum(AnnouncementType, { message: 'Escolha entre regra e aviso' })
  type: AnnouncementType;

  @Length(3, 120, { message: 'O título deve ter entre 3 e 120 caracteres' })
  @IsNotEmpty({ message: 'Informe o título' })
  @IsString({ message: 'Informe o título' })
  @Transform(collapseSpaces)
  title: string;

  @MaxLength(1000, { message: 'O texto deve ter no máximo 1000 caracteres' })
  @IsNotEmpty({ message: 'Informe o texto' })
  @IsString({ message: 'Informe o texto' })
  @Transform(trim)
  content: string;
}

export class ReorderAnnouncementsDto {
  @IsInt({ each: true, message: 'IDs inválidos' })
  @ArrayNotEmpty({ message: 'Informe a nova ordem' })
  @IsArray({ message: 'Informe a nova ordem' })
  ids: number[];
}

export class AnnouncementDto {
  id: number;
  type: AnnouncementType;
  title: string;
  content: string;
  createdAt: Date;

  static fromEntity(announcement: Announcement): AnnouncementDto {
    return {
      id: announcement.id,
      type: announcement.type,
      title: announcement.title,
      content: announcement.content,
      createdAt: announcement.createdAt,
    };
  }
}
