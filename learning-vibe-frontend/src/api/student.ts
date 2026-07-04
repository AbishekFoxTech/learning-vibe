import { api } from "./client";
import { StudentCourseView, StudentMe } from "./types";

export async function getMyStudentProfile() {
  const res = await api.get<StudentMe>("/student/me");
  return res.data;
}

export async function getMyCourse() {
  const res = await api.get<StudentCourseView>("/student/course");
  return res.data;
}

export async function submitLegacyTask(taskId: string, message: string, submissionUrl: string) {
  const res = await api.post("/student/task/submit", { taskId, message, submissionUrl });
  return res.data;
}

export async function createStudent(payload: {
  name: string;
  email: string;
  phone: string;
  college: string;
  address: string;
  mode: string;
  courseId: string;
  staffId: string;
  password: string;
}) {
  const res = await api.post("/student/create", payload);
  return res.data;
}
