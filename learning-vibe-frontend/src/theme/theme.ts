// Playful, colorful design system shared across the whole app.

export const colors = {
  purple: "#7C4DFF",
  purpleDark: "#5E35D6",
  pink: "#FF4D8D",
  pinkDark: "#E63875",
  yellow: "#FFC93C",
  orange: "#FF9F43",
  mint: "#00C896",
  sky: "#2FBBEE",
  red: "#FF5C5C",
  navy: "#241E4E",

  bg: "#FAF7FF",
  surface: "#FFFFFF",
  surfaceAlt: "#F3EEFF",
  text: "#241E4E",
  textMuted: "#8B87A8",
  border: "#ECE7FB",
  white: "#FFFFFF",
  black: "#100C29",
};

// Gradient pairs used for headers / hero cards, one per role so each
// experience feels distinct while staying in the same playful family.
export const gradients = {
  student: [colors.purple, colors.pink] as const,
  staff: [colors.sky, colors.purple] as const,
  admin: [colors.orange, colors.pink] as const,
  mint: [colors.mint, colors.sky] as const,
  sunset: [colors.pink, colors.yellow] as const,
  night: [colors.navy, colors.purpleDark] as const,
};

export const statusColors: Record<string, string> = {
  NOT_STARTED: colors.textMuted,
  IN_PROGRESS: colors.sky,
  COMPLETED: colors.mint,
  ASSIGNED: colors.sky,
  PENDING: colors.orange,
  SUBMITTED: colors.orange,
  APPROVED: colors.mint,
  REJECTED: colors.red,
  PRESENT: colors.mint,
  LATE: colors.orange,
  ABSENT: colors.red,
};

export const radii = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const fonts = {
  display: "Baloo2_700Bold",
  heading: "Baloo2_600SemiBold",
  body: "Poppins_400Regular",
  bodyMedium: "Poppins_500Medium",
  bodySemiBold: "Poppins_600SemiBold",
  bodyBold: "Poppins_700Bold",
};

export const shadow = {
  soft: {
    shadowColor: colors.purpleDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  card: {
    shadowColor: colors.purpleDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
};

export const roleTheme = {
  STUDENT: { gradient: gradients.student, accent: colors.purple, label: "Student" },
  STAFF: { gradient: gradients.staff, accent: colors.sky, label: "Staff" },
  ADMIN: { gradient: gradients.admin, accent: colors.orange, label: "Admin" },
} as const;

export type RoleKey = keyof typeof roleTheme;
