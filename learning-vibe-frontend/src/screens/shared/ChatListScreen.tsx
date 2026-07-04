import React, { useEffect, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import GradientBackground from "../../components/GradientBackground";
import Card from "../../components/Card";
import Avatar from "../../components/Avatar";
import Bouncy from "../../components/Bouncy";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, radii, roleTheme, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { listContacts } from "../../api/chat";
import { listGroups, listMyGroups } from "../../api/groups";
import { ChatContact, Group } from "../../api/types";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Row = { kind: "contact"; contact: ChatContact } | { kind: "group"; group: Group };

export default function ChatListScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const { onlineUserIds } = useSocket();
  const insets = useSafeAreaInsets();
  const theme = roleTheme[user?.role ?? "STUDENT"];
  const [contacts, setContacts] = useState<ChatContact[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const [contactsData, groupsData] = await Promise.all([
      listContacts().catch(() => []),
      (user?.role === "STUDENT" ? listMyGroups() : listGroups()).catch(() => []),
    ]);
    setContacts(contactsData);
    setGroups(groupsData);
  };

  useEffect(() => {
    (async () => {
      await load();
      setLoading(false);
    })();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const rows: Row[] = [
    ...groups.map((g): Row => ({ kind: "group", group: g })),
    ...contacts.map((c): Row => ({ kind: "contact", contact: c })),
  ];

  return (
    <View style={styles.flex}>
      <GradientBackground colors={theme.gradient} style={styles.headerBg} />
      <View style={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.md }}>
        <Text style={styles.headerTitle}>Chats 💬</Text>
        <Text style={styles.headerSubtitle}>Groups and direct messages</Text>
      </View>
      {loading ? (
        <LoadingScreen label="Loading conversations..." />
      ) : (
        <FlatList
          style={styles.sheet}
          data={rows}
          keyExtractor={(row, i) => (row.kind === "group" ? `g-${row.group.id}` : `c-${row.contact.staffId ?? row.contact.studentId ?? i}`)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.purple} />}
          ListEmptyComponent={<EmptyState icon="chatbubbles-outline" title="No conversations yet" subtitle="Groups and contacts will appear here." />}
          renderItem={({ item, index }) => {
            if (item.kind === "group") {
              return (
                <Card delay={index * 40} style={styles.row} animated>
                  <Bouncy
                    style={styles.rowInner}
                    onPress={() => navigation.navigate("ChatConversation", { type: "group", groupId: item.group.id, title: item.group.name })}
                  >
                    <View style={[styles.groupIcon, { backgroundColor: theme.accent }]}>
                      <Ionicons name="people" size={20} color={colors.white} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{item.group.name}</Text>
                      <Text style={styles.sub} numberOfLines={1}>{item.group.description || "Group chat"}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                  </Bouncy>
                </Card>
              );
            }
            const c = item.contact;
            const otherId = c.staffId ?? c.studentId ?? c.id;
            const online = onlineUserIds.includes(c.id);
            return (
              <Card delay={index * 40} style={styles.row} animated>
                <Bouncy
                  style={styles.rowInner}
                  onPress={() => navigation.navigate("ChatConversation", { type: "direct", userId: c.id, title: c.name })}
                >
                  <View>
                    <Avatar name={c.name} photoUrl={c.photoUrl} size={44} />
                    {online ? <View style={styles.onlineDot} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{c.name}</Text>
                    <Text style={styles.sub}>{online ? "Online" : c.email}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Bouncy>
              </Card>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  headerBg: { height: 170, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl },
  headerTitle: { fontFamily: fonts.display, fontSize: 24, color: colors.white },
  headerSubtitle: { fontFamily: fonts.body, fontSize: 12.5, color: "rgba(255,255,255,0.85)", marginTop: 2 },
  sheet: { flex: 1, marginTop: -spacing.md },
  list: { padding: spacing.lg, gap: spacing.sm },
  row: { marginBottom: spacing.sm, padding: spacing.sm },
  rowInner: { flexDirection: "row", alignItems: "center", gap: spacing.sm, padding: spacing.xs },
  groupIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 14.5, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, marginTop: 1 },
  onlineDot: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.mint,
    borderWidth: 2,
    borderColor: colors.white,
  },
});
