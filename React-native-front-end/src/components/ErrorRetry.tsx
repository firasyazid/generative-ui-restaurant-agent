import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { colors, spacing, typography } from "@/constants/theme";

type ErrorRetryProps = {
  message: string;
  onRetry: () => void;
};

export function ErrorRetry({ message, onRetry }: ErrorRetryProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
      <Button label="Retry" onPress={onRetry} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  message: {
    ...typography.bodyMd,
    color: colors.bodyMid,
    textAlign: "center",
  },
});
