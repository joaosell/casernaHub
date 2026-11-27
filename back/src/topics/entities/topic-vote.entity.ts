import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { VoteType } from '../../common/enums/vote-type.enum';
import { User } from '../../users/entities/user.entity';
import { Topic } from './topic.entity';

@Entity('topic_votes')
@Unique('UQ_topic_votes_user_topic', ['userId', 'topicId'])
@Index('IDX_topic_votes_topic_id', ['topicId'])
export class TopicVote {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'PK_topic_votes' })
  id: number;

  @Column({ name: 'user_id', type: 'integer' })
  userId: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_topic_votes_user_id',
  })
  user: User;

  @Column({ name: 'topic_id', type: 'integer' })
  topicId: number;

  @ManyToOne(() => Topic, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'topic_id',
    foreignKeyConstraintName: 'FK_topic_votes_topic_id',
  })
  topic: Topic;

  @Column({ type: 'enum', enum: VoteType, enumName: 'vote_type' })
  type: VoteType;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
