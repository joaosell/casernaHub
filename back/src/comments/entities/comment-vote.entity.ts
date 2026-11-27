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
import { Comment } from './comment.entity';

@Entity('comment_votes')
@Unique('UQ_comment_votes_user_comment', ['userId', 'commentId'])
@Index('IDX_comment_votes_comment_id', ['commentId'])
export class CommentVote {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'PK_comment_votes' })
  id: number;

  @Column({ name: 'user_id', type: 'integer' })
  userId: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_comment_votes_user_id',
  })
  user: User;

  @Column({ name: 'comment_id', type: 'integer' })
  commentId: number;

  @ManyToOne(() => Comment, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'comment_id',
    foreignKeyConstraintName: 'FK_comment_votes_comment_id',
  })
  comment: Comment;

  @Column({ type: 'enum', enum: VoteType, enumName: 'vote_type' })
  type: VoteType;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
