import type { AuthUser, UserType } from "./auth";
import { request } from "./client";
import type { CommentWithTopic } from "./comments";
import type { Page, PageParams } from "./types";

export interface AdminUser extends AuthUser {
  suspendedAt: string | null;
}

export const adminApi = {
  users: (params: PageParams & { q?: string }) =>
    request<Page<AdminUser>>("/admin/users", { query: params }),

  updateUser: (id: number, input: { type?: UserType; suspended?: boolean }) =>
    request<AdminUser>(`/admin/users/${id}`, { method: "PATCH", body: input }),

  comments: (params: PageParams) =>
    request<Page<CommentWithTopic>>("/admin/comments", { query: params }),
};
