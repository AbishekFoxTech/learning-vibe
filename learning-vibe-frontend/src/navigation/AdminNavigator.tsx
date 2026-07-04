import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import AnimatedTabBar from "../components/AnimatedTabBar";

import DashboardScreen from "../screens/admin/DashboardScreen";
import StaffListScreen from "../screens/admin/StaffListScreen";
import StudentsListScreen from "../screens/admin/StudentsListScreen";
import CoursesScreen from "../screens/admin/CoursesScreen";
import ProfileScreen from "../screens/shared/ProfileScreen";

import StaffDetailScreen from "../screens/admin/StaffDetailScreen";
import CreateStaffScreen from "../screens/admin/CreateStaffScreen";
import CourseDetailScreen from "../screens/admin/CourseDetailScreen";
import CreateCourseScreen from "../screens/admin/CreateCourseScreen";
import GroupsScreen from "../screens/staff/GroupsScreen";
import GroupDetailScreen from "../screens/shared/GroupDetailScreen";
import AnnouncementsScreen from "../screens/staff/AnnouncementsScreen";
import NotificationsScreen from "../screens/shared/NotificationsScreen";
import StudentDetailScreen from "../screens/staff/StudentDetailScreen";
import AssignTaskScreen from "../screens/staff/AssignTaskScreen";
import CreateGroupTaskScreen from "../screens/staff/CreateGroupTaskScreen";
import ReviewGroupTaskScreen from "../screens/staff/ReviewGroupTaskScreen";
import CreateStudentScreen from "../screens/admin/CreateStudentScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <AnimatedTabBar {...props} />}>
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Staff" component={StaffListScreen} />
      <Tab.Screen name="Students" component={StudentsListScreen} />
      <Tab.Screen name="Courses" component={CoursesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="StaffDetail" component={StaffDetailScreen} />
      <Stack.Screen name="StudentDetail" component={StudentDetailScreen} />
      <Stack.Screen name="CreateStaff" component={CreateStaffScreen} />
      <Stack.Screen name="CourseDetail" component={CourseDetailScreen} />
      <Stack.Screen name="CreateCourse" component={CreateCourseScreen} />
      <Stack.Screen name="Groups" component={GroupsScreen} />
      <Stack.Screen name="GroupDetail" component={GroupDetailScreen} />
      <Stack.Screen name="Announcements" component={AnnouncementsScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="AssignTask" component={AssignTaskScreen} />
      <Stack.Screen name="CreateGroupTask" component={CreateGroupTaskScreen} />
      <Stack.Screen name="ReviewGroupTask" component={ReviewGroupTaskScreen} />
      <Stack.Screen name="CreateStudent" component={CreateStudentScreen} />
    </Stack.Navigator>
  );
}
