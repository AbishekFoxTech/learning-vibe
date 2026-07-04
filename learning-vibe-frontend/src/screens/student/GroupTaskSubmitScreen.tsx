import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";
import { Ionicons } from "@expo/vector-icons";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import Bouncy from "../../components/Bouncy";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { submitGroupTask } from "../../api/groupTasks";
import { apiErrorMessage } from "../../api/client";
import { TaskSubmission } from "../../api/types";

export default function GroupTaskSubmitScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { submissionId, title, existing } = route.params as { submissionId: string; title: string; existing?: TaskSubmission };

  const [message, setMessage] = useState(existing?.message ?? "");
  const [file, setFile] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const locked = existing?.status === "APPROVED";

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({ multiple: false, copyToCacheDirectory: true });
    if (result.canceled) return;
    const asset = result.assets[0];
    setFile({ uri: asset.uri, name: asset.name, type: asset.mimeType ?? "application/octet-stream" });
  };

  const onSubmit = async () => {
    setSaving(true);
    try {
      await submitGroupTask(submissionId, message.trim(), file ?? undefined);
      Alert.alert("Submitted! 🎉", "Your work is in for review.", [{ text: "OK", onPress: () => navigation.goBack() }]);
    } catch (err) {
      Alert.alert("Couldn't submit", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title={title} gradient={gradients.student} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {existing ? (
          <Card style={{ marginBottom: spacing.md }}>
            <View style={styles.row}>
              <Badge label={existing.status} />
            </View>
            {existing.feedback ? (
              <View style={styles.feedbackBox}>
                <Text style={styles.feedbackLabel}>Feedback</Text>
                <Text style={styles.feedbackText}>{existing.feedback}</Text>
              </View>
            ) : null}
          </Card>
        ) : null}

        {locked ? (
          <Card>
            <Text style={styles.formTitle}>This task has been approved 🎉</Text>
            {existing?.fileUrl ? <Text style={styles.itemSub}>{existing.fileUrl}</Text> : null}
          </Card>
        ) : (
          <Card>
            <Text style={styles.formTitle}>Submit your work</Text>
            <Bouncy style={styles.filePicker} onPress={pickFile}>
              <Ionicons name="cloud-upload-outline" size={20} color={colors.purple} />
              <Text style={styles.filePickerText} numberOfLines={1}>
                {file?.name ?? existing?.fileUrl?.split("/").pop() ?? "Choose a file to attach"}
              </Text>
            </Bouncy>
            <TextField
              label="Message (optional)"
              placeholder="Notes for your reviewer..."
              icon="chatbox-ellipses-outline"
              multiline
              value={message}
              onChangeText={setMessage}
            />
            <AnimatedButton label="Submit" onPress={onSubmit} loading={saving} gradient={gradients.student} />
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.lg },
  row: { flexDirection: "row" },
  formTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.text, marginBottom: spacing.sm },
  filePicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    padding: 14,
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: colors.purple + "30",
    borderStyle: "dashed",
  },
  filePickerText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.text },
  feedbackBox: { marginTop: spacing.sm, backgroundColor: colors.surfaceAlt, padding: spacing.sm, borderRadius: 12 },
  feedbackLabel: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.textMuted },
  feedbackText: { fontFamily: fonts.body, fontSize: 13.5, color: colors.text, marginTop: 4 },
  itemSub: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted, marginTop: 2 },
});
