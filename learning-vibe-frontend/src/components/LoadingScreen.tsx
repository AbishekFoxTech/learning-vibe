import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";
import { colors, fonts } from "../theme/theme";

export default function LoadingScreen({ label = "Loading the fun..." }: { label?: string }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.dotsRow}>
        {[0, 1, 2].map((i) => (
          <MotiView
            key={i}
            from={{ translateY: 0, opacity: 0.5 }}
            animate={{ translateY: -10, opacity: 1 }}
            transition={{
              type: "timing",
              duration: 400,
              loop: true,
              repeatReverse: true,
              delay: i * 120,
            }}
            style={[styles.dot, { backgroundColor: [colors.purple, colors.pink, colors.yellow][i] }]}
          />
        ))}
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  dotsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    color: colors.textMuted,
    fontSize: 13,
  },
});
