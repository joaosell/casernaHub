import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { AuthorDto } from '../common/dto/author.dto';
import type { PageQueryDto } from '../common/dto/page-query.dto';
import { toPage, type Page } from '../common/dto/page.dto';
import type { VoteSummaryDto } from '../common/dto/vote-summary.dto';
import type { VoteType } from '../common/enums/vote-type.enum';
import { assertExists, findOrFail } from '../common/find-or-fail';
import { canManage } from '../common/permissions';
import { toInt } from '../common/sql';
import { invalidFieldsException } from '../common/validation/field-errors';
import { Topic } from '../topics/entities/topic.entity';
import type { User } from '../users/entities/user.entity';
import type {
  CommentDto,
  CommentWithTopicDto,
  CreateCommentDto,
  UpdateCommentDto,
} from './dto/comment.dto';
import { CommentVote } from './entities/comment-vote.entity';
import { Comment } from './entities/comment.entity';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentsRepository: Repository<Comment>,
    @InjectRepository(CommentVote)
    private readonly votesRepository: Repository<CommentVote>,
    @InjectRepository(Topic)
    private readonly topicsRepository: Repository<Topic>,
  ) {}

  async listByTopic(topicId: number, viewer?: User): Promise<CommentDto[]> {
    await this.assertTopicExists(topicId);

    const comments = await this.commentsRepository.find({
      where: { topicId },
      relations: { author: true },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    const stats = await this.loadStats(
      comments.map((comment) => comment.id),
      viewer,
    );
    return comments.map((comment) =>
      this.toDto(comment, stats.get(comment.id)!),
    );
  }

  listByAuthor(
    authorId: number,
    pageQuery: PageQueryDto,
    viewer?: User,
  ): Promise<Page<CommentWithTopicDto>> {
    return this.listWithTopic(pageQuery, viewer, authorId);
  }

  listRecent(
    pageQuery: PageQueryDto,
    viewer?: User,
  ): Promise<Page<CommentWithTopicDto>> {
    return this.listWithTopic(pageQuery, viewer);
  }

  async createComment(
    topicId: number,
    dto: CreateCommentDto,
    author: User,
  ): Promise<CommentDto> {
    await this.assertTopicExists(topicId);

    if (dto.parentId) {
      const parentExists = await this.commentsRepository.existsBy({
        id: dto.parentId,
        topicId,
      });
      if (!parentExists) {
        throw invalidFieldsException({
          parentId: ['O comentário respondido não existe neste tópico'],
        });
      }
    }

    const saved = await this.commentsRepository.save(
      this.commentsRepository.create({
        topicId,
        userId: author.id,
        parentId: dto.parentId ?? null,
        content: dto.content,
      }),
    );
    return this.findDto(saved.id, author);
  }

  async updateComment(
    id: number,
    dto: UpdateCommentDto,
    user: User,
  ): Promise<CommentDto> {
    const comment = await this.findCommentOrFail(id);
    if (comment.userId !== user.id) {
      throw new ForbiddenException('Apenas o autor pode editar o comentário');
    }
    comment.content = dto.content;
    await this.commentsRepository.save(comment);
    return this.findDto(id, user);
  }

  async removeComment(id: number, user: User): Promise<void> {
    const comment = await this.findCommentOrFail(id);
    if (!canManage(user, comment.userId)) {
      throw new ForbiddenException(
        'Apenas o autor ou a moderação podem remover o comentário',
      );
    }
    await this.commentsRepository.remove(comment);
  }

  async vote(
    id: number,
    type: VoteType | null,
    user: User,
  ): Promise<VoteSummaryDto> {
    await this.findCommentOrFail(id);

    if (type) {
      await this.votesRepository.upsert(
        { userId: user.id, commentId: id, type },
        { conflictPaths: ['userId', 'commentId'] },
      );
    } else {
      await this.votesRepository.delete({ userId: user.id, commentId: id });
    }
    return (await this.loadStats([id], user)).get(id)!;
  }

  private async listWithTopic(
    pageQuery: PageQueryDto,
    viewer: User | undefined,
    authorId?: number,
  ): Promise<Page<CommentWithTopicDto>> {
    const [comments, total] = await this.commentsRepository.findAndCount({
      where: authorId ? { userId: authorId } : {},
      relations: { author: true, topic: true },
      order: { createdAt: 'DESC', id: 'DESC' },
      skip: pageQuery.offset,
      take: pageQuery.pageSize,
    });
    const stats = await this.loadStats(
      comments.map((comment) => comment.id),
      viewer,
    );
    const items = comments.map((comment) => ({
      ...this.toDto(comment, stats.get(comment.id)!),
      topic: { id: comment.topic.id, title: comment.topic.title },
    }));
    return toPage(items, total, pageQuery);
  }

  private async findDto(id: number, viewer: User): Promise<CommentDto> {
    const comment = await this.commentsRepository.findOneOrFail({
      where: { id },
      relations: { author: true },
    });
    const stats = await this.loadStats([id], viewer);
    return this.toDto(comment, stats.get(id)!);
  }

  private async loadStats(
    ids: number[],
    viewer?: User,
  ): Promise<Map<number, VoteSummaryDto>> {
    if (ids.length === 0) return new Map();

    const [counts, myVotes] = await Promise.all([
      this.votesRepository
        .createQueryBuilder('v')
        .select('v.comment_id', 'commentId')
        .addSelect(`COUNT(*) FILTER (WHERE v.type = 'like')`, 'likes')
        .addSelect(`COUNT(*) FILTER (WHERE v.type = 'dislike')`, 'dislikes')
        .where('v.comment_id IN (:...ids)', { ids })
        .groupBy('v.comment_id')
        .getRawMany<{ commentId: number; likes: string; dislikes: string }>(),
      viewer
        ? this.votesRepository.find({
            select: { commentId: true, type: true },
            where: { userId: viewer.id, commentId: In(ids) },
          })
        : [],
    ]);

    const countsById = new Map(counts.map((row) => [row.commentId, row]));
    const myVoteById = new Map(
      myVotes.map((vote) => [vote.commentId, vote.type]),
    );

    return new Map(
      ids.map((id) => [
        id,
        {
          likes: toInt(countsById.get(id)?.likes),
          dislikes: toInt(countsById.get(id)?.dislikes),
          myVote: myVoteById.get(id) ?? null,
        },
      ]),
    );
  }

  private toDto(comment: Comment, stats: VoteSummaryDto): CommentDto {
    return {
      id: comment.id,
      topicId: comment.topicId,
      parentId: comment.parentId,
      content: comment.content,
      author: AuthorDto.fromEntity(comment.author),
      ...stats,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
    };
  }

  private findCommentOrFail(id: number): Promise<Comment> {
    return findOrFail(
      this.commentsRepository,
      { id },
      'Comentário não encontrado',
    );
  }

  private assertTopicExists(topicId: number): Promise<void> {
    return assertExists(
      this.topicsRepository,
      { id: topicId },
      'Tópico não encontrado',
    );
  }
}
