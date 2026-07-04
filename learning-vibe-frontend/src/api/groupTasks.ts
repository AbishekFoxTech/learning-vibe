import { api } from "./client";
import { GroupTask, TaskSubmission } from "./types";

export async function createGroupTask(payload: {
  groupId: string;
  topicId?: string;
  title: string;
  description?: string;
  dueDate?: string;
  orderIndex?: number;
}) {
  const res = await api.post<{ message: string; task: GroupTask }>("/group-tasks/", payload);
  return res.data;
}

export async function listGroupTasks(groupId: string) {
  const res = await api.get<GroupTask[]>(`/group-tasks/group/${groupId}`);
  return res.data;
}

export async function listMySubmissions() {
  const res = await api.get<TaskSubmission[]>("/group-tasks/my");
  return res.data;
}

export async function submitGroupTask(submissionId: string, message: string, file?: { uri: string; name: string; type: string }) {
  const form = new FormData();
  if (message) form.append("message", message);
  if (file) {
    form.append("file", { uri: file.uri, name: file.name, type: file.type } as any);
  }
  const res = await api.post<{ message: string; submission: TaskSubmission }>(
    `/group-tasks/submit/${submissionId}`,
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return res.data;
}

export async function reviewSubmission(submissionId: string, status: "APPROVED" | "REJECTED", feedback?: string) {
  const res = await api.patch<{ message: string; submission: TaskSubmission }>(
    `/group-tasks/review/${submissionId}`,
    { status, feedback }
  );
  return res.data;
}

export async function deleteGroupTask(id: string) {
  const res = await api.delete(`/group-tasks/${id}`);
  return res.data;
}
