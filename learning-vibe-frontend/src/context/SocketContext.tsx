import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { SOCKET_URL } from "../utils/config";
import { tokenStorage } from "../utils/storage";
import { useAuth } from "./AuthContext";
import { Notification } from "../api/types";

interface SocketContextValue {
  socket: Socket | null;
  onlineUserIds: string[];
  lastNotification: Notification | null;
  unreadBump: number;
}

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  onlineUserIds: [],
  lastNotification: null,
  unreadBump: 0,
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);
  const [lastNotification, setLastNotification] = useState<Notification | null>(null);
  const [unreadBump, setUnreadBump] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let activeSocket: Socket | null = null;

    async function connect() {
      if (!user) return;
      const token = await tokenStorage.get();
      if (!token || cancelled) return;

      activeSocket = io(SOCKET_URL, {
        auth: { token },
        transports: ["websocket"],
      });

      activeSocket.on("online:list", (ids: string[]) => setOnlineUserIds(ids));
      activeSocket.on("user:online", ({ userId }: { userId: string }) =>
        setOnlineUserIds((prev) => (prev.includes(userId) ? prev : [...prev, userId]))
      );
      activeSocket.on("user:offline", ({ userId }: { userId: string }) =>
        setOnlineUserIds((prev) => prev.filter((id) => id !== userId))
      );
      activeSocket.on("notification", (n: Notification) => {
        setLastNotification(n);
        setUnreadBump((c) => c + 1);
      });

      if (!cancelled) setSocket(activeSocket);
    }

    connect();

    return () => {
      cancelled = true;
      activeSocket?.disconnect();
      setSocket(null);
    };
  }, [user?.id]);

  return (
    <SocketContext.Provider value={{ socket, onlineUserIds, lastNotification, unreadBump }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
