import type { User } from '../../users/entities/user.entity';
import { UserType } from '../../users/enums/user-type.enum';

export class AuthorDto {
  id: number;
  name: string;
  username: string;
  type: UserType;
  avatarUrl: string | null;

  static fromEntity(user: User): AuthorDto {
    return {
      id: user.id,
      name: user.name,
      username: user.username,
      type: user.type,
      avatarUrl: user.avatarUrl,
    };
  }
}
