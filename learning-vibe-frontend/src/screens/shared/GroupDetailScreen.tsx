import React, { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, Linking, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Avatar from "../../components/Avatar";
import Bouncy from "../../components/Bouncy";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import AnimatedButton from "../../components/AnimatedButton";
import { colors, fonts, radii, roleTheme, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { getGroup } from "../../api/groups";
import { listGroupTasks } from "../../api/groupTasks";
import { Group, GroupTask } from "../../api/types";
import { apiErrorMessage } from "../../api/client";

const SECTIONS = ["Tasks", "Materials", "Announcements", "Members"] as const;
type Section = (typeof SECTIONS)[number];

export default function GroupDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { groupId } = route.params as { groupId: string };
  const { user } = useAuth();
  const theme = roleTheme[user?.role ?? "STUDENT"];
  const isManager = user?.role === "STAFF" || user?.role === "ADMIN";

  const [group, setGroup] = useState<Group | null>(null);
  const [tasks, setTasks] = useState<GroupTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [section, setSection] = useState<Section>("Tasks");

  const load = useCallback(async () => {
    try {
      const [groupData, tasksData] = await Promise.all([getGroup(groupId), listGroupTasks(groupId)]);
      setGroup(groupData);
      setTasks(tasksData);
    } catch (err) {
      Alert.alert("Couldn't load group", apiErrorMessage(err));
    }
  }, [groupId]);

  useEffect(() => {
    (async () => {
      await load();
      setLoading(false);
    })();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (loading || !group) {
    return (
      <View style={styles.flex}>
        <ScreenHeader title="Group" gradient={theme.gradient} onBack={() => navigation.goBack()} />
        <LoadingScreen label="Loading group..." />
      </View>
    );
  }

  const materials = group.materials ?? [];
  const announcements = group.announcements ?? [];
  const members = group.members ?? [];

  return (
    <View style={styles.flex}>
      <ScreenHeader
        title={group.name}
        subtitle={`${members.length} members`}
        gradient={theme.gradient}
        onBack={() => navigation.goBack()}
        right={
          <Bouncy onPress={() => navigation.navigate("ChatConversation", { type: "group", groupId, title: group.name })}>
            <Ionicons name="chatbubbles" size={20} color={colors.white} />
          </Bouncy>
        }
      />

      <View style={styles.tabsRow}>
        {SECTIONS.map((s) => (
          <Bouncy key={s} onPress={() => setSection(s)} style={[styles.tabChip, section === s && { backgroundColor: theme.accent }]}>
            <Text style={[styles.tabChipText, section === s && { color: colors.white }]}>{s}</Text>
          </Bouncy>
        ))}
      </View>

      <FlatList
        data={[1]}
        keyExtractor={() => "content"}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.purple} />}
        renderItem={() => (
          <View>
            {group.description ? <Text style={styles.description}>{group.description}</Text> : null}

            {isManager && section === "Tasks" && (
              <AnimatedButton
                label="+ New Group Task"
                gradient={theme.gradient}
                style={{ marginBottom: spacing.md }}
                onPress={() => navigation.navigate("CreateGroupTask", { groupId })}
              />
            )}
            {isManager && section === "Announcements" && (
              <AnimatedButton
                label="+ New Announcement"
                gradient={theme.gradient}
                style={{ marginBottom: spacing.md }}
                onPress={() => navigation.navigate("Announcements", { groupId, groupName: group.name })}
              />
            )}

            {section === "Tasks" &&
              (tasks.length === 0 ? (
                <EmptyState icon="clipboard-outline" title="No group tasks yet" />
              ) : (
                tasks.map((task, i) => <GroupTaskCard key={task.id} task={task} delay={i * 60} isManager={!!isManager} userId={user?.id} navigation={navigation} />)
              ))}

            {section === "Materials" &&
              (materials.length === 0 ? (
                <EmptyState icon="document-text-outline" title="No materials shared yet" />
              ) : (
                materials.map((m, i) => (
                  <Card key={m.id} delay={i * 60} style={styles.itemCard}>
                    <Bouncy style={styles.rowBetween} onPress={() => Linking.openURL(m.fileUrl)}>
                      <View style={styles.rowLeft}>
                        <View style={[styles.iconWrap, { backgroundColor: theme.accent + "20" }]}>
                          <Ionicons name="document-attach-outline" size={18} color={theme.accent} />
                        </View>
                        <View>
                          <Text style={styles.itemTitle}>{m.title}</Text>
                          <Text style={styles.itemSub}>{m.type} • by {m.uploadedBy?.name}</Text>
                        </View>
                      </View>
                      <Ionicons name="open-outline" size={18} color={colors.textMuted} />
                    </Bouncy>
                  </Card>
                ))
              ))}

            {section === "Announcements" &&
              (announcements.length === 0 ? (
                <EmptyState icon="megaphone-outline" title="No announcements yet" />
              ) : (
                announcements.map((a, i) => (
                  <Card key={a.id} delay={i * 60} style={styles.itemCard}>
                    <Text style={styles.itemTitle}>{a.title}</Text>
                    <Text style={styles.itemSub}>{a.message}</Text>
                  </Card>
                ))
              ))}

            {section === "Members" &&
              members.map((m, i) => {
                const person = m.student?.user ?? m.staff?.user;
                return (
                  <Card key={m.id} delay={i * 40} style={styles.itemCard}>
                    <View style={styles.rowLeft}>
                      <Avatar name={person?.name} photoUrl={person?.photoUrl} size={40} />
                      <View>
                        <Text style={styles.itemTitle}>{person?.name ?? "Unknown"}</Text>
                        <Text style={styles.itemSub}>{m.role}</Text>
                      </View>
                    </View>
                  </Card>
                );
              })}
          </View>
        )}
      />
    </View>
  );
}

function GroupTaskCard({
  task,
  delay,
  isManager,
  userId,
  navigation,
}: {
  task: GroupTask;
  delay: number;
  isManager: boolean;
  userId?: string;
  navigation: any;
}) {
  const stats = task.submissionStats;
  const mySubmission = task.submissions?.find((s) => s.student?.user?.id === userId);

  return (
    <Card delay={delay} style={styles.itemCard}>
      <View style={styles.rowBetween}>
        <Text style={styles.itemTitle}>{task.title}</Text>
        {task.dueDate ? <Badge label={`Due ${new Date(task.dueDate).toLocaleDateString()}`} color={colors.orange} /> : null}
      </View>
      {task.description ? <Text style={styles.itemSub}>{task.description}</Text> : null}

      {isManager && stats ? (
        <View style={styles.statsRow}>
          <Text style={styles.statText}>✅ {stats.approved}</Text>
          <Text style={styles.statText}>📝 {stats.submitted}</Text>
          <Text style={styles.statText}>⏳ {stats.pending}</Text>
          <Text style={styles.statText}>❌ {stats.rejected}</Text>
        </View>
      ) : null}

      {isManager ? (
        <Bouncy style={styles.linkRow} onPress={() => navigation.navigate("ReviewGroupTask", { task })}>
          <Text style={styles.linkText}>Review submissions</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.purple} />
        </Bouncy>
      ) : mySubmission ? (
        <Bouncy
          style={styles.linkRow}
          onPress={() => navigation.navigate("GroupTaskSubmit", { submissionId: mySubmission.id, title: task.title, existing: mySubmission })}
        >
          <Badge label={mySubmission.status} />
          <Ionicons name="chevron-forward" size={16} color={colors.purple} />
        </Bouncy>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  tabsRow: { flexDirection: "row", gap: 8, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, flexWrap: "wrap" },
  tabChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: colors.surfaceAlt },
  tabChipText: { fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.textMuted },
  list: { padding: spacing.lg, paddingTop: 0 },
  description: { fontFamily: fonts.body, color: colors.textMuted, fontSize: 13, marginBottom: spacing.md },
  itemCard: { marginBottom: spacing.sm },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  iconWrap: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  itemTitle: { fontFamily: fonts.bodySemiBold, fontSize: 14.5, color: colors.text, flexShrink: 1 },
  itemSub: { fontFamily: fonts.body, fontSize: 12.5, color: colors.textMuted, marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 12, marginTop: spacing.sm },
  statText: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.text },
  linkRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.sm },
  linkText: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.purple },
});
