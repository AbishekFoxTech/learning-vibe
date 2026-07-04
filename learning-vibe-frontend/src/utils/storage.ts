import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthUser } from "../api/types";

const TOKEN_KEY = "lv_token";
const REFRESH_KEY = "lv_refresh_token";
const USER_KEY = "lv_user";

export const tokenStorage = {
  async get() {
    return SecureStore.getItemAsync(TOKEN_KEY);
  },
  async set(token: string) {
    return SecureStore.setItemAsync(TOKEN_KEY, token);
  },
  async getRefresh() {
    return SecureStore.getItemAsync(REFRESH_KEY);
  },
  async setRefresh(token: string) {
    return SecureStore.setItemAsync(REFRESH_KEY, token);
  },
  async clear() {
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_KEY),
    ]);
  },
};

export const userStorage = {
  async get(): Promise<AuthUser | null> {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  async set(user: AuthUser) {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  async clear() {
    await AsyncStorage.removeItem(USER_KEY);
  },
};
