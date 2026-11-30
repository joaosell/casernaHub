import { request } from "./client";

export type UserType = "member" | "moderator" | "admin";

export interface AuthUser {
  id: number;
  name: string;
  username: string;
  email: string;
  type: UserType;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  username: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  bio?: string;
}

export const authApi = {
  me: () => request<AuthUser>("/auth/me"),

  login: (input: LoginInput) =>
    request<AuthUser>("/auth/login", { method: "POST", body: input }),

  register: (input: RegisterInput) =>
    request<AuthUser>("/auth/register", { method: "POST", body: input }),

  logout: () => request<void>("/auth/logout", { method: "POST" }),
};
