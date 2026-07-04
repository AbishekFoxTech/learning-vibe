import React, { useCallback, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GradientBackground from "../../components/GradientBackground";
import Card from "../../components/Card";
import Bouncy from "../../components/Bouncy";
import ProgressBar from "../../components/ProgressBar";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { listMyStudents, StaffStudentListItem } from "../../api/staff";

const QUICK_ACTIONS = [
  { key: "Students", icon: "school-outline" as const, label: "My Students", gradient: gradients.staff, tab: true },
  { key: "Groups", icon: "people-outline" as const, label: "Groups", gradient: gradients.student, tab: true },
  { key: "Announcements", icon: "megaphone-outline" as const, label: "Announce", gradient: gradients.sunset },
  { key: "Chat", icon: "chatbubbles-outline" as const, label: "Messages", gradient: gradients.mint, tab: true },
];

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const { unreadBump } = useSocket();
  const insets = useSafeAreaInsets();

  const [students, setStudents] = useState<StaffStudentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await listMyStudents().catch(() => []);
    setStudents(data);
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

  if (loading) return <LoadingScreen label="Preparing your dashboard..." />;

  return (
    <View style={styles.flex}>
      <GradientBackground colors={gradients.staff} style={styles.headerBg} />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.md }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.white} />}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Hi {user?.name?.split(" ")[0]} 🌟</Text>
            <Text style={styles.subGreeting}>{students.length} students under your wing</Text>
          </View>
          <Bouncy onPress={() => navigation.navigate("Notifications")} style={styles.bellWrap}>
            <Ionicons name="notifications-outline" size={22} color={colors.white} />
            {unreadBump > 0 && <View style={styles.bellDot} />}
          </Bouncy>
        </View>

        <View style={styles.actionsGrid}>
          {QUICK_ACTIONS.map((action) => (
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

        <Text style={styles.sectionTitle}>👩‍🎓 Your Students</Text>
        {students.length === 0 ? (
          <EmptyState icon="school-outline" title="No students assigned yet" />
        ) : (
          students.slice(0, 5).map((s, i) => (
            <Card key={s.id} delay={i * 50} style={styles.studentCard}>
              <Bouncy style={styles.studentRow} onPress={() => navigation.navigate("StudentDetail", { studentId: s.id })}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.studentName}>{s.name}</Text>
                  <Text style={styles.studentSub}>{s.course} • {s.mode}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Bouncy>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  headerBg: { height: 220, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: spacing.lg },
  greeting: { fontFamily: fonts.display, fontSize: 22, color: colors.white },
  subGreeting: { fontFamily: fonts.body, fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 2 },
  bellWrap: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  bellDot: { position: "absolute", top: 8, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.yellow, borderWidth: 1.5, borderColor: colors.purple },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.lg },
  actionTile: { width: "47%", aspectRatio: 1.5, borderRadius: radii.lg, overflow: "hidden", padding: spacing.md, justifyContent: "space-between" },
  actionBg: { borderRadius: radii.lg },
  actionLabel: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.white },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.text, marginBottom: spacing.sm },
  studentCard: { marginBottom: spacing.sm },
  studentRow: { flexDirection: "row", alignItems: "center" },
  studentName: { fontFamily: fonts.bodySemiBold, fontSize: 14.5, color: colors.text },
  studentSub: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, marginTop: 2 },
});
