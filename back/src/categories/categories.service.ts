import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { findOrFail } from '../common/find-or-fail';
import { toInt } from '../common/sql';
import { conflictingFieldsException } from '../common/validation/field-errors';
import { TopicCategory } from '../topics/entities/topic-category.entity';
import type {
  CategoryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dto/category.dto';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    @InjectRepository(TopicCategory)
    private readonly topicCategoriesRepository: Repository<TopicCategory>,
  ) {}

  async findAllCategories(): Promise<CategoryDto[]> {
    const [categories, counts] = await Promise.all([
      this.categoriesRepository.find({ order: { name: 'ASC' } }),
      this.topicCategoriesRepository
        .createQueryBuilder('tc')
        .select('tc.category_id', 'categoryId')
        .addSelect('COUNT(*)', 'count')
        .groupBy('tc.category_id')
        .getRawMany<{ categoryId: number; count: string }>(),
    ]);
    const byId = new Map(
      counts.map((row) => [row.categoryId, toInt(row.count)]),
    );
    return categories.map((category) =>
      this.toDto(category, byId.get(category.id)),
    );
  }

  findByIds(ids: number[]): Promise<Category[]> {
    return this.categoriesRepository.findBy({ id: In(ids) });
  }

  async createCategory(dto: CreateCategoryDto): Promise<CategoryDto> {
    await this.assertNameAvailable(dto.name);
    const category = await this.categoriesRepository.save(
      this.categoriesRepository.create({
        name: dto.name,
        description: dto.description ?? null,
      }),
    );
    return this.toDto(category, 0);
  }

  async updateCategory(
    id: number,
    dto: UpdateCategoryDto,
  ): Promise<CategoryDto> {
    const category = await this.findCategoryOrFail(id);
    if (dto.name !== undefined) {
      await this.assertNameAvailable(dto.name, id);
      category.name = dto.name;
    }
    if (dto.description !== undefined) {
      category.description = dto.description;
    }
    await this.categoriesRepository.save(category);
    return this.toDto(category, await this.countTopics(id));
  }

  async removeCategory(id: number): Promise<void> {
    const category = await this.findCategoryOrFail(id);
    const topics = await this.countTopics(id);
    if (topics > 0) {
      throw new ConflictException(
        `A categoria "${category.name}" tem ${topics} tópico(s) e não pode ser removida`,
      );
    }
    await this.categoriesRepository.remove(category);
  }

  /** Contagem de topics associados a categoria */
  private countTopics(categoryId: number): Promise<number> {
    return this.topicCategoriesRepository.countBy({ categoryId });
  }

  private findCategoryOrFail(id: number): Promise<Category> {
    return findOrFail(
      this.categoriesRepository,
      { id },
      'Categoria não encontrada',
    );
  }

  /** Verifica se o nome da categoria ja existe. */
  private async assertNameAvailable(
    name: string,
    ignoreId?: number,
  ): Promise<void> {
    const qb = this.categoriesRepository
      .createQueryBuilder('c')
      .where('LOWER(c.name) = LOWER(:name)', { name });
    if (ignoreId) {
      qb.andWhere('c.id <> :ignoreId', { ignoreId });
    }
    if (await qb.getExists()) {
      throw conflictingFieldsException({
        name: ['Já existe uma categoria com este nome'],
      });
    }
  }

  private toDto(category: Category, topicsCount = 0): CategoryDto {
    return {
      id: category.id,
      name: category.name,
      description: category.description,
      topicsCount,
    };
  }
}
