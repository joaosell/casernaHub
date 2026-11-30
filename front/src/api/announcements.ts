import { request } from "./client";

export type AnnouncementType = "rule" | "announcement";

export interface Announcement {
  id: number;
  type: AnnouncementType;
  title: string;
  content: string;
  createdAt: string;
}

export interface AnnouncementInput {
  type: AnnouncementType;
  title: string;
  content: string;
}

export const announcementsApi = {
  list: () => request<Announcement[]>("/announcements"),

  create: (input: AnnouncementInput) =>
    request<Announcement>("/announcements", { method: "POST", body: input }),

  remove: (id: number) =>
    request<void>(`/announcements/${id}`, { method: "DELETE" }),

  reorder: (ids: number[]) =>
    request<Announcement[]>("/announcements/reorder", {
      method: "PATCH",
      body: { ids },
    }),
};
