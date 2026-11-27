import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Category } from '../../categories/entities/category.entity';
import { Topic } from './topic.entity';

@Entity('topic_categories')
@Unique('UQ_topic_categories_topic_category', ['topicId', 'categoryId'])
@Index('IDX_topic_categories_category_id', ['categoryId'])
export class TopicCategory {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'PK_topic_categories' })
  id: number;

  @Column({ name: 'topic_id', type: 'integer' })
  topicId: number;

  @ManyToOne(() => Topic, (topic) => topic.topicCategories, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'topic_id',
    foreignKeyConstraintName: 'FK_topic_categories_topic_id',
  })
  topic: Topic;

  @Column({ name: 'category_id', type: 'integer' })
  categoryId: number;

  @ManyToOne(() => Category, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'category_id',
    foreignKeyConstraintName: 'FK_topic_categories_category_id',
  })
  category: Category;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
