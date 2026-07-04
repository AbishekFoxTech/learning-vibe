import React, { useState } from "react";
import { Alert, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import { colors, fonts, gradients, spacing } from "../../theme/theme";
import { submitLegacyTask } from "../../api/student";
import { apiErrorMessage } from "../../api/client";
import { LegacyTask } from "../../api/types";

export default function TaskSubmitScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const task = route.params.task as LegacyTask;

  const [message, setMessage] = useState(task.submissionText ?? "");
  const [submissionUrl, setSubmissionUrl] = useState(task.submissionUrl ?? "");
  const [saving, setSaving] = useState(false);

  const editable = task.status === "ASSIGNED" || task.status === "REJECTED";

  const onSubmit = async () => {
    if (!submissionUrl.trim()) {
      Alert.alert("Add a link", "Paste a link to your work (Drive, GitHub, etc.) before submitting.");
      return;
    }
    setSaving(true);
    try {
      await submitLegacyTask(task.id, message.trim(), submissionUrl.trim());
      Alert.alert("Submitted! 🎉", "Your teacher will review it soon.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Couldn't submit", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Task" gradient={gradients.student} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <View style={styles.row}>
            <Badge label={task.status} />
          </View>
          <Text style={styles.description}>{task.description}</Text>
          {task.imageUrl ? <Image source={{ uri: task.imageUrl }} style={styles.image} /> : null}
          {task.feedback ? (
            <View style={styles.feedbackBox}>
              <Text style={styles.feedbackLabel}>Feedback from your teacher</Text>
              <Text style={styles.feedbackText}>{task.feedback}</Text>
            </View>
          ) : null}
        </Card>

        {editable ? (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={styles.formTitle}>Submit your work</Text>
            <TextField
              label="Link to your work"
              placeholder="https://..."
              icon="link-outline"
              autoCapitalize="none"
              value={submissionUrl}
              onChangeText={setSubmissionUrl}
            />
            <TextField
              label="Message (optional)"
              placeholder="Anything you'd like to add?"
              icon="chatbox-ellipses-outline"
              multiline
              value={message}
              onChangeText={setMessage}
            />
            <AnimatedButton label="Submit Task" onPress={onSubmit} loading={saving} gradient={gradients.student} />
          </Card>
        ) : (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={styles.formTitle}>Your submission</Text>
            <Text style={styles.itemSub}>{task.submissionUrl}</Text>
            {task.submissionText ? <Text style={styles.itemSub}>{task.submissionText}</Text> : null}
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.lg },
  row: { flexDirection: "row", marginBottom: spacing.sm },
  description: { fontFamily: fonts.body, fontSize: 14.5, color: colors.text, lineHeight: 21 },
  image: { width: "100%", height: 160, borderRadius: 14, marginTop: spacing.sm },
  feedbackBox: { marginTop: spacing.md, backgroundColor: colors.surfaceAlt, padding: spacing.sm, borderRadius: 12 },
  feedbackLabel: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.textMuted },
  feedbackText: { fontFamily: fonts.body, fontSize: 13.5, color: colors.text, marginTop: 4 },
  formTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.text, marginBottom: spacing.sm },
  itemSub: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted, marginTop: 2 },
});
