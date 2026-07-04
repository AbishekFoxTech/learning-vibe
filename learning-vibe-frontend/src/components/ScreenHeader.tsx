import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Bouncy from "./Bouncy";
import { colors, fonts, radii } from "../theme/theme";

type Props = {
  title: string;
  subtitle?: string;
  gradient: readonly [string, string, ...string[]];
  onBack?: () => void;
  right?: React.ReactNode;
};

export default function ScreenHeader({ title, subtitle, gradient, onBack, right }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.wrap, { paddingTop: insets.top + 14 }]}
    >
      <View style={styles.row}>
        {onBack ? (
          <Bouncy onPress={onBack} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={20} color={colors.white} />
          </Bouncy>
        ) : (
          <View style={styles.iconBtn} />
        )}
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
        </View>
        <View style={styles.iconBtn}>{right}</View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingBottom: 20,
    paddingHorizontal: 16,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  titleWrap: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 20,
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: 2,
  },
});
