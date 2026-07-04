import React, { useCallback, useState } from "react";
import { Alert, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GradientBackground from "../../components/GradientBackground";
import Card from "../../components/Card";
import Bouncy from "../../components/Bouncy";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, radii, roleTheme, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { createGroup, listGroups } from "../../api/groups";
import { apiErrorMessage } from "../../api/client";
import { Group } from "../../api/types";

export default function GroupsScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const theme = roleTheme[user?.role ?? "STAFF"];

  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const data = await listGroups().catch(() => []);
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

  const onCreate = async () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Give your group a name.");
      return;
    }
    setSaving(true);
    try {
      await createGroup(name.trim(), description.trim() || undefined);
      setName("");
      setDescription("");
      setShowCreate(false);
      await load();
    } catch (err) {
      Alert.alert("Couldn't create group", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen label="Loading groups..." />;

  return (
    <View style={styles.flex}>
      <GradientBackground colors={theme.gradient} style={styles.headerBg} />
      <View style={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.md }}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Groups 👥</Text>
            <Text style={styles.headerSubtitle}>{groups.length} active groups</Text>
          </View>
          <Bouncy onPress={() => setShowCreate((v) => !v)} style={styles.addBtn}>
            <Ionicons name={showCreate ? "close" : "add"} size={22} color={colors.white} />
          </Bouncy>
        </View>
      </View>

      <FlatList
        style={styles.sheet}
        data={groups}
        keyExtractor={(g) => g.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.purple} />}
        ListHeaderComponent={
          showCreate ? (
            <Card style={{ marginBottom: spacing.md }}>
              <TextField label="Group name" value={name} onChangeText={setName} placeholder="e.g. Batch 2026 - Frontend" />
              <TextField label="Description (optional)" value={description} onChangeText={setDescription} multiline />
              <AnimatedButton label="Create Group" onPress={onCreate} loading={saving} gradient={theme.gradient} />
            </Card>
          ) : null
        }
        ListEmptyComponent={<EmptyState icon="people-outline" title="No groups yet" subtitle="Tap + to create your first group." />}
        renderItem={({ item, index }) => (
          <Card delay={index * 50} style={styles.card}>
            <Bouncy style={styles.row} onPress={() => navigation.navigate("GroupDetail", { groupId: item.id })}>
              <View style={[styles.iconWrap, { backgroundColor: theme.accent }]}>
                <Ionicons name="people" size={20} color={colors.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.sub} numberOfLines={1}>{item.memberCount ?? 0} members</Text>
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
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 14.5, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, marginTop: 1 },
});
