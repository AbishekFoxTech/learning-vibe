import React, { useCallback, useState } from "react";
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Bouncy from "../../components/Bouncy";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, gradients, spacing } from "../../theme/theme";
import { addModule, addTopic, getCourse } from "../../api/courses";
import { apiErrorMessage } from "../../api/client";
import { CourseDetail } from "../../api/types";

export default function CourseDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { courseId } = route.params as { courseId: string };

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [addingModule, setAddingModule] = useState(false);
  const [moduleTitle, setModuleTitle] = useState("");
  const [addingTopicFor, setAddingTopicFor] = useState<string | null>(null);
  const [topicTitle, setTopicTitle] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const data = await getCourse(courseId);
    setCourse(data);
  }, [courseId]);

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

  const onAddModule = async () => {
    if (!moduleTitle.trim()) return;
    setSaving(true);
    try {
      await addModule(courseId, moduleTitle.trim(), (course?.modules.length ?? 0) + 1);
      setModuleTitle("");
      setAddingModule(false);
      await load();
    } catch (err) {
      Alert.alert("Couldn't add module", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onAddTopic = async (moduleId: string, order: number) => {
    if (!topicTitle.trim()) return;
    setSaving(true);
    try {
      await addTopic(moduleId, topicTitle.trim(), order);
      setTopicTitle("");
      setAddingTopicFor(null);
      await load();
    } catch (err) {
      Alert.alert("Couldn't add topic", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !course) {
    return (
      <View style={styles.flex}>
        <ScreenHeader title="Course" gradient={gradients.admin} onBack={() => navigation.goBack()} />
        <LoadingScreen label="Loading course..." />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <ScreenHeader
        title={course.name}
        subtitle={`${course.moduleCount} modules • ${course.topicCount} topics`}
        gradient={gradients.admin}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.orange} />}
      >
        {course.modules.length === 0 ? <EmptyState icon="albums-outline" title="No modules yet" /> : null}

        {course.modules.map((mod, i) => (
          <Card key={mod.id} delay={i * 50} style={styles.moduleCard}>
            <Text style={styles.moduleTitle}>{mod.title}</Text>
            {mod.topics.map((t) => (
              <View key={t.id} style={styles.topicRow}>
                <Ionicons name="ellipse" size={6} color={colors.orange} />
                <Text style={styles.topicText}>{t.title}</Text>
              </View>
            ))}

            {addingTopicFor === mod.id ? (
              <View style={{ marginTop: spacing.sm }}>
                <TextField placeholder="Topic title" value={topicTitle} onChangeText={setTopicTitle} />
                <AnimatedButton label="Add Topic" onPress={() => onAddTopic(mod.id, mod.topics.length + 1)} loading={saving} gradient={gradients.admin} />
              </View>
            ) : (
              <Bouncy style={styles.addRow} onPress={() => setAddingTopicFor(mod.id)}>
                <Ionicons name="add-circle-outline" size={16} color={colors.orange} />
                <Text style={styles.addText}>Add topic</Text>
              </Bouncy>
            )}
          </Card>
        ))}

        {addingModule ? (
          <Card>
            <TextField placeholder="Module title" value={moduleTitle} onChangeText={setModuleTitle} />
            <AnimatedButton label="Add Module" onPress={onAddModule} loading={saving} gradient={gradients.admin} />
          </Card>
        ) : (
          <AnimatedButton label="+ Add Module" variant="outline" onPress={() => setAddingModule(true)} />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  moduleCard: { marginBottom: spacing.sm },
  moduleTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.text, marginBottom: spacing.xs },
  topicRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 },
  topicText: { fontFamily: fonts.body, fontSize: 13, color: colors.text },
  addRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.sm },
  addText: { fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.orange },
});
