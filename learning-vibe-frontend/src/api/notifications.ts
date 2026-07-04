import { api } from "./client";
import { Notification } from "./types";

export async function listMyNotifications() {
  const res = await api.get<Notification[]>("/notifications/my");
  return res.data;
}

export async function getUnreadCount() {
  const res = await api.get<{ count: number }>("/notifications/unread-count");
  return res.data;
}

export async function markAllRead() {
  const res = await api.patch("/notifications/read-all");
  return res.data;
}
