import { api } from "./client";
import { ChatContact, Message } from "./types";

export async function listContacts() {
  const res = await api.get<ChatContact[]>("/chat/contacts");
  return res.data;
}

export async function getGroupMessages(groupId: string) {
  const res = await api.get<Message[]>(`/chat/group/${groupId}/messages`);
  return res.data;
}

export async function getDirectMessages(userId: string) {
  const res = await api.get<Message[]>(`/chat/direct/${userId}`);
  return res.data;
}
