import React from "react";
import { ActivityIndicator, StyleProp, StyleSheet, Text, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Bouncy from "./Bouncy";
import { colors, fonts, radii, shadow } from "../theme/theme";

type Props = {
  label: string;
  onPress?: () => void;
  gradient?: readonly [string, string, ...string[]];
  disabled?: boolean;
  loading?: boolean;
  variant?: "solid" | "outline";
  style?: StyleProp<ViewStyle>;
  icon?: React.ReactNode;
};

export default function AnimatedButton({
  label,
  onPress,
  gradient = [colors.purple, colors.pink],
  disabled,
  loading,
  variant = "solid",
  style,
  icon,
}: Props) {
  const isDisabled = disabled || loading;

  if (variant === "outline") {
    return (
      <Bouncy
        onPress={onPress}
        disabled={isDisabled}
        style={[styles.outline, isDisabled && styles.disabled, style]}
      >
        {loading ? (
          <ActivityIndicator color={colors.purple} />
        ) : (
          <>
            {icon}
            <Text style={styles.outlineLabel}>{label}</Text>
          </>
        )}
      </Bouncy>
    );
  }

  return (
    <Bouncy onPress={onPress} disabled={isDisabled} style={[isDisabled && styles.disabled, style]}>
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.solid}
      >
        {loading ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <>
            {icon}
            <Text style={styles.solidLabel}>{label}</Text>
          </>
        )}
      </LinearGradient>
    </Bouncy>
  );
}

const styles = StyleSheet.create({
  solid: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: radii.pill,
    ...shadow.card,
  },
  solidLabel: {
    color: colors.white,
    fontFamily: fonts.bodyBold,
    fontSize: 16,
  },
  outline: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.purple,
    backgroundColor: colors.white,
  },
  outlineLabel: {
    color: colors.purple,
    fontFamily: fonts.bodyBold,
    fontSize: 16,
  },
  disabled: {
    opacity: 0.55,
  },
});
