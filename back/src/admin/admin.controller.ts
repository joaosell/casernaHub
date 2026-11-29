import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { StaffOnly } from '../auth/decorators/staff-only.decorator';
import { CommentsService } from '../comments/comments.service';
import { CommentWithTopicDto } from '../comments/dto/comment.dto';
import { PageQueryDto } from '../common/dto/page-query.dto';
import { toPage, type Page } from '../common/dto/page.dto';
import { isStaff } from '../common/permissions';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { User } from '../users/entities/user.entity';
import { UserType } from '../users/enums/user-type.enum';
import { UsersService } from '../users/users.service';
import {
  AdminUserDto,
  ListUsersQueryDto,
  UpdateUserAdminDto,
} from './dto/admin-user.dto';

@ApiTags('admin')
@StaffOnly()
@Controller('admin')
export class AdminController {
  constructor(
    private readonly usersService: UsersService,
    private readonly commentsService: CommentsService,
  ) {}

  @Get('users')
  async users(@Query() query: ListUsersQueryDto): Promise<Page<AdminUserDto>> {
    const [users, total] = await this.usersService.searchUser(
      query.q,
      query.offset,
      query.pageSize,
    );
    return toPage(
      users.map((user) => AdminUserDto.fromEntity(user)),
      total,
      query,
    );
  }

  @Patch('users/:id')
  async updateUser(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateUserAdminDto,
    @CurrentUser() actor: User,
  ): Promise<AdminUserDto> {
    if (id === actor.id) {
      throw new ForbiddenException('Você não pode alterar a própria conta');
    }
    const target = await this.usersService.findByIdOrFail(id);
    const actorIsAdmin = actor.type === UserType.ADMIN;

    if (dto.type !== undefined && !actorIsAdmin) {
      throw new ForbiddenException(
        'Apenas administradores podem alterar papéis',
      );
    }

    if (isStaff(target) && !actorIsAdmin) {
      throw new ForbiddenException(
        'Apenas administradores podem alterar contas da equipe',
      );
    }

    const updated = await this.usersService.updateUser(target, {
      ...(dto.type !== undefined && { type: dto.type }),
      ...(dto.suspended !== undefined && {
        suspendedAt: dto.suspended ? new Date() : null,
      }),
    });
    return AdminUserDto.fromEntity(updated);
  }

  @Get('comments')
  comments(
    @Query() pageQuery: PageQueryDto,
    @CurrentUser() viewer: User,
  ): Promise<Page<CommentWithTopicDto>> {
    return this.commentsService.listRecent(pageQuery, viewer);
  }
}
