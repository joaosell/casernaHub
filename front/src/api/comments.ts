import { request } from "./client";
import type { Author, VoteSummary, VoteType } from "./types";

export interface Comment extends VoteSummary {
  id: number;
  topicId: number;
  parentId: number | null;
  content: string;
  author: Author;
  createdAt: string;
  updatedAt: string;
}

export interface CommentWithTopic extends Comment {
  topic: { id: number; title: string };
}

export const commentsApi = {
  list: (topicId: number) => request<Comment[]>(`/topics/${topicId}/comments`),

  create: (topicId: number, input: { content: string; parentId?: number }) =>
    request<Comment>(`/topics/${topicId}/comments`, {
      method: "POST",
      body: input,
    }),

  update: (id: number, content: string) =>
    request<Comment>(`/comments/${id}`, { method: "PATCH", body: { content } }),

  remove: (id: number) =>
    request<void>(`/comments/${id}`, { method: "DELETE" }),

  vote: (id: number, type: VoteType | null) =>
    request<VoteSummary>(`/comments/${id}/vote`, {
      method: type ? "PUT" : "DELETE",
      body: type ? { type } : undefined,
    }),
};
