import type { AuthUser, UserType } from "./auth";
import { request } from "./client";
import type { CommentWithTopic } from "./comments";
import type { TopicSummary } from "./topics";
import type { Page, PageParams } from "./types";

export interface Profile {
  id: number;
  name: string;
  username: string;
  type: UserType;
  bio: string | null;
  avatarUrl: string | null;
  suspended: boolean;
  createdAt: string;
  topicsCount: number;
  commentsCount: number;
}

export interface ProfileInput {
  name: string;
  bio: string | null;
  avatarUrl?: string | null;
}

export const usersApi = {
  profile: (username: string) =>
    request<Profile>(`/users/${encodeURIComponent(username)}`),

  topics: (username: string, params: PageParams) =>
    request<Page<TopicSummary>>(
      `/users/${encodeURIComponent(username)}/topics`,
      { query: params },
    ),

  comments: (username: string, params: PageParams) =>
    request<Page<CommentWithTopic>>(
      `/users/${encodeURIComponent(username)}/comments`,
      { query: params },
    ),

  favorites: (params: PageParams) =>
    request<Page<TopicSummary>>("/users/me/favorites", { query: params }),

  updateMe: (input: ProfileInput) =>
    request<AuthUser>("/users/me", { method: "PATCH", body: input }),
};
