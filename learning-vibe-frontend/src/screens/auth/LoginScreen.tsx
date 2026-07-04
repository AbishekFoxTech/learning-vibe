import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import GradientBackground from "../../components/GradientBackground";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { apiErrorMessage } from "../../api/client";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    if (!email.trim() || !password) {
      setError("Enter both email and password to continue.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't log you in. Check your credentials."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.flex}>
      <StatusBar style="light" />
      <GradientBackground colors={gradients.student} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <MotiView
            from={{ opacity: 0, translateY: -20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 500 }}
            style={styles.hero}
          >
            <View style={styles.logoBubble}>
              <Ionicons name="rocket" size={34} color={colors.white} />
            </View>
            <Text style={styles.brand}>Learning Vibe</Text>
            <Text style={styles.tagline}>Learn together. Grow together. ✨</Text>
          </MotiView>

          <MotiView
            from={{ opacity: 0, translateY: 30 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 500, delay: 150 }}
            style={styles.card}
          >
            <Text style={styles.welcome}>Welcome back 👋</Text>
            <Text style={styles.subWelcome}>Log in to keep the streak going.</Text>

            <TextField
              label="Email"
              icon="mail-outline"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <TextField
              label="Password"
              icon="lock-closed-outline"
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {error ? (
              <MotiView from={{ opacity: 0 }} animate={{ opacity: 1 }} style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.red} />
                <Text style={styles.errorText}>{error}</Text>
              </MotiView>
            ) : null}

            <AnimatedButton
              label="Log In"
              onPress={onSubmit}
              loading={loading}
              gradient={gradients.student}
              style={{ marginTop: spacing.sm }}
              icon={<Ionicons name="log-in-outline" size={18} color={colors.white} />}
            />
          </MotiView>

          <Text style={styles.footer}>Ask your admin for login credentials if you don't have any yet.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  hero: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  logoBubble: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  brand: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: colors.white,
  },
  tagline: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.xl,
    padding: spacing.lg,
  },
  welcome: {
    fontFamily: fonts.heading,
    fontSize: 20,
    color: colors.text,
  },
  subWelcome: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: spacing.lg,
    marginTop: 2,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.red + "15",
    padding: 10,
    borderRadius: radii.sm,
    marginBottom: spacing.sm,
  },
  errorText: {
    color: colors.red,
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    flex: 1,
  },
  footer: {
    textAlign: "center",
    color: "rgba(255,255,255,0.85)",
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: spacing.lg,
  },
});
