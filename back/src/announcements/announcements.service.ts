import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { User } from '../users/entities/user.entity';
import {
  AnnouncementDto,
  type CreateAnnouncementDto,
} from './dto/announcement.dto';
import { Announcement } from './entities/announcement.entity';
import { AnnouncementType } from './enums/announcement-type.enum';

@Injectable()
export class AnnouncementsService {
  constructor(
    @InjectRepository(Announcement)
    private readonly announcementsRepository: Repository<Announcement>,
  ) {}

  async findAllAnnouncements(): Promise<AnnouncementDto[]> {
    const [announcements, rules] = await Promise.all([
      this.announcementsRepository.find({
        where: { type: AnnouncementType.ANNOUNCEMENT },
        order: { id: 'DESC' },
      }),
      this.announcementsRepository.find({
        where: { type: AnnouncementType.RULE },
        order: { id: 'ASC' },
      }),
    ]);
    return [...announcements, ...rules].map((announcement) =>
      AnnouncementDto.fromEntity(announcement),
    );
  }

  async createAnnouncement(
    dto: CreateAnnouncementDto,
    author: User,
  ): Promise<AnnouncementDto> {
    const announcement = await this.announcementsRepository.save(
      this.announcementsRepository.create({ ...dto, userId: author.id }),
    );
    return AnnouncementDto.fromEntity(announcement);
  }

  async removeAnnouncement(id: number): Promise<void> {
    const result = await this.announcementsRepository.delete({ id });
    if (!result.affected) {
      throw new NotFoundException('Aviso não encontrado');
    }
  }
}
