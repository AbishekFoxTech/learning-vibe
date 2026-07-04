import React, { useCallback, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import GradientBackground from "../../components/GradientBackground";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Bouncy from "../../components/Bouncy";
import ProgressBar from "../../components/ProgressBar";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { getMyCourse } from "../../api/student";
import { StudentCourseView } from "../../api/types";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CourseScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [course, setCourse] = useState<StudentCourseView | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    const data = await getMyCourse().catch(() => null);
    setCourse(data);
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

  if (loading) return <LoadingScreen label="Loading your syllabus..." />;

  return (
    <View style={styles.flex}>
      <GradientBackground colors={gradients.student} style={styles.headerBg} />
      <View style={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.md }}>
        <Text style={styles.headerTitle}>{course?.courseName ?? "My Course"}</Text>
        <View style={styles.progressRow}>
          <ProgressBar percent={course?.progressPercent ?? 0} color={colors.white} trackColor="rgba(255,255,255,0.3)" />
          <Text style={styles.progressText}>{course?.progressPercent ?? 0}%</Text>
        </View>
      </View>

      <ScrollView
        style={styles.sheet}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.purple} />}
      >
        {!course || course.syllabus.length === 0 ? (
          <EmptyState icon="book-outline" title="No syllabus yet" subtitle="Your course content will show up here." />
        ) : (
          course.syllabus.map((mod, i) => {
            const isOpen = expanded[mod.id] ?? i === 0;
            const doneCount = mod.topics.filter((t) => t.status === "COMPLETED").length;
            return (
              <Card key={mod.id} delay={i * 60} style={styles.moduleCard}>
                <Bouncy style={styles.moduleHeader} onPress={() => setExpanded((p) => ({ ...p, [mod.id]: !isOpen }))}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.moduleTitle}>{mod.title}</Text>
                    <Text style={styles.moduleSub}>{doneCount}/{mod.topics.length} topics complete</Text>
                  </View>
                  <Ionicons name={isOpen ? "chevron-up" : "chevron-down"} size={18} color={colors.textMuted} />
                </Bouncy>

                {isOpen &&
                  mod.topics.map((topic) => (
                    <View key={topic.id} style={styles.topicRow}>
                      <View style={styles.topicHeader}>
                        <Text style={styles.topicTitle}>{topic.title}</Text>
                        <Badge label={topic.status ?? "NOT_STARTED"} />
                      </View>
                      {(topic.tasks ?? []).map((task) => (
                        <Bouncy
                          key={task.id}
                          style={styles.taskRow}
                          onPress={() => navigation.navigate("TaskSubmit", { task })}
                        >
                          <Ionicons name="clipboard-outline" size={15} color={colors.purple} />
                          <Text style={styles.taskText} numberOfLines={1}>{task.description}</Text>
                          <Badge label={task.status} />
                        </Bouncy>
                      ))}
                    </View>
                  ))}
              </Card>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  headerBg: { height: 150, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl },
  headerTitle: { fontFamily: fonts.display, fontSize: 22, color: colors.white },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: spacing.sm },
  progressText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.white },
  sheet: { flex: 1, marginTop: -spacing.sm },
  list: { padding: spacing.lg, paddingTop: spacing.md },
  moduleCard: { marginBottom: spacing.sm },
  moduleHeader: { flexDirection: "row", alignItems: "center" },
  moduleTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.text },
  moduleSub: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, marginTop: 2 },
  topicRow: { marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  topicHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  topicTitle: { fontFamily: fonts.bodyMedium, fontSize: 13.5, color: colors.text, flexShrink: 1, marginRight: 8 },
  taskRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.sm, backgroundColor: colors.surfaceAlt, padding: 8, borderRadius: radii.sm },
  taskText: { flex: 1, fontFamily: fonts.body, fontSize: 12.5, color: colors.text },
});
