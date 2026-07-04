import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Bouncy from "./Bouncy";
import { colors, fonts, radii, shadow } from "../theme/theme";

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Home: "home",
  Course: "book",
  Tasks: "checkbox",
  Attendance: "calendar",
  Groups: "people",
  Chat: "chatbubbles",
  Students: "school",
  Staff: "briefcase",
  Courses: "library",
  Announcements: "megaphone",
  Profile: "person-circle",
};

export default function AnimatedTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const label = (options.title ?? route.name) as string;
        const icon = ICONS[route.name] ?? "ellipse";

        const onPress = () => {
          const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Bouncy key={route.key} onPress={onPress} style={styles.tab} scaleTo={0.88}>
            <MotiView
              animate={{
                scale: focused ? 1 : 0.94,
                translateY: focused ? -4 : 0,
              }}
              transition={{ type: "spring", damping: 12 }}
              style={[styles.iconWrap, focused && styles.iconWrapFocused]}
            >
              <Ionicons name={icon} size={20} color={focused ? colors.white : colors.textMuted} />
            </MotiView>
            <Text style={[styles.label, focused && styles.labelFocused]} numberOfLines={1}>
              {label}
            </Text>
          </Bouncy>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    paddingTop: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    ...shadow.soft,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapFocused: {
    backgroundColor: colors.purple,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 10.5,
    color: colors.textMuted,
  },
  labelFocused: {
    color: colors.purple,
    fontFamily: fonts.bodySemiBold,
  },
});
