import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientBackground from "../../components/GradientBackground";
import Card from "../../components/Card";
import Avatar from "../../components/Avatar";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import Bouncy from "../../components/Bouncy";
import { colors, fonts, radii, roleTheme, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { updateProfile } from "../../api/user";
import { apiErrorMessage } from "../../api/client";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { user, logout, refreshProfile } = useAuth();
  const insets = useSafeAreaInsets();
  const theme = roleTheme[user?.role ?? "STUDENT"];
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ name, phone });
      await refreshProfile();
      Alert.alert("Saved", "Your profile is up to date 🎉");
    } catch (err) {
      Alert.alert("Oops", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onLogout = () => {
    Alert.alert("Log out?", "You can always log back in.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <View style={styles.flex}>
      <GradientBackground colors={theme.gradient} style={styles.headerBg} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.lg }]}>
        <View style={styles.heroRow}>
          <Avatar name={user?.name} photoUrl={user?.photoUrl} size={72} />
          <View style={{ marginLeft: spacing.md }}>
            <Text style={styles.name}>{user?.name}</Text>
            <View style={styles.roleChip}>
              <Text style={styles.roleChipText}>{theme.label}</Text>
            </View>
          </View>
        </View>

        <Card style={styles.card} delay={80}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={16} color={colors.textMuted} />
            <Text style={styles.infoText}>{user?.email}</Text>
          </View>

          <TextField label="Display name" value={name} onChangeText={setName} icon="person-outline" />
          <TextField label="Phone" value={phone} onChangeText={setPhone} icon="call-outline" keyboardType="phone-pad" />

          <AnimatedButton label="Save changes" onPress={onSave} loading={saving} gradient={theme.gradient} />
        </Card>

        <Bouncy onPress={onLogout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={18} color={colors.red} />
          <Text style={styles.logoutText}>Log out</Text>
        </Bouncy>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  headerBg: { height: 220, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  heroRow: { flexDirection: "row", alignItems: "center", marginBottom: spacing.lg },
  name: { fontFamily: fonts.display, fontSize: 22, color: colors.white },
  roleChip: {
    marginTop: 6,
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  roleChipText: { color: colors.white, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  card: { marginTop: spacing.md },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.text, marginBottom: spacing.sm },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: spacing.md },
  infoText: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: spacing.lg,
    paddingVertical: 14,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.red + "40",
  },
  logoutText: { color: colors.red, fontFamily: fonts.bodyBold, fontSize: 15 },
});
