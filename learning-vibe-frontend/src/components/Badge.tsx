import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, radii, statusColors } from "../theme/theme";

type Props = {
  label: string;
  color?: string;
};

function humanize(label: string) {
  return label
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function Badge({ label, color }: Props) {
  const tint = color ?? statusColors[label] ?? colors.purple;
  return (
    <View style={[styles.badge, { backgroundColor: tint + "22" }]}>
      <View style={[styles.dot, { backgroundColor: tint }]} />
      <Text style={[styles.label, { color: tint }]}>{humanize(label)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
  },
});
