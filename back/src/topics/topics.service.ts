import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { Comment } from '../comments/entities/comment.entity';
import { AuthorDto } from '../common/dto/author.dto';
import type { PageQueryDto } from '../common/dto/page-query.dto';
import { toPage, type Page } from '../common/dto/page.dto';
import type { VoteSummaryDto } from '../common/dto/vote-summary.dto';
import type { VoteType } from '../common/enums/vote-type.enum';
import { assertExists, findOrFail } from '../common/find-or-fail';
import { canManage } from '../common/permissions';
import { likePattern, toInt } from '../common/sql';
import { invalidFieldsException } from '../common/validation/field-errors';
import { Favorite } from '../favorites/entities/favorite.entity';
import type { User } from '../users/entities/user.entity';
import {
  TopicSort,
  type ListTopicsQueryDto,
} from './dto/list-topics-query.dto';
import type {
  CreateTopicDto,
  TopicDetailDto,
  TopicSummaryDto,
  UpdateTopicDto,
} from './dto/topic.dto';
import { TopicCategory } from './entities/topic-category.entity';
import { TopicVote } from './entities/topic-vote.entity';
import { Topic } from './entities/topic.entity';

type TopicFilters = Partial<
  Pick<ListTopicsQueryDto, 'categoryId' | 'q' | 'sort'>
> & {
  authorId?: number;
  favoritedBy?: number;
};

type TopicStats = Pick<
  TopicSummaryDto,
  'likes' | 'dislikes' | 'commentsCount' | 'myVote' | 'favorited'
>;

const IMAGE_IN_CONTENT =
  /(?:https?:\/\/[^\s<]+?\.(?:png|jpe?g|gif|webp|avif)(?:\?\S*)?|\/api\/uploads\/\d+\.(?:png|jpe?g|gif|webp))/gi;

const MAX_PREVIEW_IMAGES = 4;

@Injectable()
export class TopicsService {
  constructor(
    @InjectRepository(Topic)
    private readonly topicsRepository: Repository<Topic>,
    @InjectRepository(TopicVote)
    private readonly votesRepository: Repository<TopicVote>,
    @InjectRepository(Comment)
    private readonly commentsRepository: Repository<Comment>,
    @InjectRepository(Favorite)
    private readonly favoritesRepository: Repository<Favorite>,
    private readonly categoriesService: CategoriesService,
    private readonly dataSource: DataSource,
  ) {}

  listTopics(
    query: ListTopicsQueryDto,
    viewer?: User,
  ): Promise<Page<TopicSummaryDto>> {
    return this.listWhere(query, query, viewer);
  }

  listByAuthor(
    authorId: number,
    pageQuery: PageQueryDto,
    viewer?: User,
  ): Promise<Page<TopicSummaryDto>> {
    return this.listWhere(pageQuery, { authorId }, viewer);
  }

  listFavorites(
    user: User,
    pageQuery: PageQueryDto,
  ): Promise<Page<TopicSummaryDto>> {
    return this.listWhere(pageQuery, { favoritedBy: user.id }, user);
  }

  async findOne(id: number, viewer?: User): Promise<TopicDetailDto> {
    const topic = await findOrFail(
      this.topicsRepository,
      { id },
      'Tópico não encontrado',
      { relations: { author: true, topicCategories: { category: true } } },
    );
    const stats = await this.loadStats([id], viewer);
    return { ...this.toSummary(topic, stats.get(id)!), content: topic.content };
  }

  async createTopic(
    dto: CreateTopicDto,
    author: User,
  ): Promise<TopicDetailDto> {
    await this.assertCategoriesExist(dto.categoryIds);

    const topicId = await this.dataSource.transaction(async (manager) => {
      const topic = await manager.save(
        manager.create(Topic, {
          title: dto.title,
          content: dto.content,
          userId: author.id,
        }),
      );
      await manager.insert(
        TopicCategory,
        dto.categoryIds.map((categoryId) => ({
          topicId: topic.id,
          categoryId,
        })),
      );
      return topic.id;
    });

    return this.findOne(topicId, author);
  }

