import React, { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import Bouncy from "../../components/Bouncy";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import EmptyState from "../../components/EmptyState";
import { colors, fonts, gradients, radii, spacing } from "../../theme/theme";
import { createStudent } from "../../api/student";
import { listCourses } from "../../api/courses";
import { listStaff } from "../../api/admin";
import { apiErrorMessage } from "../../api/client";
import { Course } from "../../api/types";

const MODES = ["ONLINE", "OFFLINE", "HYBRID"];

export default function CreateStudentScreen() {
  const navigation = useNavigation();
  const [courses, setCourses] = useState<Course[]>([]);
  const [staffList, setStaffList] = useState<{ id: string; name: string }[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [college, setCollege] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("ONLINE");
  const [courseId, setCourseId] = useState<string | null>(null);
  const [staffId, setStaffId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const [c, s] = await Promise.all([listCourses().catch(() => []), listStaff().catch(() => [])]);
      setCourses(c);
      setStaffList(s);
      setCourseId(c[0]?.id ?? null);
      setStaffId(s[0]?.id ?? null);
      setLoadingOptions(false);
    })();
  }, []);

  const onSubmit = async () => {
    if (!name.trim() || !email.trim() || !password || !courseId || !staffId) {
      Alert.alert("Missing info", "Fill in all required fields and pick a course + staff.");
      return;
    }
    setSaving(true);
    try {
      await createStudent({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        college: college.trim(),
        address: address.trim(),
        mode,
        courseId,
        staffId,
        password,
      });
      Alert.alert("Student enrolled! 🎉", `Login email: ${email.trim()}`, [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Couldn't enroll student", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Enroll Student" gradient={gradients.admin} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <TextField label="Full name" value={name} onChangeText={setName} icon="person-outline" />
          <TextField label="Email" value={email} onChangeText={setEmail} icon="mail-outline" autoCapitalize="none" keyboardType="email-address" />
          <TextField label="Phone" value={phone} onChangeText={setPhone} icon="call-outline" keyboardType="phone-pad" />
          <TextField label="College" value={college} onChangeText={setCollege} icon="school-outline" />
          <TextField label="Address" value={address} onChangeText={setAddress} icon="location-outline" />
          <TextField label="Temporary password" value={password} onChangeText={setPassword} icon="lock-closed-outline" secureTextEntry />

          <Text style={styles.label}>Mode</Text>
          <View style={styles.chipRow}>
            {MODES.map((m) => (
              <Bouncy key={m} onPress={() => setMode(m)} style={[styles.chip, mode === m && styles.chipActive]}>
                <Text style={[styles.chipText, mode === m && styles.chipTextActive]}>{m}</Text>
              </Bouncy>
            ))}
          </View>

          <Text style={styles.label}>Course</Text>
          {courses.length === 0 && !loadingOptions ? (
            <EmptyState icon="library-outline" title="No courses yet" subtitle="Create a course first." />
          ) : (
            <View style={styles.chipRow}>
              {courses.map((c) => (
                <Bouncy key={c.id} onPress={() => setCourseId(c.id)} style={[styles.chip, courseId === c.id && styles.chipActive]}>
                  <Text style={[styles.chipText, courseId === c.id && styles.chipTextActive]}>{c.name}</Text>
                </Bouncy>
              ))}
            </View>
          )}

          <Text style={styles.label}>Assign to staff</Text>
          {staffList.length === 0 && !loadingOptions ? (
            <EmptyState icon="briefcase-outline" title="No staff yet" subtitle="Create a staff account first." />
          ) : (
            <View style={styles.chipRow}>
              {staffList.map((s) => (
                <Bouncy key={s.id} onPress={() => setStaffId(s.id)} style={[styles.chip, staffId === s.id && styles.chipActive]}>
                  <Text style={[styles.chipText, staffId === s.id && styles.chipTextActive]}>{s.name}</Text>
                </Bouncy>
              ))}
            </View>
          )}

          <AnimatedButton label="Enroll Student" onPress={onSubmit} loading={saving} gradient={gradients.admin} style={{ marginTop: spacing.sm }} />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.lg },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text, marginBottom: 8 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: spacing.md },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: radii.pill, backgroundColor: colors.surfaceAlt },
  chipActive: { backgroundColor: colors.orange },
  chipText: { fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.textMuted },
  chipTextActive: { color: colors.white },
});
