import { api } from "./client";
import { Course, CourseDetail, ModuleGroup } from "./types";

export async function listCourses() {
  const res = await api.get<Course[]>("/course/");
  return res.data;
}

export async function getCourse(id: string) {
  const res = await api.get<CourseDetail>(`/course/${id}`);
  return res.data;
}

export async function createCourse(name: string, duration: string) {
  const res = await api.post<{ message: string; course: Course }>("/course/create", { name, duration });
  return res.data;
}

export async function addModule(courseId: string, title: string, order: number) {
  const res = await api.post("/course/module", { title, order, courseId });
  return res.data;
}

export async function addTopic(moduleId: string, title: string, order: number) {
  const res = await api.post("/course/topic", { title, order, moduleId });
  return res.data;
}

export async function getStudentCourseProgress(courseId: string, studentId: string) {
  const res = await api.get<{ id: string; name: string; modules: ModuleGroup[] }>(
    `/course/${courseId}/student/${studentId}`
  );
  return res.data;
}
