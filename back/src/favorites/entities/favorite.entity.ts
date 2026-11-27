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
import { Topic } from '../../topics/entities/topic.entity';
import { User } from '../../users/entities/user.entity';

@Entity('favorites')
@Unique('UQ_favorites_user_topic', ['userId', 'topicId'])
@Index('IDX_favorites_topic_id', ['topicId'])
export class Favorite {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'PK_favorites' })
  id: number;

  @Column({ name: 'user_id', type: 'integer' })
  userId: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_favorites_user_id',
  })
  user: User;

  @Column({ name: 'topic_id', type: 'integer' })
  topicId: number;

  @ManyToOne(() => Topic, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'topic_id',
    foreignKeyConstraintName: 'FK_favorites_topic_id',
  })
  topic: Topic;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
