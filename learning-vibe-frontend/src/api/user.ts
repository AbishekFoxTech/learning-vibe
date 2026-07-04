import { api } from "./client";
import { UserProfile } from "./types";

export async function getProfile() {
  const res = await api.get<UserProfile>("/user/profile");
  return res.data;
}

export async function updateProfile(payload: { name?: string; phone?: string; photoUrl?: string }) {
  const res = await api.put<{ message: string; user: UserProfile }>("/user/profile", payload);
  return res.data;
}
