import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { SocketProvider } from "../context/SocketContext";
import LoadingScreen from "../components/LoadingScreen";
import AuthNavigator from "./AuthNavigator";
import StudentNavigator from "./StudentNavigator";
import StaffNavigator from "./StaffNavigator";
import AdminNavigator from "./AdminNavigator";

function RoleRouter() {
  const { user } = useAuth();
  if (!user) return <AuthNavigator />;
  if (user.role === "STUDENT") return <StudentNavigator />;
  if (user.role === "STAFF") return <StaffNavigator />;
  return <AdminNavigator />;
}

export default function RootNavigator() {
  const { isLoading } = useAuth();

  if (isLoading) return <LoadingScreen label="Waking things up..." />;

  return (
    <NavigationContainer>
      <SocketProvider>
        <RoleRouter />
      </SocketProvider>
    </NavigationContainer>
  );
}
