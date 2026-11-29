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
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import type { Page } from '../common/dto/page.dto';
import { VoteDto, VoteSummaryDto } from '../common/dto/vote-summary.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { User } from '../users/entities/user.entity';
import { ListTopicsQueryDto } from './dto/list-topics-query.dto';
import {
  CreateTopicDto,
  TopicDetailDto,
  TopicSummaryDto,
  UpdateTopicDto,
} from './dto/topic.dto';
import { TopicsService } from './topics.service';

@ApiTags('topics')
@Controller('topics')
export class TopicsController {
  constructor(private readonly topicsService: TopicsService) {}

  @Public()
  @Get()
  listTopics(
    @Query() query: ListTopicsQueryDto,
    @CurrentUser() viewer?: User,
  ): Promise<Page<TopicSummaryDto>> {
    return this.topicsService.listTopics(query, viewer);
  }

  @Public()
  @Get(':id')
  findOneTopic(
    @Param('id', ParseIdPipe) id: number,
    @CurrentUser() viewer?: User,
  ): Promise<TopicDetailDto> {
    return this.topicsService.findOne(id, viewer);
  }

  @Post()
  createTopic(
    @Body() dto: CreateTopicDto,
    @CurrentUser() user: User,
  ): Promise<TopicDetailDto> {
    return this.topicsService.createTopic(dto, user);
  }

  @Patch(':id')
  updateTopic(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateTopicDto,
    @CurrentUser() user: User,
  ): Promise<TopicDetailDto> {
    return this.topicsService.updateTopic(id, dto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeTopic(
    @Param('id', ParseIdPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<void> {
    return this.topicsService.removeTopic(id, user);
  }

  @Put(':id/vote')
  voteTopic(
    @Param('id', ParseIdPipe) id: number,
    @Body() { type }: VoteDto,
    @CurrentUser() user: User,
  ): Promise<VoteSummaryDto> {
    return this.topicsService.voteTopic(id, type, user);
  }

  @Delete(':id/vote')
  removeVoteTopic(
    @Param('id', ParseIdPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<VoteSummaryDto> {
    return this.topicsService.voteTopic(id, null, user);
  }

  @Put(':id/favorite')
  favoriteTopic(
    @Param('id', ParseIdPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<{ favorited: boolean }> {
    return this.topicsService.setFavorite(id, user, true);
  }

  @Delete(':id/favorite')
  unfavoriteTopic(
    @Param('id', ParseIdPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<{ favorited: boolean }> {
    return this.topicsService.setFavorite(id, user, false);
  }
}
