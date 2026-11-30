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
import { User } from '../../users/entities/user.entity';
import { AnnouncementType } from '../enums/announcement-type.enum';

@Entity('announcements')
@Index('IDX_announcements_type', ['type'])
export class Announcement {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'PK_announcements' })
  id: number;

  @Column({
    type: 'enum',
    enum: AnnouncementType,
    enumName: 'announcement_type',
  })
  type: AnnouncementType;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'integer', default: 0 })
  position: number;

  @Column({ name: 'user_id', type: 'integer', nullable: true })
  userId: number | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_announcements_user_id',
  })
  author: User | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
