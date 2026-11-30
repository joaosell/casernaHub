import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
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
        order: { position: 'ASC', id: 'ASC' },
      }),
      this.announcementsRepository.find({
        where: { type: AnnouncementType.RULE },
        order: { position: 'ASC', id: 'ASC' },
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
    const last = await this.announcementsRepository.findOne({
      where: { type: dto.type },
      order: { position: 'DESC' },
    });
    const announcement = await this.announcementsRepository.save(
      this.announcementsRepository.create({
        ...dto,
        userId: author.id,
        position: last ? last.position + 1 : 0,
      }),
    );
    return AnnouncementDto.fromEntity(announcement);
  }

  async reorderAnnouncements(ids: number[]): Promise<AnnouncementDto[]> {
    const unique = new Set(ids);
    if (unique.size !== ids.length) {
      throw new BadRequestException('A nova ordem tem IDs repetidos');
    }
    const found = await this.announcementsRepository.findBy({ id: In(ids) });
    if (found.length !== ids.length) {
      throw new NotFoundException('Algum aviso da lista não existe mais');
    }
    if (new Set(found.map((item) => item.type)).size > 1) {
      throw new BadRequestException(
        'Só é possível reordenar itens do mesmo tipo',
      );
    }
    await this.announcementsRepository.manager.transaction(async (manager) => {
      await Promise.all(
        ids.map((id, index) =>
          manager.update(Announcement, { id }, { position: index }),
        ),
      );
    });
    return this.findAllAnnouncements();
  }

  async removeAnnouncement(id: number): Promise<void> {
    const result = await this.announcementsRepository.delete({ id });
    if (!result.affected) {
      throw new NotFoundException('Aviso não encontrado');
    }
  }
}
