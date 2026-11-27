export enum UserType {
  MEMBER = 'member',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
}

export const STAFF_TYPES: readonly UserType[] = [
  UserType.MODERATOR,
  UserType.ADMIN,
];
