import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import { colors, fonts, gradients, spacing } from "../../theme/theme";
import { createGroupTask } from "../../api/groupTasks";
import { apiErrorMessage } from "../../api/client";

export default function CreateGroupTaskScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { groupId } = route.params as { groupId: string };

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async () => {
    if (!title.trim()) {
      Alert.alert("Title required", "Give the task a title.");
      return;
    }
    setSaving(true);
    try {
      await createGroupTask({
        groupId,
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate: dueDate.trim() || undefined,
      });
      Alert.alert("Task created! 🎉", "Every member has been notified.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Couldn't create task", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="New Group Task" gradient={gradients.student} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <TextField label="Title" value={title} onChangeText={setTitle} placeholder="e.g. Build a login form" />
          <TextField label="Description (optional)" value={description} onChangeText={setDescription} multiline />
          <TextField label="Due date (optional, YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} placeholder="2026-08-01" />
          <AnimatedButton label="Create Task" onPress={onSubmit} loading={saving} gradient={gradients.student} />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.lg },
});
