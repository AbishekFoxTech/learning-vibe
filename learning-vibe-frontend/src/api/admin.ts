import { api } from "./client";
import { AdminDashboard, StaffDetail, StaffSummary, StudentDetail, StudentSummary } from "./types";

export async function getDashboard() {
  const res = await api.get<AdminDashboard>("/admin/dashboard");
  return res.data;
}

export async function listStaff() {
  const res = await api.get<{ id: string; name: string; email: string }[]>("/admin/staff-list");
  return res.data;
}

export async function listStaffDetailed() {
  const res = await api.get<StaffSummary[]>("/admin/staff");
  return res.data;
}

export async function getStaffDetail(id: string) {
  const res = await api.get<StaffDetail>(`/admin/staff/${id}`);
  return res.data;
}

export async function listStudents() {
  const res = await api.get<StudentSummary[]>("/admin/students");
  return res.data;
}

export async function getStudentDetail(id: string) {
  const res = await api.get<StudentDetail>(`/admin/students/${id}`);
  return res.data;
}

export async function createStaff(payload: { name: string; email: string; phone: string; password: string }) {
  const res = await api.post("/admin/create-staff", payload);
  return res.data;
}
