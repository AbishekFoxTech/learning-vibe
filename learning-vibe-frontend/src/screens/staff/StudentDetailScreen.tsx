import React, { useCallback, useState } from "react";
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Bouncy from "../../components/Bouncy";
import ProgressRing from "../../components/ProgressRing";
import AnimatedButton from "../../components/AnimatedButton";
import TextField from "../../components/TextField";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, radii, roleTheme, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { getStudentDetail, reviewTask, updateProgress } from "../../api/staff";
import { apiErrorMessage } from "../../api/client";
import { LegacyTask, ProgressStatus, StudentDetail } from "../../api/types";

const STATUS_CYCLE: ProgressStatus[] = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"];

export default function StudentDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { studentId } = route.params as { studentId: string };
  const { user } = useAuth();
  const theme = roleTheme[user?.role ?? "STAFF"];

  const [detail, setDetail] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingTopic, setUpdatingTopic] = useState<string | null>(null);
  const [feedbackByTask, setFeedbackByTask] = useState<Record<string, string>>({});
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const data = await getStudentDetail(studentId);
    setDetail(data);
  }, [studentId]);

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

  const cycleStatus = async (topicId: string, current: ProgressStatus) => {
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length];
    setUpdatingTopic(topicId);
    try {
      await updateProgress(studentId, topicId, next);
      await load();
    } catch (err) {
      Alert.alert("Couldn't update", apiErrorMessage(err));
    } finally {
      setUpdatingTopic(null);
    }
  };

  const onReview = async (task: LegacyTask, status: "APPROVED" | "REJECTED") => {
    setReviewingId(task.id);
    try {
      await reviewTask(task.id, status, feedbackByTask[task.id] ?? "");
      await load();
    } catch (err) {
      Alert.alert("Couldn't review task", apiErrorMessage(err));
    } finally {
      setReviewingId(null);
    }
  };

  if (loading || !detail) {
    return (
      <View style={styles.flex}>
        <ScreenHeader title="Student" gradient={theme.gradient} onBack={() => navigation.goBack()} />
        <LoadingScreen label="Loading student..." />
      </View>
    );
  }

  const topics = detail.syllabus.flatMap((m) => m.topics.map((t) => ({ ...t, moduleTitle: m.title })));

  return (
    <View style={styles.flex}>
      <ScreenHeader title={detail.name} subtitle={detail.course} gradient={theme.gradient} onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.purple} />}
      >
        <Card style={styles.headCard}>
          <View style={styles.headRow}>
            <ProgressRing percent={detail.progressPercent} color={theme.accent} />
            <View style={{ marginLeft: spacing.md, flex: 1 }}>
              <Text style={styles.email}>{detail.email}</Text>
              {detail.phone ? <Text style={styles.meta}>{detail.phone}</Text> : null}
              {detail.mode ? <Badge label={detail.mode} color={colors.sky} /> : null}
            </View>
          </View>
        </Card>

        <AnimatedButton
          label="+ Assign New Task"
          gradient={theme.gradient}
          style={{ marginBottom: spacing.md }}
          onPress={() => navigation.navigate("AssignTask", { studentId, topics })}
        />

        <Text style={styles.sectionTitle}>Syllabus Progress</Text>
        {detail.syllabus.map((mod, i) => (
          <Card key={mod.id} delay={i * 50} style={styles.moduleCard}>
            <Text style={styles.moduleTitle}>{mod.title}</Text>
            {mod.topics.map((topic) => (
              <Bouncy
                key={topic.id}
                style={styles.topicRow}
                onPress={() => cycleStatus(topic.id, topic.status ?? "NOT_STARTED")}
                disabled={updatingTopic === topic.id}
              >
                <Text style={styles.topicTitle}>{topic.title}</Text>
                <Badge label={updatingTopic === topic.id ? "Updating…" : topic.status ?? "NOT_STARTED"} />
              </Bouncy>
            ))}
          </Card>
        ))}

        <Text style={styles.sectionTitle}>Tasks</Text>
        {(detail.tasks ?? []).length === 0 ? (
          <EmptyState icon="clipboard-outline" title="No tasks assigned yet" />
        ) : (
          detail.tasks!.map((task, i) => (
            <Card key={task.id} delay={i * 50} style={styles.taskCard}>
              <View style={styles.taskHeader}>
                <Text style={styles.taskDesc} numberOfLines={2}>{task.description}</Text>
                <Badge label={task.status} />
              </View>
              <Text style={styles.meta}>{task.topicTitle}</Text>

              {task.status === "SUBMITTED" ? (
                <View style={{ marginTop: spacing.sm }}>
                  {task.submissionUrl ? <Text style={styles.link}>{task.submissionUrl}</Text> : null}
                  <TextField
                    placeholder="Feedback (optional)"
                    value={feedbackByTask[task.id] ?? ""}
                    onChangeText={(v) => setFeedbackByTask((p) => ({ ...p, [task.id]: v }))}
                  />
                  <View style={styles.reviewRow}>
                    <AnimatedButton
                      label="Approve"
                      gradient={gradients.mint}
                      style={{ flex: 1 }}
                      loading={reviewingId === task.id}
                      onPress={() => onReview(task, "APPROVED")}
                    />
                    <AnimatedButton
                      label="Reject"
                      variant="outline"
                      style={{ flex: 1 }}
                      loading={reviewingId === task.id}
                      onPress={() => onReview(task, "REJECTED")}
                    />
                  </View>
                </View>
              ) : task.feedback ? (
                <Text style={styles.feedback}>💬 {task.feedback}</Text>
              ) : null}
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
  headCard: { marginBottom: spacing.md },
  headRow: { flexDirection: "row", alignItems: "center" },
  email: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.text },
  meta: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, marginTop: 2, marginBottom: 6 },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.text, marginBottom: spacing.sm, marginTop: spacing.sm },
  moduleCard: { marginBottom: spacing.sm },
  moduleTitle: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text, marginBottom: spacing.xs },
  topicRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border },
  topicTitle: { fontFamily: fonts.body, fontSize: 13, color: colors.text, flexShrink: 1, marginRight: 8 },
  taskCard: { marginBottom: spacing.sm },
  taskHeader: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  taskDesc: { fontFamily: fonts.bodySemiBold, fontSize: 13.5, color: colors.text, flex: 1 },
  link: { fontFamily: fonts.body, fontSize: 12, color: colors.purple, marginBottom: spacing.xs },
  reviewRow: { flexDirection: "row", gap: spacing.sm },
  feedback: { fontFamily: fonts.body, fontSize: 12.5, color: colors.textMuted, marginTop: spacing.xs },
});
