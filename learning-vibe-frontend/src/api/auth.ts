import { api } from "./client";
import { AuthUser } from "./types";

export async function login(email: string, password: string) {
  const res = await api.post<{ token: string; refreshToken: string; user: AuthUser }>("/auth/login", {
    email,
    password,
  });
  return res.data;
}
