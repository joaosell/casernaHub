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
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { VoteDto, VoteSummaryDto } from '../common/dto/vote-summary.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { User } from '../users/entities/user.entity';
import { CommentsService } from './comments.service';
import {
  CommentDto,
  CreateCommentDto,
  UpdateCommentDto,
} from './dto/comment.dto';

@ApiTags('comments')
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Public()
  @Get('topics/:topicId/comments')
  listByTopic(
    @Param('topicId', ParseIdPipe) topicId: number,
    @CurrentUser() viewer?: User,
  ): Promise<CommentDto[]> {
    return this.commentsService.listByTopic(topicId, viewer);
  }

  @Post('topics/:topicId/comments')
  createComment(
    @Param('topicId', ParseIdPipe) topicId: number,
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: User,
  ): Promise<CommentDto> {
    return this.commentsService.createComment(topicId, dto, user);
  }

  @Patch('comments/:id')
  updateComment(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateCommentDto,
    @CurrentUser() user: User,
  ): Promise<CommentDto> {
    return this.commentsService.updateComment(id, dto, user);
  }

  @Delete('comments/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeComment(
    @Param('id', ParseIdPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<void> {
    return this.commentsService.removeComment(id, user);
  }

  @Put('comments/:id/vote')
  voteComment(
    @Param('id', ParseIdPipe) id: number,
    @Body() { type }: VoteDto,
    @CurrentUser() user: User,
  ): Promise<VoteSummaryDto> {
    return this.commentsService.vote(id, type, user);
  }

  @Delete('comments/:id/vote')
  removeVoteComment(
    @Param('id', ParseIdPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<VoteSummaryDto> {
    return this.commentsService.vote(id, null, user);
  }
}
