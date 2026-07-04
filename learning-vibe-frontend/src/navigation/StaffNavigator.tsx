import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import AnimatedTabBar from "../components/AnimatedTabBar";

import DashboardScreen from "../screens/staff/DashboardScreen";
import StudentsListScreen from "../screens/staff/StudentsListScreen";
import GroupsScreen from "../screens/staff/GroupsScreen";
import ChatListScreen from "../screens/shared/ChatListScreen";
import ProfileScreen from "../screens/shared/ProfileScreen";

import StudentDetailScreen from "../screens/staff/StudentDetailScreen";
import GroupDetailScreen from "../screens/shared/GroupDetailScreen";
import ChatConversationScreen from "../screens/shared/ChatConversationScreen";
import NotificationsScreen from "../screens/shared/NotificationsScreen";
import AnnouncementsScreen from "../screens/staff/AnnouncementsScreen";
import CreateGroupTaskScreen from "../screens/staff/CreateGroupTaskScreen";
import AssignTaskScreen from "../screens/staff/AssignTaskScreen";
import ReviewGroupTaskScreen from "../screens/staff/ReviewGroupTaskScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <AnimatedTabBar {...props} />}>
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Students" component={StudentsListScreen} />
      <Tab.Screen name="Groups" component={GroupsScreen} />
      <Tab.Screen name="Chat" component={ChatListScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function StaffNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="StudentDetail" component={StudentDetailScreen} />
      <Stack.Screen name="GroupDetail" component={GroupDetailScreen} />
      <Stack.Screen name="ChatConversation" component={ChatConversationScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Announcements" component={AnnouncementsScreen} />
      <Stack.Screen name="CreateGroupTask" component={CreateGroupTaskScreen} />
      <Stack.Screen name="AssignTask" component={AssignTaskScreen} />
      <Stack.Screen name="ReviewGroupTask" component={ReviewGroupTaskScreen} />
    </Stack.Navigator>
  );
}
