import type { AuthUser, UserType } from "./auth";
import { request } from "./client";

export interface Profile {
  id: number;
  name: string;
  username: string;
  type: UserType;
  bio: string | null;
  suspended: boolean;
  createdAt: string;
  topicsCount: number;
  commentsCount: number;
}

export interface ProfileInput {
  name: string;
  bio: string | null;
}

export const usersApi = {
  profile: (username: string) =>
    request<Profile>(`/users/${encodeURIComponent(username)}`),

  updateMe: (input: ProfileInput) =>
    request<AuthUser>("/users/me", { method: "PATCH", body: input }),
};
