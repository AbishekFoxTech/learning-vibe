import React, { useCallback, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Bouncy from "../../components/Bouncy";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, spacing } from "../../theme/theme";
import { getStaffDetail } from "../../api/admin";
import { StaffDetail } from "../../api/types";

export default function StaffDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { staffId } = route.params as { staffId: string };

  const [detail, setDetail] = useState<StaffDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await getStaffDetail(staffId);
    setDetail(data);
  }, [staffId]);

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

  if (loading || !detail) {
    return (
      <View style={styles.flex}>
        <ScreenHeader title="Staff" gradient={gradients.admin} onBack={() => navigation.goBack()} />
        <LoadingScreen label="Loading staff member..." />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <ScreenHeader title={detail.name} subtitle={detail.email} gradient={gradients.admin} onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.orange} />}
      >
        {detail.phone ? <Text style={styles.meta}>📞 {detail.phone}</Text> : null}

        <Text style={styles.sectionTitle}>Assigned Students ({detail.students.length})</Text>
        {detail.students.length === 0 ? (
          <EmptyState icon="school-outline" title="No students assigned yet" />
        ) : (
          detail.students.map((s, i) => (
            <Card key={s.id} delay={i * 40} style={styles.card}>
              <Bouncy style={styles.row} onPress={() => navigation.navigate("StudentDetail", { studentId: s.id })}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{s.name}</Text>
                  <Text style={styles.sub}>{s.email} • {s.course}</Text>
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
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  meta: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted, marginBottom: spacing.md },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.text, marginBottom: spacing.sm },
  card: { marginBottom: spacing.sm },
  row: { flexDirection: "row", alignItems: "center" },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, marginTop: 2 },
});
