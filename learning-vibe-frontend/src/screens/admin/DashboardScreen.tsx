import React, { useCallback, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GradientBackground from "../../components/GradientBackground";
import Card from "../../components/Card";
import Bouncy from "../../components/Bouncy";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { getDashboard } from "../../api/admin";
import { AdminDashboard } from "../../api/types";

const STATS = [
  { key: "staffCount", label: "Staff", icon: "briefcase" as const, gradient: gradients.staff },
  { key: "studentCount", label: "Students", icon: "school" as const, gradient: gradients.student },
  { key: "courseCount", label: "Courses", icon: "library" as const, gradient: gradients.sunset },
];

const QUICK_ACTIONS = [
  { key: "CreateStaff", icon: "person-add-outline" as const, label: "Add Staff", gradient: gradients.staff },
  { key: "CreateCourse", icon: "add-circle-outline" as const, label: "New Course", gradient: gradients.student },
  { key: "Groups", icon: "people-outline" as const, label: "Groups", gradient: gradients.mint },
  { key: "Announcements", icon: "megaphone-outline" as const, label: "Announce", gradient: gradients.sunset },
];

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const { unreadBump } = useSocket();
  const insets = useSafeAreaInsets();

  const [stats, setStats] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await getDashboard().catch(() => null);
    setStats(data);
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

  if (loading) return <LoadingScreen label="Loading admin dashboard..." />;

  return (
    <View style={styles.flex}>
      <GradientBackground colors={gradients.admin} style={styles.headerBg} />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.md }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.white} />}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Welcome, {user?.name?.split(" ")[0]} 🛠️</Text>
            <Text style={styles.subGreeting}>Here's how Learning Vibe is doing</Text>
          </View>
          <Bouncy onPress={() => navigation.navigate("Notifications")} style={styles.bellWrap}>
            <Ionicons name="notifications-outline" size={22} color={colors.white} />
            {unreadBump > 0 && <View style={styles.bellDot} />}
          </Bouncy>
        </View>

        <View style={styles.statsRow}>
          {STATS.map((s, i) => (
            <Card key={s.key} delay={i * 60} style={styles.statCard}>
              <View style={[styles.statIconWrap, { backgroundColor: s.gradient[0] + "20" }]}>
                <Ionicons name={s.icon} size={20} color={s.gradient[0]} />
              </View>
              <Text style={styles.statValue}>{(stats as any)?.[s.key] ?? 0}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Quick actions</Text>
        <View style={styles.actionsGrid}>
          {QUICK_ACTIONS.map((action) => (
            <Bouncy key={action.key} style={styles.actionTile} onPress={() => navigation.navigate(action.key)}>
              <GradientBackground colors={action.gradient} style={styles.actionBg} />
              <Ionicons name={action.icon} size={22} color={colors.white} />
              <Text style={styles.actionLabel}>{action.label}</Text>
            </Bouncy>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  headerBg: { height: 240, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: spacing.lg },
  greeting: { fontFamily: fonts.display, fontSize: 20, color: colors.white },
  subGreeting: { fontFamily: fonts.body, fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 2 },
  bellWrap: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  bellDot: { position: "absolute", top: 8, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.yellow, borderWidth: 1.5, borderColor: colors.purple },
  statsRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  statCard: { flex: 1, alignItems: "center", paddingVertical: spacing.md },
  statIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  statValue: { fontFamily: fonts.display, fontSize: 20, color: colors.text },
  statLabel: { fontFamily: fonts.body, fontSize: 11, color: colors.textMuted },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.text, marginBottom: spacing.sm },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  actionTile: { width: "47%", aspectRatio: 1.5, borderRadius: radii.lg, overflow: "hidden", padding: spacing.md, justifyContent: "space-between" },
  actionBg: { borderRadius: radii.lg },
  actionLabel: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.white },
});
