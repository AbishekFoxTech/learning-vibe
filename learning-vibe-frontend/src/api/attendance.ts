import { api } from "./client";
import { Attendance, AttendanceStats } from "./types";

export async function checkIn(wifiValidated?: boolean, ssid?: string) {
  const res = await api.post<{ message: string; attendance: Attendance }>("/attendance/checkin", {
    wifiValidated,
    ssid,
  });
  return res.data;
}

export async function checkOut() {
  const res = await api.post<{ message: string; attendance: Attendance }>("/attendance/checkout");
  return res.data;
}

export async function getToday() {
  const res = await api.get<{ attendance: Attendance | null; mode: string }>("/attendance/today");
  return res.data;
}

export async function getMyAttendance() {
  const res = await api.get<{ records: Attendance[]; stats: AttendanceStats }>("/attendance/my");
  return res.data;
}

export async function getStudentAttendance(studentId: string) {
  const res = await api.get<{ records: Attendance[]; stats: AttendanceStats }>(`/attendance/student/${studentId}`);
  return res.data;
}

export async function markAttendance(studentId: string, date: string, status: string) {
  const res = await api.post("/attendance/mark", { studentId, date, status });
  return res.data;
}
