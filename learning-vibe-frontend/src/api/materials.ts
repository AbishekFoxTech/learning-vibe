import { api } from "./client";
import { StudyMaterial } from "./types";

export async function uploadMaterial(payload: {
  title: string;
  type?: string;
  description?: string;
  topicId?: string;
  groupId?: string;
  fileUrl?: string;
  file?: { uri: string; name: string; type: string };
}) {
  const form = new FormData();
  form.append("title", payload.title);
  if (payload.type) form.append("type", payload.type);
  if (payload.description) form.append("description", payload.description);
  if (payload.topicId) form.append("topicId", payload.topicId);
  if (payload.groupId) form.append("groupId", payload.groupId);
  if (payload.fileUrl) form.append("fileUrl", payload.fileUrl);
  if (payload.file) {
    form.append("file", { uri: payload.file.uri, name: payload.file.name, type: payload.file.type } as any);
  }
  const res = await api.post<{ message: string; material: StudyMaterial }>("/materials/", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function listGroupMaterials(groupId: string) {
  const res = await api.get<StudyMaterial[]>(`/materials/group/${groupId}`);
  return res.data;
}

export async function listTopicMaterials(topicId: string) {
  const res = await api.get<StudyMaterial[]>(`/materials/topic/${topicId}`);
  return res.data;
}

export async function deleteMaterial(id: string) {
  const res = await api.delete(`/materials/${id}`);
  return res.data;
}
