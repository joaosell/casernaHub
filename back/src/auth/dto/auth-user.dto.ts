import type { User } from '../../users/entities/user.entity';
import { UserType } from '../../users/enums/user-type.enum';

export class AuthUserDto {
  /** @example 1 */
  id: number;

  /** @example 'João Pedro Sell' */
  name: string;

  /** @example 'joao_sell' */
  username: string;

  /** @example 'joao@email.com' */
  email: string;

  /** moderator e admin têm as mesmas permissões. */
  type: UserType;

  bio: string | null;

  avatarUrl: string | null;

  createdAt: Date;

  static fromEntity(user: User): AuthUserDto {
    return {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      type: user.type,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    };
  }
}
