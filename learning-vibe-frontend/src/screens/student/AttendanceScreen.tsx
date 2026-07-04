import React, { useCallback, useState } from "react";
import { Alert, FlatList, RefreshControl, StyleSheet, Switch, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import AnimatedButton from "../../components/AnimatedButton";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { checkIn, checkOut, getMyAttendance, getToday } from "../../api/attendance";
import { apiErrorMessage } from "../../api/client";
import { Attendance, AttendanceStats } from "../../api/types";

export default function AttendanceScreen() {
  const navigation = useNavigation();
  const [today, setToday] = useState<Attendance | null>(null);
  const [mode, setMode] = useState<string>("ONLINE");
  const [wifiConfirmed, setWifiConfirmed] = useState(false);
  const [records, setRecords] = useState<Attendance[]>([]);
  const [stats, setStats] = useState<AttendanceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [todayData, myData] = await Promise.all([getToday(), getMyAttendance()]);
    setToday(todayData.attendance);
    setMode(todayData.mode);
    setRecords(myData.records);
    setStats(myData.stats);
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

  const onCheckIn = async () => {
    setBusy(true);
    try {
      await checkIn(mode === "OFFLINE" ? wifiConfirmed : undefined);
      await load();
    } catch (err) {
      Alert.alert("Check-in blocked", apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const onCheckOut = async () => {
    setBusy(true);
    try {
      await checkOut();
      await load();
    } catch (err) {
      Alert.alert("Couldn't check out", apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingScreen label="Checking your attendance..." />;

  const canCheckIn = !today?.checkIn;
  const canCheckOut = !!today?.checkIn && !today?.checkOut;

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Attendance" gradient={gradients.mint} onBack={() => navigation.goBack()} />
      <FlatList
        data={records}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.mint} />}
        ListHeaderComponent={
          <View>
            <MotiView
              from={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", damping: 14 }}
            >
              <Card style={styles.punchCard}>
                <Ionicons
                  name={canCheckOut ? "log-out-outline" : "finger-print"}
                  size={40}
                  color={colors.mint}
                />
                <Text style={styles.punchStatus}>
                  {today?.checkOut
                    ? "You're all done for today ✅"
                    : today?.checkIn
                    ? "Checked in — have a great session!"
                    : "You haven't checked in today"}
                </Text>
                {today?.status ? <Badge label={today.status} /> : null}

                {mode === "OFFLINE" && canCheckIn ? (
                  <View style={styles.wifiRow}>
                    <Text style={styles.wifiLabel}>Connected to office WiFi</Text>
                    <Switch value={wifiConfirmed} onValueChange={setWifiConfirmed} trackColor={{ true: colors.mint }} />
                  </View>
                ) : null}

                {canCheckIn ? (
                  <AnimatedButton label="Check In" onPress={onCheckIn} loading={busy} gradient={gradients.mint} />
                ) : canCheckOut ? (
                  <AnimatedButton label="Check Out" onPress={onCheckOut} loading={busy} gradient={gradients.sunset} />
                ) : null}
              </Card>
            </MotiView>

            {stats ? (
              <View style={styles.statsRow}>
                <StatPill label="Present" value={stats.present} color={colors.mint} />
                <StatPill label="Late" value={stats.late} color={colors.orange} />
                <StatPill label="Absent" value={stats.absent} color={colors.red} />
                <StatPill label="Rate" value={`${stats.percentage}%`} color={colors.purple} />
              </View>
            ) : null}

            <Text style={styles.sectionTitle}>History</Text>
          </View>
        }
        ListEmptyComponent={<EmptyState icon="calendar-outline" title="No attendance history yet" />}
        renderItem={({ item, index }) => (
          <Card delay={index * 30} style={styles.historyRow}>
            <View>
              <Text style={styles.historyDate}>{new Date(item.date).toDateString()}</Text>
              <Text style={styles.historyTime}>
                {item.checkIn ? new Date(item.checkIn).toLocaleTimeString() : "—"} → {item.checkOut ? new Date(item.checkOut).toLocaleTimeString() : "—"}
              </Text>
            </View>
            <Badge label={item.status} />
          </Card>
        )}
      />
    </View>
  );
}

function StatPill({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <View style={[styles.statPill, { borderColor: color + "40" }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.lg, paddingBottom: spacing.xxl },
  punchCard: { alignItems: "center", gap: spacing.sm, paddingVertical: spacing.lg },
  punchStatus: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text, textAlign: "center" },
  wifiRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", width: "100%", marginTop: spacing.sm },
  wifiLabel: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
  statsRow: { flexDirection: "row", gap: 8, marginTop: spacing.md, marginBottom: spacing.md },
  statPill: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: radii.md, borderWidth: 1.5, backgroundColor: colors.surface },
  statValue: { fontFamily: fonts.bodyBold, fontSize: 16 },
  statLabel: { fontFamily: fonts.body, fontSize: 10.5, color: colors.textMuted, marginTop: 2 },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.text, marginBottom: spacing.sm },
  historyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.sm },
  historyDate: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text },
  historyTime: { fontFamily: fonts.body, fontSize: 11.5, color: colors.textMuted, marginTop: 2 },
});
