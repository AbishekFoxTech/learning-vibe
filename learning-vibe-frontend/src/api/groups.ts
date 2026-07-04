import { api } from "./client";
import { Group } from "./types";

export async function createGroup(name: string, description?: string, courseId?: string) {
  const res = await api.post<{ message: string; group: Group }>("/groups/", { name, description, courseId });
  return res.data;
}

export async function listGroups() {
  const res = await api.get<Group[]>("/groups/");
  return res.data;
}

export async function listMyGroups() {
  const res = await api.get<Group[]>("/groups/my");
  return res.data;
}

export async function getGroup(id: string) {
  const res = await api.get<Group>(`/groups/${id}`);
  return res.data;
}

export async function addMembers(groupId: string, studentIds: string[] = [], staffIds: string[] = []) {
  const res = await api.post(`/groups/${groupId}/members`, { studentIds, staffIds });
  return res.data;
}

export async function removeMember(groupId: string, memberId: string) {
  const res = await api.delete(`/groups/${groupId}/members/${memberId}`);
  return res.data;
}

export async function deleteGroup(groupId: string) {
  const res = await api.delete(`/groups/${groupId}`);
  return res.data;
}
