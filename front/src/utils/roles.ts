import type { UserType } from "../api/auth";

export const ROLE_LABELS: Record<UserType, string> = {
  member: "Membro",
  moderator: "Moderador",
  admin: "Administrador",
};

export function isStaff(user: { type: UserType } | null | undefined): boolean {
  return user?.type === "moderator" || user?.type === "admin";
}

export function isAdmin(user: { type: UserType } | null | undefined): boolean {
  return user?.type === "admin";
}

export function canManage(
  user: { id: number; type: UserType } | null | undefined,
  authorId: number,
): boolean {
  return !!user && (user.id === authorId || isStaff(user));
}
