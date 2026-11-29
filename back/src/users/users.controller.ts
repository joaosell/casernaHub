import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { AuthUserDto } from '../auth/dto/auth-user.dto';
import { CommentsService } from '../comments/comments.service';
import { CommentWithTopicDto } from '../comments/dto/comment.dto';
import { PageQueryDto } from '../common/dto/page-query.dto';
import type { Page } from '../common/dto/page.dto';
import { TopicSummaryDto } from '../topics/dto/topic.dto';
import { TopicsService } from '../topics/topics.service';
import { ProfileDto } from './dto/profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly topicsService: TopicsService,
    private readonly commentsService: CommentsService,
  ) {}

  @Patch('me')
  async updateMe(
    @Body() dto: UpdateProfileDto,
    @CurrentUser() user: User,
  ): Promise<AuthUserDto> {
    const updated = await this.usersService.updateUser(user, dto);
    return AuthUserDto.fromEntity(updated);
  }

  @Get('me/favorites')
  findMyFavorites(
    @Query() pageQuery: PageQueryDto,
    @CurrentUser() user: User,
  ): Promise<Page<TopicSummaryDto>> {
    return this.topicsService.listFavorites(user, pageQuery);
  }

  @Public()
  @Get(':username')
  findProfile(@Param('username') username: string): Promise<ProfileDto> {
    return this.usersService.findProfile(username);
  }

  @Public()
  @Get(':username/topics')
  async findUserTopics(
    @Param('username') username: string,
    @Query() pageQuery: PageQueryDto,
    @CurrentUser() viewer?: User,
  ): Promise<Page<TopicSummaryDto>> {
    const user = await this.usersService.findByUsernameOrFail(username);
    return this.topicsService.listByAuthor(user.id, pageQuery, viewer);
  }

  @Public()
  @Get(':username/comments')
  async findUserComments(
    @Param('username') username: string,
    @Query() pageQuery: PageQueryDto,
    @CurrentUser() viewer?: User,
  ): Promise<Page<CommentWithTopicDto>> {
    const user = await this.usersService.findByUsernameOrFail(username);
    return this.commentsService.listByAuthor(user.id, pageQuery, viewer);
  }
}
