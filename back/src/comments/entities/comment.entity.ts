import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Topic } from '../../topics/entities/topic.entity';
import { User } from '../../users/entities/user.entity';

@Entity('comments')
@Index('IDX_comments_topic_id', ['topicId'])
@Index('IDX_comments_user_id', ['userId'])
@Index('IDX_comments_parent_id', ['parentId'])
export class Comment {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'PK_comments' })
  id: number;

  @Column({ name: 'topic_id', type: 'integer' })
  topicId: number;

  @ManyToOne(() => Topic, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'topic_id',
    foreignKeyConstraintName: 'FK_comments_topic_id',
  })
  topic: Topic;

  @Column({ name: 'user_id', type: 'integer' })
  userId: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_comments_user_id',
  })
  author: User;

  @Column({ name: 'parent_id', type: 'integer', nullable: true })
  parentId: number | null;

  @ManyToOne(() => Comment, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'parent_id',
    foreignKeyConstraintName: 'FK_comments_parent_id',
  })
  parent: Comment | null;

  @Column({ type: 'text' })
  content: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
