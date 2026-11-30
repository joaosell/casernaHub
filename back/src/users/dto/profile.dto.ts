import type { User } from '../entities/user.entity';
import { UserType } from '../enums/user-type.enum';

export class ProfileDto {
  id: number;
  name: string;
  username: string;
  type: UserType;
  bio: string | null;
  avatarUrl: string | null;
  suspended: boolean;
  createdAt: Date;
  topicsCount: number;
  commentsCount: number;

  static fromEntity(
    user: User,
    counts: Pick<ProfileDto, 'topicsCount' | 'commentsCount'>,
  ): ProfileDto {
    return {
      id: user.id,
      name: user.name,
      username: user.username,
      type: user.type,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      suspended: !!user.suspendedAt,
      createdAt: user.createdAt,
      ...counts,
    };
  }
}
