import React, { useCallback, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GradientBackground from "../../components/GradientBackground";
import Card from "../../components/Card";
import ProgressRing from "../../components/ProgressRing";
import Bouncy from "../../components/Bouncy";
import Badge from "../../components/Badge";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { getMyCourse, getMyStudentProfile } from "../../api/student";
import { getToday } from "../../api/attendance";
import { listMyAnnouncements } from "../../api/announcements";
import { Announcement, Attendance, StudentCourseView } from "../../api/types";

const QUICK_ACTIONS = [
  { key: "Attendance", icon: "finger-print-outline" as const, label: "Attendance", gradient: gradients.mint },
  { key: "Course", icon: "book-outline" as const, label: "My Course", gradient: gradients.student, tab: true },
  { key: "Groups", icon: "people-outline" as const, label: "Groups", gradient: gradients.staff, tab: true },
  { key: "Chat", icon: "chatbubbles-outline" as const, label: "Chat", gradient: gradients.sunset, tab: true },
];

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const { unreadBump } = useSocket();
  const insets = useSafeAreaInsets();

  const [course, setCourse] = useState<StudentCourseView | null>(null);
  const [profile, setProfile] = useState<{ course: string; mode: string } | null>(null);
  const [today, setToday] = useState<Attendance | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [courseData, profileData, todayData, announcementsData] = await Promise.all([
      getMyCourse().catch(() => null),
      getMyStudentProfile().catch(() => null),
      getToday().catch(() => ({ attendance: null })),
      listMyAnnouncements().catch(() => []),
    ]);
    setCourse(courseData);
    setProfile(profileData);
    setToday(todayData.attendance);
    setAnnouncements(announcementsData.slice(0, 3));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load().finally(() => setLoading(false));
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (loading) return <LoadingScreen label="Getting your day ready..." />;

  return (
    <View style={styles.flex}>
      <GradientBackground colors={gradients.student} style={styles.headerBg} />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.md }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.white} />}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Hey {user?.name?.split(" ")[0]} 👋</Text>
            <Text style={styles.subGreeting}>{profile?.course ?? "Ready to learn today?"}</Text>
          </View>
          <Bouncy onPress={() => navigation.navigate("Notifications")} style={styles.bellWrap}>
            <Ionicons name="notifications-outline" size={22} color={colors.white} />
            {unreadBump > 0 && <View style={styles.bellDot} />}
          </Bouncy>
        </View>

        <Card style={styles.progressCard} delay={80}>
          <View style={styles.progressRow}>
            <ProgressRing percent={course?.progressPercent ?? 0} label="Complete" color={colors.purple} />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.cardTitle}>Course Progress</Text>
              <Text style={styles.cardSub}>{course?.courseName ?? "No course assigned yet"}</Text>
              {today ? <Badge label={today.status} /> : <Badge label="NOT_STARTED" color={colors.textMuted} />}
            </View>
          </View>
        </Card>

        <View style={styles.actionsGrid}>
          {QUICK_ACTIONS.map((action, i) => (
            <Bouncy
              key={action.key}
              style={styles.actionTile}
              onPress={() =>
                action.tab ? navigation.navigate("Tabs", { screen: action.key }) : navigation.navigate(action.key)
              }
            >
              <GradientBackground colors={action.gradient} style={styles.actionBg} />
              <Ionicons name={action.icon} size={22} color={colors.white} />
              <Text style={styles.actionLabel}>{action.label}</Text>
            </Bouncy>
          ))}
        </View>

        <Text style={styles.sectionTitle}>📣 Latest Announcements</Text>
        {announcements.length === 0 ? (
          <EmptyState icon="megaphone-outline" title="No announcements yet" subtitle="Check back soon!" />
        ) : (
          announcements.map((a, i) => (
            <Card key={a.id} delay={i * 60} style={styles.announcementCard}>
              <Text style={styles.announcementTitle}>{a.title}</Text>
              <Text style={styles.announcementBody} numberOfLines={2}>{a.message}</Text>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  headerBg: { height: 240, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: spacing.lg },
  greeting: { fontFamily: fonts.display, fontSize: 22, color: colors.white },
  subGreeting: { fontFamily: fonts.body, fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 2 },
  bellWrap: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  bellDot: { position: "absolute", top: 8, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.yellow, borderWidth: 1.5, borderColor: colors.purple },
  progressCard: { marginBottom: spacing.lg },
  progressRow: { flexDirection: "row", alignItems: "center" },
  cardTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.text },
  cardSub: { fontFamily: fonts.body, fontSize: 12.5, color: colors.textMuted, marginVertical: 4 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.lg },
  actionTile: {
    width: "47%",
    aspectRatio: 1.5,
    borderRadius: radii.lg,
    overflow: "hidden",
    padding: spacing.md,
    justifyContent: "space-between",
  },
  actionBg: { borderRadius: radii.lg },
  actionLabel: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.white },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.text, marginBottom: spacing.sm },
  announcementCard: { marginBottom: spacing.sm },
  announcementTitle: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text },
  announcementBody: { fontFamily: fonts.body, fontSize: 12.5, color: colors.textMuted, marginTop: 2 },
});
