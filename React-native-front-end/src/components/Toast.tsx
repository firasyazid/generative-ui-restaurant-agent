import { StyleSheet, Text, View } from "react-native";

import { colors, radii, spacing, typography } from "@/constants/theme";

type ToastProps = {
  message: string;
};

// DESIGN.md `toast` — surface-2 fill, bottom-anchored above the composer.
export function Toast({ message }: ToastProps) {
  return (
    <View style={styles.toast}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    backgroundColor: colors.surface2,
    borderRadius: radii.md,
    marginBottom: spacing.sm,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: {
    ...typography.bodySm,
    color: colors.ink,
  },
});
