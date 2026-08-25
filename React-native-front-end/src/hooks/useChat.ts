import { useCallback, useRef } from "react";
import * as Crypto from "expo-crypto";
import { UseAgentUpdate, useAgent, useCopilotKit } from "@copilotkit/react-native/headless";
import type { Message } from "@ag-ui/client";

export type ChatMessage = Message;

const UPDATES = [UseAgentUpdate.OnMessagesChanged, UseAgentUpdate.OnRunStatusChanged];

export function useChat(deviceId: string): {
  messages: ChatMessage[];
  isRunning: boolean;
  sendMessage: (text: string) => Promise<void>;
} {
  // Thread-scoped: pins this device's conversation to a stable threadId
  // (its own deviceId) instead of useAgent minting a fresh random one on
  // every remount. The server has no way to pin this itself — getLocalAgent
  // only takes resourceId; threadId always comes from the client's request.
  // A distinct local agentId (routed to the real "palate" runtime agent) is
  // required alongside threadId — see UseAgentThreadScopedProps.
  const { agent } = useAgent({
    agentId: "palate-device",
    runtimeAgentId: "palate",
    threadId: deviceId,
    updates: UPDATES,
  });
  const { copilotkit } = useCopilotKit();

  // ChatComposer's `disabled` prop only updates on the next render — a fast
  // double-tap on send can call sendMessage twice before isRunning catches
  // up. Two overlapping runs on the same agent instance corrupt its
  // run-tracking state (confirmed live: two messages landed 1ms apart and
  // only one garbled reply came back). A ref is synchronous, so this closes
  // the race a render-driven `disabled` check can't.
  const isSendingRef = useRef(false);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isSendingRef.current) return;
      isSendingRef.current = true;

      agent.addMessage({
        id: Crypto.randomUUID(),
        role: "user",
        content: trimmed,
      });
      try {
        // Goes through CopilotKitCore's own runner rather than calling
        // agent.runAgent() directly — it detaches/joins any still-active run
        // on this agent first, which is the other half of the race-condition
        // fix above, and it's also required for frontend tool execution
        // (getWorkoutToday, later) to actually loop back into the agent.
        await copilotkit.runAgent({ agent });
      } catch (error) {
        // CopilotKitProvider's onError already surfaces this to the UI —
        // this catch only exists so a run failure doesn't also show up as
        // an unhandled promise rejection in dev.
        if (__DEV__) console.error("runAgent failed:", error);
      } finally {
        isSendingRef.current = false;
      }
    },
    [agent, copilotkit],
  );

  return { messages: agent.messages, isRunning: agent.isRunning, sendMessage };
}
