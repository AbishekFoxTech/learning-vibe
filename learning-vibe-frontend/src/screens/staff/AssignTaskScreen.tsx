import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Bouncy from "../../components/Bouncy";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { assignTask } from "../../api/staff";
import { apiErrorMessage } from "../../api/client";

export default function AssignTaskScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { studentId, topics } = route.params as { studentId: string; topics: { id: string; title: string; moduleTitle: string }[] };

  const [topicId, setTopicId] = useState<string | null>(topics[0]?.id ?? null);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async () => {
    if (!topicId || !description.trim()) {
      Alert.alert("Missing info", "Pick a topic and write a task description.");
      return;
    }
    setSaving(true);
    try {
      await assignTask(studentId, topicId, description.trim(), imageUrl.trim() || undefined);
      Alert.alert("Task assigned! 🎉", "", [{ text: "OK", onPress: () => navigation.goBack() }]);
    } catch (err) {
      Alert.alert("Couldn't assign task", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Assign Task" gradient={gradients.staff} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <Text style={styles.label}>Topic</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
            {topics.map((t) => (
              <Bouncy
                key={t.id}
                onPress={() => setTopicId(t.id)}
                style={[styles.topicChip, topicId === t.id && styles.topicChipActive]}
              >
                <Text style={[styles.topicChipText, topicId === t.id && styles.topicChipTextActive]}>{t.title}</Text>
              </Bouncy>
            ))}
          </ScrollView>

          <TextField
            label="Description"
            placeholder="What should the student do?"
            multiline
            value={description}
            onChangeText={setDescription}
          />
          <TextField
            label="Reference image URL (optional)"
            placeholder="https://..."
            autoCapitalize="none"
            value={imageUrl}
            onChangeText={setImageUrl}
          />
          <AnimatedButton label="Assign Task" onPress={onSubmit} loading={saving} gradient={gradients.staff} />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.lg },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text, marginBottom: 8 },
  topicChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: radii.pill, backgroundColor: colors.surfaceAlt, marginRight: 8 },
  topicChipActive: { backgroundColor: colors.sky },
  topicChipText: { fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.textMuted },
  topicChipTextActive: { color: colors.white },
});
