import { Fragment } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRenderToolCall } from "@copilotkit/react-native/headless";

import { colors, radii, spacing, typography } from "@/constants/theme";
import type { ChatMessage } from "@/hooks/useChat";
import { readShowDishesReason } from "@/lib/toolCalls";

type MessageBubbleProps = {
  message: ChatMessage;
};

// useRenderTool (useShowDishesTool, called once elsewhere) only registers a
// renderer — it doesn't render anything on its own outside CopilotKit's own
// <CopilotChat>. Since this app has a custom message list, useRenderToolCall
// is what actually invokes the registered renderer for a given tool call,
// at the point in the tree where it should appear.
export function MessageBubble({ message }: MessageBubbleProps) {
  const renderToolCall = useRenderToolCall();

  if (message.role !== "user" && message.role !== "assistant") return null;

  // user content can be a ContentPart[] (images, etc.) per the AG-UI schema,
  // even though this app only ever sends plain text — narrow before render.
  const content = typeof message.content === "string" ? message.content : null;

  if (message.role === "user") {
    if (!content) return null;
    return (
      <View style={styles.userRow}>
        <View style={styles.userBubble}>
          <Text style={styles.userText}>{content}</Text>
        </View>
      </View>
    );
  }

  const toolCalls = message.toolCalls ?? [];
  if (!content && toolCalls.length === 0) return null;

  // The model routinely emits no text at all when it calls a tool. showDishes'
  // own `reason` is already the short, dish-name-free line the prompt's hard
  // rule asks for, so it stands in rather than leaving the turn silent.
  const displayText = content ?? readShowDishesReason(toolCalls);

  // No bubble for the agent — text sits directly on the canvas.
  //
  // Tool calls render into a Fragment, never a wrapper View: backend tools
  // (getDishDetails, updateProfile) have no registered renderer, so
  // renderToolCall returns null for them — a wrapper would leave an empty
  // View that still takes a slot in this column's `gap`, opening a blank
  // band under the cards.
  return (
    <View style={styles.agentColumn}>
      {displayText ? <Text style={styles.agentText}>{displayText}</Text> : null}
      {toolCalls.map((toolCall) => (
        <Fragment key={toolCall.id}>{renderToolCall({ toolCall })}</Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: {
    alignItems: "flex-end",
  },
  userBubble: {
    backgroundColor: colors.surface2,
    borderRadius: radii.lg,
    maxWidth: "80%",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  userText: {
    ...typography.bodyMd,
    color: colors.ink,
  },
  agentColumn: {
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  agentText: {
    ...typography.bodyMd,
    color: colors.ink,
  },
});
