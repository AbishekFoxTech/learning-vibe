import React, { useState } from "react";
import { Alert, FlatList, Linking, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Avatar from "../../components/Avatar";
import Bouncy from "../../components/Bouncy";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import EmptyState from "../../components/EmptyState";
import { colors, fonts, gradients, spacing } from "../../theme/theme";
import { reviewSubmission } from "../../api/groupTasks";
import { apiErrorMessage } from "../../api/client";
import { GroupTask, TaskSubmission } from "../../api/types";

export default function ReviewGroupTaskScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { task } = route.params as { task: GroupTask };

  const [submissions, setSubmissions] = useState<TaskSubmission[]>(task.submissions ?? []);
  const [feedbackById, setFeedbackById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const onReview = async (submission: TaskSubmission, status: "APPROVED" | "REJECTED") => {
    setBusyId(submission.id);
    try {
      const res = await reviewSubmission(submission.id, status, feedbackById[submission.id] ?? "");
      setSubmissions((prev) => prev.map((s) => (s.id === submission.id ? res.submission : s)));
    } catch (err) {
      Alert.alert("Couldn't review", apiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title={task.title} subtitle="Submissions" gradient={gradients.staff} onBack={() => navigation.goBack()} />
      <FlatList
        data={submissions}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon="people-outline" title="No students in this group yet" />}
        renderItem={({ item, index }) => {
          const student = item.student?.user;
          const canReview = item.status === "SUBMITTED";
          return (
            <Card delay={index * 50} style={styles.card}>
              <View style={styles.row}>
                <Avatar name={student?.name} photoUrl={student?.photoUrl} size={40} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{student?.name ?? "Student"}</Text>
                  <Badge label={item.status} />
                </View>
              </View>

              {item.fileUrl ? (
                <Bouncy onPress={() => Linking.openURL(item.fileUrl!)} style={styles.fileRow}>
                  <Ionicons name="document-attach-outline" size={16} color={colors.purple} />
                  <Text style={styles.fileText} numberOfLines={1}>{item.fileUrl}</Text>
                </Bouncy>
              ) : null}
              {item.message ? <Text style={styles.message}>{item.message}</Text> : null}
              {item.feedback ? <Text style={styles.feedback}>💬 {item.feedback}</Text> : null}

              {canReview && (
                <View style={{ marginTop: spacing.sm }}>
                  <TextField
                    placeholder="Feedback (optional)"
                    value={feedbackById[item.id] ?? ""}
                    onChangeText={(v) => setFeedbackById((p) => ({ ...p, [item.id]: v }))}
                  />
                  <View style={styles.reviewRow}>
                    <AnimatedButton
                      label="Approve"
                      gradient={gradients.mint}
                      style={{ flex: 1 }}
                      loading={busyId === item.id}
                      onPress={() => onReview(item, "APPROVED")}
                    />
                    <AnimatedButton
                      label="Reject"
                      variant="outline"
                      style={{ flex: 1 }}
                      loading={busyId === item.id}
                      onPress={() => onReview(item, "REJECTED")}
                    />
                  </View>
                </View>
              )}
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.lg },
  card: { marginBottom: spacing.sm },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.xs },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text, marginBottom: 4 },
  fileRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.xs },
  fileText: { flex: 1, fontFamily: fonts.body, fontSize: 12, color: colors.purple },
  message: { fontFamily: fonts.body, fontSize: 12.5, color: colors.textMuted, marginTop: spacing.xs },
  feedback: { fontFamily: fonts.body, fontSize: 12.5, color: colors.textMuted, marginTop: spacing.xs },
  reviewRow: { flexDirection: "row", gap: spacing.sm },
});
