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
import { listMyStudents, StaffStudentListItem } from "../../api/staff";

export default function StudentsListScreen() {
  const navigation = useNavigation<any>();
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

  if (loading) return <LoadingScreen label="Loading your students..." />;

  return (
    <View style={styles.flex}>
      <GradientBackground colors={gradients.staff} style={styles.headerBg} />
      <View style={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.md }}>
        <Text style={styles.headerTitle}>My Students 🎓</Text>
        <Text style={styles.headerSubtitle}>{students.length} students assigned to you</Text>
      </View>
      <FlatList
        style={styles.sheet}
        data={students}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.purple} />}
        ListEmptyComponent={<EmptyState icon="school-outline" title="No students yet" />}
        renderItem={({ item, index }) => (
          <Card delay={index * 40} style={styles.card}>
            <Bouncy style={styles.row} onPress={() => navigation.navigate("StudentDetail", { studentId: item.id })}>
              <Avatar name={item.name} size={44} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.sub}>{item.course} • {item.mode}</Text>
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
  headerTitle: { fontFamily: fonts.display, fontSize: 22, color: colors.white },
  headerSubtitle: { fontFamily: fonts.body, fontSize: 12.5, color: "rgba(255,255,255,0.85)", marginTop: 2 },
  sheet: { flex: 1, marginTop: -spacing.sm },
  list: { padding: spacing.lg, paddingTop: spacing.md },
  card: { marginBottom: spacing.sm, padding: spacing.sm },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm, padding: spacing.xs },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 14.5, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, marginTop: 1 },
});