  async updateTopic(
    id: number,
    dto: UpdateTopicDto,
    user: User,
  ): Promise<TopicDetailDto> {
    const topic = await this.findManageable(id, user);
    if (dto.categoryIds) {
      await this.assertCategoriesExist(dto.categoryIds);
    }

    await this.dataSource.transaction(async (manager) => {
      if (dto.title !== undefined) topic.title = dto.title;
      if (dto.content !== undefined) topic.content = dto.content;
      await manager.save(topic);

      if (dto.categoryIds) {
        await manager.delete(TopicCategory, { topicId: id });
        await manager.insert(
          TopicCategory,
          dto.categoryIds.map((categoryId) => ({ topicId: id, categoryId })),
        );
      }
    });

    return this.findOne(id, user);
  }

  async removeTopic(id: number, user: User): Promise<void> {
    const topic = await this.findManageable(id, user);
    await this.topicsRepository.remove(topic);
  }

  async voteTopic(
    id: number,
    type: VoteType | null,
    user: User,
  ): Promise<VoteSummaryDto> {
    await assertExists(this.topicsRepository, { id }, 'Tópico não encontrado');

    if (type) {
      await this.votesRepository.upsert(
        { userId: user.id, topicId: id, type },
        { conflictPaths: ['userId', 'topicId'] },
      );
    } else {
      await this.votesRepository.delete({ userId: user.id, topicId: id });
    }

    const { likes, dislikes, myVote } = (await this.loadStats([id], user)).get(
      id,
    )!;
    return { likes, dislikes, myVote };
  }

  async setFavorite(
    id: number,
    user: User,
    favorited: boolean,
  ): Promise<{ favorited: boolean }> {
    await assertExists(this.topicsRepository, { id }, 'Tópico não encontrado');

    if (favorited) {
      await this.favoritesRepository
        .createQueryBuilder()
        .insert()
        .values({ userId: user.id, topicId: id })
        .orIgnore()
        .execute();
    } else {
      await this.favoritesRepository.delete({ userId: user.id, topicId: id });
    }
    return { favorited };
  }

  private async listWhere(
    pageQuery: PageQueryDto,
    filters: TopicFilters,
    viewer?: User,
  ): Promise<Page<TopicSummaryDto>> {
    const qb = this.topicsRepository.createQueryBuilder('t');
    if (filters.authorId) {
      qb.andWhere('t.user_id = :authorId', { authorId: filters.authorId });
    }
    if (filters.favoritedBy) {
      qb.innerJoin(
        Favorite,
        'f',
        'f.topic_id = t.id AND f.user_id = :favoritedBy',
        { favoritedBy: filters.favoritedBy },
      );
    }
    if (filters.categoryId) {
      qb.andWhere(
        'EXISTS (SELECT 1 FROM topic_categories tc WHERE tc.topic_id = t.id AND tc.category_id = :categoryId)',
        { categoryId: filters.categoryId },
      );
    }
    if (filters.q) {
      qb.andWhere('(t.title ILIKE :q OR t.content ILIKE :q)', {
        q: likePattern(filters.q),
      });
    }

    const total = await qb.getCount();

    qb.select('t.id', 'id');
    if (filters.favoritedBy) {
      qb.orderBy('f.created_at', 'DESC');
    } else if (filters.sort === TopicSort.TOP) {
      qb.addSelect(
        `(SELECT COUNT(*) FILTER (WHERE v.type = 'like') - COUNT(*) FILTER (WHERE v.type = 'dislike') FROM topic_votes v WHERE v.topic_id = t.id)`,
        'score',
      ).orderBy('score', 'DESC');
    } else if (filters.sort === TopicSort.COMMENTED) {
      qb.addSelect(
        '(SELECT COUNT(*) FROM comments c WHERE c.topic_id = t.id)',
        'comments_count',
      ).orderBy('comments_count', 'DESC');
    }
    qb.addOrderBy('t.created_at', 'DESC')
      .addOrderBy('t.id', 'DESC')
      .offset(pageQuery.offset)
      .limit(pageQuery.pageSize);

    const rows = await qb.getRawMany<{ id: number }>();
    const items = await this.loadSummaries(
      rows.map((row) => row.id),
      viewer,
    );
    return toPage(items, total, pageQuery);
  }

