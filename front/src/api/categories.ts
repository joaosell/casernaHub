import { request } from "./client";

export interface Category {
  id: number;
  name: string;
  description: string | null;
  topicsCount: number;
}

export interface CategoryInput {
  name: string;
  description: string | null;
}

export const categoriesApi = {
  list: () => request<Category[]>("/categories"),

  create: (input: CategoryInput) =>
    request<Category>("/categories", { method: "POST", body: input }),

  update: (id: number, input: CategoryInput) =>
    request<Category>(`/categories/${id}`, { method: "PATCH", body: input }),

  remove: (id: number) =>
    request<void>(`/categories/${id}`, { method: "DELETE" }),
};
