export type Role = "ADMIN" | "STAFF" | "STUDENT";

export type ProgressStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
export type TaskStatus = "ASSIGNED" | "SUBMITTED" | "APPROVED" | "REJECTED" | "PENDING";
export type SubmissionStatus = "PENDING" | "SUBMITTED" | "APPROVED" | "REJECTED";
export type AttendanceStatus = "PRESENT" | "LATE" | "ABSENT";

export interface AuthUser {
  id: string;
  role: Role;
  email: string;
  name: string;
  photoUrl?: string | null;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  photoUrl?: string | null;
  role: Role;
}

export interface Course {
  id: string;
  name: string;
  duration: string;
}

export interface Topic {
  id: string;
  title: string;
  order: number;
  status?: ProgressStatus;
  tasks?: LegacyTask[];
}

export interface ModuleGroup {
  id: string;
  title: string;
  order?: number;
  topics: Topic[];
}

export interface CourseDetail extends Course {
  moduleCount: number;
  topicCount: number;
  modules: ModuleGroup[];
}

export interface LegacyTask {
  id: string;
  description: string;
  imageUrl?: string | null;
  status: TaskStatus;
  submissionText?: string | null;
  submissionUrl?: string | null;
  submittedAt?: string | null;
  feedback?: string | null;
  topicId?: string;
  topicTitle?: string;
}

export interface StudentMe {
  name: string;
  email: string;
  course: string;
  mode: string;
}

export interface StudentCourseView {
  courseName: string;
  progressPercent: number;
  syllabus: ModuleGroup[];
}

export interface StudentSummary {
  id: string;
  name: string;
  email: string;
  phone?: string;
  college?: string;
  mode?: string;
  course: string;
  staff?: string;
}

export interface StudentDetail {
  id: string;
  name: string;
  email: string;
  phone?: string;
  college?: string;
  mode?: string;
  staffName?: string;
  course: string;
  progressPercent: number;
  syllabus: ModuleGroup[];
  student?: StudentSummary;
  tasks?: LegacyTask[];
}

export interface StaffSummary {
  id: string;
  name: string;
  email: string;
  phone?: string;
  studentCount: number;
}

export interface StaffDetail {
  id: string;
  name: string;
  email: string;
  phone?: string;
  students: { id: string; name: string; email: string; course: string }[];
}

export interface AdminDashboard {
  staffCount: number;
  studentCount: number;
  courseCount: number;
}

export interface Attendance {
  id: string;
  date: string;
  checkIn?: string | null;
  checkOut?: string | null;
  status: AttendanceStatus;
  wifiValidated: boolean;
  createdAt: string;
}

export interface AttendanceStats {
  total: number;
  present: number;
  late: number;
  absent: number;
  percentage: number;
}

export interface GroupMember {
  id: string;
  role: "STUDENT" | "STAFF";
  joinedAt: string;
  student?: { id: string; user?: UserProfile } | null;
  staff?: { id: string; user?: UserProfile } | null;
}

export interface Group {
  id: string;
  name: string;
  description?: string | null;
  createdAt: string;
  memberCount?: number;
  course?: Course | null;
  createdBy?: UserProfile;
  members?: GroupMember[];
  groupTasks?: GroupTask[];
  materials?: StudyMaterial[];
  announcements?: Announcement[];
}

export interface GroupTask {
  id: string;
  title: string;
  description?: string | null;
  orderIndex: number;
  dueDate?: string | null;
  createdAt: string;
  topic?: Topic | null;
  createdBy?: UserProfile;
  submissions?: TaskSubmission[];
  submissionStats?: { total: number; submitted: number; approved: number; rejected: number; pending: number };
}

export interface TaskSubmission {
  id: string;
  fileUrl?: string | null;
  message?: string | null;
  status: SubmissionStatus;
  feedback?: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  student?: { id: string; user?: UserProfile };
  groupTask?: GroupTask & { group?: Group };
  reviewedBy?: UserProfile;
}

export interface StudyMaterial {
  id: string;
  title: string;
  type: "PDF" | "VIDEO" | "IMAGE" | "DOC" | "LINK";
  fileUrl: string;
  description?: string | null;
  createdAt: string;
  uploadedBy?: UserProfile;
  topic?: Topic | null;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  targetType: "ALL" | "GROUP" | "STUDENT" | "STAFF";
  createdAt: string;
  createdBy?: UserProfile;
  group?: Group | null;
}

export interface ChatContact {
  id: string;
  name: string;
  email: string;
  photoUrl?: string | null;
  staffId?: string;
  studentId?: string;
}

export interface Message {
  id: string;
  content?: string | null;
  fileUrl?: string | null;
  fileType?: "image" | "file" | null;
  createdAt: string;
  sender?: UserProfile;
  recipientUser?: UserProfile | null;
  groupId?: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: "TASK" | "ANNOUNCEMENT" | "SUBMISSION" | "CHAT";
  isRead: boolean;
  data?: any;
  createdAt: string;
}
