import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { CopilotKitProvider } from "@copilotkit/react-native/headless";
import { SymbolView } from "expo-symbols";

import { ChatComposer } from "@/components/ChatComposer";
import { DishCarouselSkeleton } from "@/components/DishCarousel";
import { MessageBubble } from "@/components/MessageBubble";
import { Toast } from "@/components/Toast";
import { colors, spacing, typography } from "@/constants/theme";
import { useBootstrap } from "@/context/bootstrap";
import { useChat } from "@/hooks/useChat";
import { useShowDishesTool } from "@/hooks/useShowDishesTool";
import { deleteProfile } from "@/lib/api";
import { getServerBaseUrl } from "@/lib/serverHost";
import { hasShowDishesCall } from "@/lib/toolCalls";

export default function ChatScreen() {
  const { deviceId, name } = useBootstrap();
  const [error, setError] = useState<string | null>(null);

  // Routing (src/app/index.tsx) only sends the user here once bootstrap
  // status is "ready", which is only reachable once deviceId is resolved —
  // but that guarantee isn't visible to TypeScript, so guard anyway rather
  // than assert.
  if (!deviceId) return null;

  return (
    <CopilotKitProvider
      runtimeUrl={`${getServerBaseUrl()}/api/copilotkit`}
      headers={{ "x-device-id": deviceId }}
      onError={({ error, code }) => {
        if (__DEV__) console.error("CopilotKit error:", code, error);
        setError(error.message || "Something went wrong");
      }}
    >
      <ChatScreenContent
        deviceId={deviceId}
        name={name}
        error={error}
        onClearError={() => setError(null)}
        onError={setError}
      />
    </CopilotKitProvider>
  );
}

function ChatScreenContent({
  deviceId,
  name,
  error,
  onClearError,
  onError,
}: {
  deviceId: string;
  name: string | null;
  error: string | null;
  onClearError: () => void;
  onError: (message: string) => void;
}) {
  const router = useRouter();
  const { refresh } = useBootstrap();
  const { messages, isRunning, sendMessage } = useChat(deviceId);
  useShowDishesTool();
  const scrollRef = useRef<ScrollView>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const lastMessage = messages[messages.length - 1];
  const isAwaitingCards =
    isRunning && !hasShowDishesCall(lastMessage?.role === "assistant" ? lastMessage.toolCalls : undefined);

  // scrollToEnd, never scrollTo({ y: contentHeight }): `y` is the offset that
  // lands at the TOP of the viewport, so passing the content height scrolls a
  // whole viewport PAST the end into blank canvas. It looked fine while the
  // conversation was shorter than the screen (offset clamped to 0) and broke
  // from the second exchange on. scrollToEnd computes the offset natively.
  //
  // Fired twice on purpose: dish cards mount as a fixed-height skeleton and
  // then swap to full-height cards, so the content grows again after this
  // callback. The second pass re-pins once that layout has settled.
  // A dish message's height isn't final when onContentSizeChange fires — the
  // carousel is a nested horizontal ScrollView whose layout lands a frame or
  // more later — so one scroll here stops a card short of the real end. The
  // correction runs on a short delay and is also animated, so it glides the
  // remaining distance instead of snapping. Both target the end, so a later
  // call simply retargets an in-flight scroll rather than fighting it.
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollToBottom = useCallback(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 300);
  }, []);

  useEffect(() => () => (settleTimer.current ? clearTimeout(settleTimer.current) : undefined), []);

  const handleSend = useCallback(
    (text: string) => {
      onClearError();
      void sendMessage(text);
      // Don't wait on onContentSizeChange to notice the new bubble — pin to
      // the bottom on the next frame so sending feels immediate.
      requestAnimationFrame(scrollToBottom);
    },
    [sendMessage, onClearError, scrollToBottom],
  );

  const handleDelete = useCallback(() => {
    Alert.alert(
      "Delete your data?",
      "This removes your profile and conversation history from this restaurant. You'll go through onboarding again.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void (async () => {
              setIsDeleting(true);
              const result = await deleteProfile(deviceId);
              setIsDeleting(false);
              if (result.status === "error") {
                onError(result.message);
                return;
              }
              await refresh();
              router.replace("/onboarding/name");
            })();
          },
        },
      ],
    );
  }, [deviceId, onError, refresh, router]);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={handleDelete}
          disabled={isDeleting}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Delete my data"
          style={styles.deleteButton}
        >
          {isDeleting ? (
            <ActivityIndicator color={colors.bodyMid} size="small" />
          ) : (
            <SymbolView
              name="trash"
              size={18}
              weight="regular"
              tintColor={colors.bodyMid}
              fallback={<Text style={styles.deleteFallback}>Delete</Text>}
            />
          )}
        </Pressable>
      </View>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              Hello{name ? ` ${name}` : ""}, what do you want to eat today?
            </Text>
          </View>
        ) : (
          <ScrollView
            ref={scrollRef}
            style={styles.flex}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={scrollToBottom}
          >
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {/* Held until the showDishes call itself exists, at which point
                DishCarousel's own skeleton takes over in the card's final
                position. Gating on "no assistant message yet" instead left a
                gap — the model's text arrives before its tool call, so the
                skeleton vanished and reappeared before the cards landed. */}
            {isAwaitingCards ? <DishCarouselSkeleton /> : null}
          </ScrollView>
        )}

        {error ? <Toast message={error} /> : null}

        <View style={styles.composerRow}>
          <ChatComposer onSend={handleSend} disabled={isRunning} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  flex: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
  },
  deleteButton: {
    alignItems: "center",
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  deleteFallback: {
    ...typography.caption,
    color: colors.bodyMid,
  },
  list: {
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    // Deliberately larger than paddingTop: the last message should clear the
    // composer with room to spare rather than ending flush against it.
    paddingBottom: spacing.xxl,
  },
  composerRow: {
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  emptyState: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    ...typography.displayMd,
    color: colors.ink,
    textAlign: "center",
  },
});
