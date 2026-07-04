import { api } from "./client";
import { LegacyTask, ProgressStatus, StudentDetail } from "./types";

export interface StaffStudentListItem {
  id: string;
  name: string;
  email: string;
  course: string;
  mode: string;
}

export async function listMyStudents() {
  const res = await api.get<StaffStudentListItem[]>("/staff/students");
  return res.data;
}

export async function getStudentDetail(studentId: string) {
  const res = await api.get<StudentDetail>(`/staff/student/${studentId}`);
  return res.data;
}

export async function updateProgress(studentId: string, topicId: string, status: ProgressStatus) {
  const res = await api.patch("/staff/progress", { studentId, topicId, status });
  return res.data;
}

export async function assignTask(studentId: string, topicId: string, description: string, imageUrl?: string) {
  const res = await api.post<{ message: string; task: LegacyTask }>("/staff/task", {
    studentId,
    topicId,
    description,
    imageUrl,
  });
  return res.data;
}

export async function reviewTask(taskId: string, status: "APPROVED" | "REJECTED", feedback: string) {
  const res = await api.patch<{ message: string; task: LegacyTask }>("/staff/task/review", {
    taskId,
    status,
    feedback,
  });
  return res.data;
}

export async function updateTask(taskId: string, payload: { description?: string; imageUrl?: string }) {
  const res = await api.patch(`/staff/task/${taskId}`, payload);
  return res.data;
}

export async function deleteTask(taskId: string) {
  const res = await api.delete(`/staff/task/${taskId}`);
  return res.data;
}
