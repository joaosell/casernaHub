import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { StaffOnly } from '../auth/decorators/staff-only.decorator';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { User } from '../users/entities/user.entity';
import { AnnouncementsService } from './announcements.service';
import {
  AnnouncementDto,
  CreateAnnouncementDto,
  ReorderAnnouncementsDto,
} from './dto/announcement.dto';

@ApiTags('announcements')
@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  @Public()
  @Get()
  findAllAnnouncements(): Promise<AnnouncementDto[]> {
    return this.announcementsService.findAllAnnouncements();
  }

  @StaffOnly()
  @Post()
  createAnnouncement(
    @Body() dto: CreateAnnouncementDto,
    @CurrentUser() author: User,
  ): Promise<AnnouncementDto> {
    return this.announcementsService.createAnnouncement(dto, author);
  }

  @StaffOnly()
  @Patch('reorder')
  reorderAnnouncements(
    @Body() dto: ReorderAnnouncementsDto,
  ): Promise<AnnouncementDto[]> {
    return this.announcementsService.reorderAnnouncements(dto.ids);
  }

  @StaffOnly()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeAnnouncement(@Param('id', ParseIdPipe) id: number): Promise<void> {
    return this.announcementsService.removeAnnouncement(id);
  }
}
