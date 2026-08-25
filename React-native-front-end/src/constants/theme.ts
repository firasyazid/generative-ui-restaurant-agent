import { Platform } from "react-native";

/**
 * Palate design tokens — mirrors React-native-front-end/.claude/rules/DESIGN.md
 */

// DESIGN.md specifies JetBrains Mono for numerals; no custom font is loaded
// in the app yet (a separate, later concern), so this uses the system
// monospace family as an interim substitute — it still gets tabular figures,
// which is the actual thing the dot-leader alignment depends on.
const monoFontFamily = Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" });

export const colors = {
  primary: "#FF385C",
  onPrimary: "#FFFEFB",
  onPrimaryInk: "#2B0512",
  canvas: "#0C0A0A",
  surface1: "#171414",
  surface2: "#211D1D",
  border: "#2E2A29",
  borderStrong: "#3D3835",
  ink: "#FAF7F2",
  body: "#B5AFA6",
  bodyMid: "#8A847B",
  mute: "#5E5952",
  protein: "#A8C265",
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 6,
  md: 12,
  lg: 16,
  input: 22,
  pill: 9999,
  full: 9999,
} as const;

export const typography = {
  displayMd: { fontSize: 24, lineHeight: 30, fontWeight: "500" as const, letterSpacing: -0.4 },
  bodyMd: { fontSize: 16, lineHeight: 24, fontWeight: "400" as const },
  bodyMdStrong: { fontSize: 16, lineHeight: 24, fontWeight: "500" as const },
  bodySm: { fontSize: 14, lineHeight: 21, fontWeight: "400" as const },
  caption: { fontSize: 13, lineHeight: 19, fontWeight: "400" as const },
  buttonMd: { fontSize: 16, lineHeight: 22, fontWeight: "500" as const },
  buttonSm: { fontSize: 14, lineHeight: 18, fontWeight: "500" as const },
  numeric: { fontSize: 14, lineHeight: 20, fontWeight: "400" as const, fontFamily: monoFontFamily },
  numericSm: { fontSize: 12, lineHeight: 17, fontWeight: "400" as const, fontFamily: monoFontFamily },
  eyebrow: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "500" as const,
    letterSpacing: 1.2,
    textTransform: "uppercase" as const,
  },
} as const;
