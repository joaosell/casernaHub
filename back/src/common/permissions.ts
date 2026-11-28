import type { User } from '../users/entities/user.entity';
import { STAFF_TYPES } from '../users/enums/user-type.enum';

export function isStaff(user: Pick<User, 'type'> | undefined | null): boolean {
  return !!user && STAFF_TYPES.includes(user.type);
}

/** Moderacao para edicao/remocao de acordo com os privilegios do user. */
export function canManage(
  user: Pick<User, 'id' | 'type'> | undefined | null,
  ownerId: number,
): boolean {
  return !!user && (user.id === ownerId || isStaff(user));
}
