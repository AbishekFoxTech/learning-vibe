import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { colors, fonts, gradients } from "../theme/theme";
import { LinearGradient } from "expo-linear-gradient";

type Props = {
  name?: string | null;
  photoUrl?: string | null;
  size?: number;
};

const PALETTE = [gradients.student, gradients.staff, gradients.admin, gradients.mint, gradients.sunset];

function initials(name?: string | null) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return (first + last).toUpperCase();
}

function paletteFor(name?: string | null) {
  if (!name) return PALETTE[0];
  const code = name.charCodeAt(0) + (name.charCodeAt(name.length - 1) || 0);
  return PALETTE[code % PALETTE.length];
}

export default function Avatar({ name, photoUrl, size = 48 }: Props) {
  const dims = { width: size, height: size, borderRadius: size / 2 };

  if (photoUrl) {
    return <Image source={{ uri: photoUrl }} style={[dims, styles.image]} />;
  }

  return (
    <LinearGradient colors={paletteFor(name)} style={[dims, styles.fallback]}>
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initials(name)}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: colors.surfaceAlt,
  },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    color: colors.white,
    fontFamily: fonts.bodyBold,
  },
});
