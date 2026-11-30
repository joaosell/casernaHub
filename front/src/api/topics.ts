import { request } from "./client";
import type { Author, Page, PageParams, VoteSummary, VoteType } from "./types";

export type TopicSort = "recent" | "top" | "commented";

export interface TopicSummary extends VoteSummary {
  id: number;
  title: string;
  excerpt: string;
  images: string[];
  author: Author;
  categories: { id: number; name: string }[];
  commentsCount: number;
  favorited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TopicDetail extends TopicSummary {
  content: string;
}

export interface TopicListParams extends PageParams {
  categoryId?: number;
  q?: string;
  sort?: TopicSort;
}

export interface TopicInput {
  title: string;
  content: string;
  categoryIds: number[];
}

export const topicsApi = {
  list: (params: TopicListParams) =>
    request<Page<TopicSummary>>("/topics", { query: params }),

  get: (id: number) => request<TopicDetail>(`/topics/${id}`),

  create: (input: TopicInput) =>
    request<TopicDetail>("/topics", { method: "POST", body: input }),

  update: (id: number, input: TopicInput) =>
    request<TopicDetail>(`/topics/${id}`, { method: "PATCH", body: input }),

  remove: (id: number) => request<void>(`/topics/${id}`, { method: "DELETE" }),

  vote: (id: number, type: VoteType | null) =>
    request<VoteSummary>(`/topics/${id}/vote`, {
      method: type ? "PUT" : "DELETE",
      body: type ? { type } : undefined,
    }),

  favorite: (id: number, favorited: boolean) =>
    request<{ favorited: boolean }>(`/topics/${id}/favorite`, {
      method: favorited ? "PUT" : "DELETE",
    }),
};
