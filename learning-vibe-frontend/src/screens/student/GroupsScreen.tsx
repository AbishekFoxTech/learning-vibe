import React, { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GradientBackground from "../../components/GradientBackground";
import Card from "../../components/Card";
import Bouncy from "../../components/Bouncy";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { listMyGroups } from "../../api/groups";
import { Group } from "../../api/types";

export default function GroupsScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await listMyGroups().catch(() => []);
    setGroups(data);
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

  if (loading) return <LoadingScreen label="Finding your groups..." />;

  return (
    <View style={styles.flex}>
      <GradientBackground colors={gradients.staff} style={styles.headerBg} />
      <View style={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.md }}>
        <Text style={styles.headerTitle}>My Groups 👥</Text>
        <Text style={styles.headerSubtitle}>Collaborate, share, and get tasks done together</Text>
      </View>
      <FlatList
        style={styles.sheet}
        data={groups}
        keyExtractor={(g) => g.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.purple} />}
        ListEmptyComponent={<EmptyState icon="people-outline" title="No groups yet" subtitle="Your staff will add you to one soon." />}
        renderItem={({ item, index }) => (
          <Card delay={index * 60} style={styles.card}>
            <Bouncy style={styles.cardInner} onPress={() => navigation.navigate("GroupDetail", { groupId: item.id })}>
              <View style={styles.iconWrap}>
                <Ionicons name="people" size={22} color={colors.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.groupName}>{item.name}</Text>
                <Text style={styles.groupSub} numberOfLines={1}>{item.description || item.course?.name || "Study group"}</Text>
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
  cardInner: { flexDirection: "row", alignItems: "center", gap: spacing.sm, padding: spacing.xs },
  iconWrap: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.sky, alignItems: "center", justifyContent: "center" },
  groupName: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  groupSub: { fontFamily: fonts.body, fontSize: 12.5, color: colors.textMuted, marginTop: 1 },
});
