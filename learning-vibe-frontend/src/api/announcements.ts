import { api } from "./client";
import { Announcement } from "./types";

export async function createAnnouncement(payload: { title: string; message: string; targetType: "ALL" | "GROUP"; groupId?: string }) {
  const res = await api.post<{ message: string; announcement: Announcement }>("/announcements/", payload);
  return res.data;
}

export async function listAllAnnouncements() {
  const res = await api.get<Announcement[]>("/announcements/");
  return res.data;
}

export async function listMyAnnouncements() {
  const res = await api.get<Announcement[]>("/announcements/my");
  return res.data;
}

export async function deleteAnnouncement(id: string) {
  const res = await api.delete(`/announcements/${id}`);
  return res.data;
}
