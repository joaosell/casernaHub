import type { UserType } from "./auth";

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface PageParams {
  page?: number;
  pageSize?: number;
}

export interface Author {
  id: number;
  name: string;
  username: string;
  type: UserType;
  avatarUrl: string | null;
}

export type VoteType = "like" | "dislike";

export interface VoteSummary {
  likes: number;
  dislikes: number;
  myVote: VoteType | null;
}
