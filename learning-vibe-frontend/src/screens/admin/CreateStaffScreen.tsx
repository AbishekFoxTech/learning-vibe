import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import ScreenHeader from "../../components/ScreenHeader";
import Card from "../../components/Card";
import TextField from "../../components/TextField";
import AnimatedButton from "../../components/AnimatedButton";
import { colors, gradients, spacing } from "../../theme/theme";
import { createStaff } from "../../api/admin";
import { apiErrorMessage } from "../../api/client";

export default function CreateStaffScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert("Missing info", "Name, email and password are required.");
      return;
    }
    setSaving(true);
    try {
      await createStaff({ name: name.trim(), email: email.trim(), phone: phone.trim(), password });
      Alert.alert("Staff created! 🎉", `Login email: ${email.trim()}`, [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Couldn't create staff", apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Add Staff" gradient={gradients.admin} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <TextField label="Full name" value={name} onChangeText={setName} icon="person-outline" />
          <TextField label="Email" value={email} onChangeText={setEmail} icon="mail-outline" autoCapitalize="none" keyboardType="email-address" />
          <TextField label="Phone" value={phone} onChangeText={setPhone} icon="call-outline" keyboardType="phone-pad" />
          <TextField label="Temporary password" value={password} onChangeText={setPassword} icon="lock-closed-outline" secureTextEntry />
          <AnimatedButton label="Create Staff Account" onPress={onSubmit} loading={saving} gradient={gradients.admin} />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.lg },
});