  private async loadSummaries(
    ids: number[],
    viewer?: User,
  ): Promise<TopicSummaryDto[]> {
    if (ids.length === 0) return [];

    const [topics, stats] = await Promise.all([
      this.topicsRepository.find({
        where: { id: In(ids) },
        relations: { author: true, topicCategories: { category: true } },
      }),
      this.loadStats(ids, viewer),
    ]);
    const byId = new Map(topics.map((topic) => [topic.id, topic]));

    return ids
      .map((id) => byId.get(id))
      .filter((topic): topic is Topic => !!topic)
      .map((topic) => this.toSummary(topic, stats.get(topic.id)!));
  }

  private async loadStats(
    ids: number[],
    viewer?: User,
  ): Promise<Map<number, TopicStats>> {
    const [votes, comments, myVotes, favorites] = await Promise.all([
      this.votesRepository
        .createQueryBuilder('v')
        .select('v.topic_id', 'topicId')
        .addSelect(`COUNT(*) FILTER (WHERE v.type = 'like')`, 'likes')
        .addSelect(`COUNT(*) FILTER (WHERE v.type = 'dislike')`, 'dislikes')
        .where('v.topic_id IN (:...ids)', { ids })
        .groupBy('v.topic_id')
        .getRawMany<{ topicId: number; likes: string; dislikes: string }>(),
      this.commentsRepository
        .createQueryBuilder('c')
        .select('c.topic_id', 'topicId')
        .addSelect('COUNT(*)', 'count')
        .where('c.topic_id IN (:...ids)', { ids })
        .groupBy('c.topic_id')
        .getRawMany<{ topicId: number; count: string }>(),
      viewer
        ? this.votesRepository.find({
            select: { topicId: true, type: true },
            where: { userId: viewer.id, topicId: In(ids) },
          })
        : [],
      viewer
        ? this.favoritesRepository.find({
            select: { topicId: true },
            where: { userId: viewer.id, topicId: In(ids) },
          })
        : [],
    ]);

    const votesById = new Map(votes.map((row) => [row.topicId, row]));
    const commentsById = new Map(
      comments.map((row) => [row.topicId, toInt(row.count)]),
    );
    const myVoteById = new Map(
      myVotes.map((vote) => [vote.topicId, vote.type]),
    );
    const favoriteIds = new Set(favorites.map((favorite) => favorite.topicId));

    return new Map(
      ids.map((id) => [
        id,
        {
          likes: toInt(votesById.get(id)?.likes),
          dislikes: toInt(votesById.get(id)?.dislikes),
          commentsCount: commentsById.get(id) ?? 0,
          myVote: myVoteById.get(id) ?? null,
          favorited: favoriteIds.has(id),
        },
      ]),
    );
  }

  private toSummary(topic: Topic, stats: TopicStats): TopicSummaryDto {
    const images = topic.content.match(IMAGE_IN_CONTENT) ?? [];
    let plain = topic.content;
    for (const url of images) {
      plain = plain.replace(url, ' ');
    }
    const text = plain.replace(/\s+/g, ' ').trim();
    return {
      id: topic.id,
      title: topic.title,
      excerpt: text.length > 280 ? `${text.slice(0, 280).trimEnd()}…` : text,
      images: images.slice(0, MAX_PREVIEW_IMAGES),
      author: AuthorDto.fromEntity(topic.author),
      categories: topic.topicCategories
        .map(({ category }) => ({ id: category.id, name: category.name }))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
      ...stats,
      createdAt: topic.createdAt,
      updatedAt: topic.updatedAt,
    };
  }

  private async findManageable(id: number, user: User): Promise<Topic> {
    const topic = await findOrFail(
      this.topicsRepository,
      { id },
      'Tópico não encontrado',
    );
    if (!canManage(user, topic.userId)) {
      throw new ForbiddenException(
        'Apenas o autor ou a moderação podem alterar este tópico',
      );
    }
    return topic;
  }

  private async assertCategoriesExist(ids: number[]): Promise<void> {
    const found = await this.categoriesService.findByIds(ids);
    if (found.length !== ids.length) {
      throw invalidFieldsException({
        categoryIds: ['Uma ou mais categorias não existem'],
      });
    }
  }
}
