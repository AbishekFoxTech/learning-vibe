import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import AnimatedTabBar from "../components/AnimatedTabBar";

import HomeScreen from "../screens/student/HomeScreen";
import CourseScreen from "../screens/student/CourseScreen";
import GroupsScreen from "../screens/student/GroupsScreen";
import ChatListScreen from "../screens/shared/ChatListScreen";
import ProfileScreen from "../screens/shared/ProfileScreen";

import AttendanceScreen from "../screens/student/AttendanceScreen";
import GroupDetailScreen from "../screens/shared/GroupDetailScreen";
import ChatConversationScreen from "../screens/shared/ChatConversationScreen";
import NotificationsScreen from "../screens/shared/NotificationsScreen";
import TaskSubmitScreen from "../screens/student/TaskSubmitScreen";
import GroupTaskSubmitScreen from "../screens/student/GroupTaskSubmitScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <AnimatedTabBar {...props} />}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Course" component={CourseScreen} />
      <Tab.Screen name="Groups" component={GroupsScreen} />
      <Tab.Screen name="Chat" component={ChatListScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function StudentNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="Attendance" component={AttendanceScreen} />
      <Stack.Screen name="GroupDetail" component={GroupDetailScreen} />
      <Stack.Screen name="ChatConversation" component={ChatConversationScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="TaskSubmit" component={TaskSubmitScreen} />
      <Stack.Screen name="GroupTaskSubmit" component={GroupTaskSubmitScreen} />
    </Stack.Navigator>
  );
}
