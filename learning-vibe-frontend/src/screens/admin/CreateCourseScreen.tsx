import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import { colors, gradients, spacing } from "../../theme/theme";
import { createCourse } from "../../api/courses";
import { apiErrorMessage } from "../../api/client";

export default function CreateCourseScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState("");
  const [duration, setDuration] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async () => {
    if (!name.trim() || !duration.trim()) {
      Alert.alert("Missing info", "Give the course a name and duration.");
      return;
    }
    setSaving(true);
    try {
      await createCourse(name.trim(), duration.trim());
      Alert.alert("Course created! 🎉", "", [{ text: "OK", onPress: () => navigation.goBack() }]);
    } catch (err) {
      Alert.alert("Couldn't create course", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="New Course" gradient={gradients.admin} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <TextField label="Course name" value={name} onChangeText={setName} placeholder="e.g. Full Stack Development" />
          <TextField label="Duration" value={duration} onChangeText={setDuration} placeholder="e.g. 6 months" />
          <AnimatedButton label="Create Course" onPress={onSubmit} loading={saving} gradient={gradients.admin} />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.lg },
});
