import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { TopicCategory } from './topic-category.entity';

@Entity('topics')
@Index('IDX_topics_user_id', ['userId'])
@Index('IDX_topics_created_at', ['createdAt'])
export class Topic {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'PK_topics' })
  id: number;

  @Column({ name: 'user_id', type: 'integer' })
  userId: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_topics_user_id',
  })
  author: User;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  content: string;

  @OneToMany(() => TopicCategory, (topicCategory) => topicCategory.topic)
  topicCategories: TopicCategory[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
