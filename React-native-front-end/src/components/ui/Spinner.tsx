import { ActivityIndicator, StyleSheet, View } from "react-native";

import { colors } from "@/constants/theme";

type SpinnerProps = {
  fullScreen?: boolean;
  size?: "small" | "large";
};

export function Spinner({ fullScreen = false, size = "large" }: SpinnerProps) {
  const indicator = <ActivityIndicator color={colors.bodyMid} size={size} />;

  if (!fullScreen) return indicator;

  return <View style={styles.fullScreen}>{indicator}</View>;
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    backgroundColor: colors.canvas,
    alignItems: "center",
    justifyContent: "center",
  },
});
