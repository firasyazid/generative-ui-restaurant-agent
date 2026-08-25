import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { colors, radii, spacing } from "@/constants/theme";

type ChatComposerProps = {
  onSend: (text: string) => void;
  disabled: boolean;
};

export function ChatComposer({ onSend, disabled }: ChatComposerProps) {
  const [text, setText] = useState("");

  const canSend = text.trim().length > 0 && !disabled;

  function handleSend() {
    if (!canSend) return;
    onSend(text);
    setText("");
  }

  return (
    <View style={styles.row}>
      <TextInput
        accessibilityLabel="Message"
        value={text}
        onChangeText={setText}
        placeholder="Ask for something to eat..."
        placeholderTextColor={colors.mute}
        style={styles.input}
        multiline
        editable={!disabled}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Send message"
        disabled={!canSend}
        onPress={handleSend}
        style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
      >
        <Text style={[styles.arrow, !canSend && styles.arrowDisabled]}>↑</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface2,
    borderRadius: radii.input,
    color: colors.ink,
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    maxHeight: 132,
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  sendButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  sendButtonDisabled: {
    backgroundColor: colors.surface2,
  },
  arrow: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 18,
  },
  arrowDisabled: {
    color: colors.mute,
  },
});
