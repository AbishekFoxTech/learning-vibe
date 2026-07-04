import React, { useCallback, useEffect, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, spacing } from "../../theme/theme";
import { listMyNotifications, markAllRead } from "../../api/notifications";
import { Notification } from "../../api/types";
import { useAuth } from "../../context/AuthContext";
import { roleTheme } from "../../theme/theme";

const ICONS: Record<Notification["type"], keyof typeof Ionicons.glyphMap> = {
  TASK: "clipboard-outline",
  ANNOUNCEMENT: "megaphone-outline",
  SUBMISSION: "checkmark-done-outline",
  CHAT: "chatbubble-ellipses-outline",
};

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationsScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const theme = roleTheme[user?.role ?? "STUDENT"];
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await listMyNotifications();
    setItems(data);
  }, []);

  useEffect(() => {
    (async () => {
      await load();
      setLoading(false);
      markAllRead().catch(() => {});
    })();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Notifications" gradient={theme.gradient} onBack={() => navigation.goBack()} />
      {loading ? (
        <LoadingScreen label="Fetching updates..." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.purple} />}
          ListEmptyComponent={<EmptyState icon="notifications-outline" title="All caught up!" subtitle="New updates will show up here." />}
          renderItem={({ item, index }) => (
            <Card delay={index * 40} style={[styles.card, !item.isRead && styles.unread]}>
              <View style={styles.row}>
                <View style={[styles.iconWrap, { backgroundColor: theme.accent + "20" }]}>
                  <Ionicons name={ICONS[item.type] ?? "notifications-outline"} size={18} color={theme.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.body} numberOfLines={3}>{item.body}</Text>
                  <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
                </View>
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.lg, gap: spacing.sm },
  card: { marginBottom: spacing.sm },
  unread: { borderLeftWidth: 3, borderLeftColor: colors.purple },
  row: { flexDirection: "row", gap: spacing.sm },
  iconWrap: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text },
  body: { fontFamily: fonts.body, fontSize: 12.5, color: colors.textMuted, marginTop: 2 },
  time: { fontFamily: fonts.body, fontSize: 11, color: colors.textMuted, marginTop: 6 },
});
