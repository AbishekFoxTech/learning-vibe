import React, { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GradientBackground from "../../components/GradientBackground";
import Card from "../../components/Card";
import Avatar from "../../components/Avatar";
import Bouncy from "../../components/Bouncy";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { listStaffDetailed } from "../../api/admin";
import { StaffSummary } from "../../api/types";

export default function StaffListScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [staff, setStaff] = useState<StaffSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await listStaffDetailed().catch(() => []);
    setStaff(data);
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

  if (loading) return <LoadingScreen label="Loading staff..." />;

  return (
    <View style={styles.flex}>
      <GradientBackground colors={gradients.admin} style={styles.headerBg} />
      <View style={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.md }}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Staff 🧑‍🏫</Text>
            <Text style={styles.headerSubtitle}>{staff.length} staff members</Text>
          </View>
          <Bouncy onPress={() => navigation.navigate("CreateStaff")} style={styles.addBtn}>
            <Ionicons name="person-add" size={20} color={colors.white} />
          </Bouncy>
        </View>
      </View>
      <FlatList
        style={styles.sheet}
        data={staff}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.orange} />}
        ListEmptyComponent={<EmptyState icon="briefcase-outline" title="No staff yet" subtitle="Tap + to add your first staff member." />}
        renderItem={({ item, index }) => (
          <Card delay={index * 40} style={styles.card}>
            <Bouncy style={styles.row} onPress={() => navigation.navigate("StaffDetail", { staffId: item.id })}>
              <Avatar name={item.name} size={44} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.sub}>{item.studentCount} students • {item.email}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Bouncy>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  headerBg: { height: 150, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { fontFamily: fonts.display, fontSize: 22, color: colors.white },
  headerSubtitle: { fontFamily: fonts.body, fontSize: 12.5, color: "rgba(255,255,255,0.85)", marginTop: 2 },
  addBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  sheet: { flex: 1, marginTop: -spacing.sm },
  list: { padding: spacing.lg, paddingTop: spacing.md },
  card: { marginBottom: spacing.sm, padding: spacing.sm },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm, padding: spacing.xs },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 14.5, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, marginTop: 1 },
});
