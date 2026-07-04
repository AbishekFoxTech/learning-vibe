import React, { useCallback, useState } from "react";
import { Alert, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Bouncy from "../../components/Bouncy";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, roleTheme, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { createAnnouncement, deleteAnnouncement, listAllAnnouncements } from "../../api/announcements";
import { apiErrorMessage } from "../../api/client";
import { Announcement } from "../../api/types";

export default function AnnouncementsScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { groupId, groupName } = (route.params as { groupId?: string; groupName?: string }) ?? {};
  const { user } = useAuth();
  const theme = roleTheme[user?.role ?? "STAFF"];

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await listAllAnnouncements().catch(() => []);
    setItems(groupId ? data.filter((a) => a.group?.id === groupId) : data);
  }, [groupId]);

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

  const onSend = async () => {
    if (!title.trim() || !message.trim()) {
      Alert.alert("Missing info", "Add a title and message.");
      return;
    }
    setSaving(true);
    try {
      await createAnnouncement({
        title: title.trim(),
        message: message.trim(),
        targetType: groupId ? "GROUP" : "ALL",
        groupId,
      });
      setTitle("");
      setMessage("");
      await load();
    } catch (err) {
      Alert.alert("Couldn't send announcement", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = (id: string) => {
    Alert.alert("Delete announcement?", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteAnnouncement(id).catch(() => {});
          load();
        },
      },
    ]);
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader
        title="Announcements"
        subtitle={groupName ? `To: ${groupName}` : "To: everyone"}
        gradient={theme.gradient}
        onBack={() => navigation.goBack()}
      />
      {loading ? (
        <LoadingScreen label="Loading announcements..." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(a) => a.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.purple} />}
          ListHeaderComponent={
            <Card style={{ marginBottom: spacing.md }}>
              <Text style={styles.formTitle}>New announcement</Text>
              <TextField label="Title" value={title} onChangeText={setTitle} placeholder="What's happening?" />
              <TextField label="Message" value={message} onChangeText={setMessage} multiline placeholder="Details..." />
              <AnimatedButton label={groupId ? "Send to group" : "Send to everyone"} onPress={onSend} loading={saving} gradient={theme.gradient} />
            </Card>
          }
          ListEmptyComponent={<EmptyState icon="megaphone-outline" title="No announcements yet" />}
          renderItem={({ item, index }) => (
            <Card delay={index * 50} style={styles.card}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.body}>{item.message}</Text>
                </View>
                <Bouncy onPress={() => onDelete(item.id)}>
                  <Ionicons name="trash-outline" size={18} color={colors.red} />
                </Bouncy>
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.lg },
  formTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.text, marginBottom: spacing.sm },
  card: { marginBottom: spacing.sm },
  row: { flexDirection: "row", gap: spacing.sm },
  title: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text },
  body: { fontFamily: fonts.body, fontSize: 12.5, color: colors.textMuted, marginTop: 2 },
});
