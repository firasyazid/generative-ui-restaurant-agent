import {
  StyleSheet,
  TextInput as RNTextInput,
  type TextInputProps as RNTextInputProps,
} from "react-native";

import { colors, radii, spacing, typography } from "@/constants/theme";

type TextInputProps = RNTextInputProps;

export function TextInput({ style, placeholderTextColor = colors.mute, ...rest }: TextInputProps) {
  return (
    <RNTextInput
      accessibilityLabel="Text input"
      placeholderTextColor={placeholderTextColor}
      style={[styles.input, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface1,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.md,
    color: colors.ink,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...typography.bodyMd,
  },
});
