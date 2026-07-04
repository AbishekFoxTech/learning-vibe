import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import { MotiView } from "moti";
import { colors, radii, shadow, spacing } from "../theme/theme";

type Props = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  animated?: boolean;
};

// Soft rounded card with a gentle entrance animation, used everywhere
// (lists, dashboards) to give the whole app a consistent playful rhythm.
export default function Card({ children, style, delay = 0, animated = true }: Props) {
  const content = (
    <View style={[baseStyle, style]}>{children}</View>
  );

  if (!animated) return content;

  return (
    <MotiView
      from={{ opacity: 0, translateY: 16 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 420, delay }}
    >
      {content}
    </MotiView>
  );
}

const baseStyle: ViewStyle = {
  backgroundColor: colors.surface,
  borderRadius: radii.lg,
  padding: spacing.md,
  ...shadow.card,
};
