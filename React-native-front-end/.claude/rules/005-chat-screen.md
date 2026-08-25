# 005 — Chat screen

**Build order: 2 of 4** (`007` → `005` → `006` → `008`). Build after `007-onboarding-screens.md` — this screen assumes a completed profile and a resolved `deviceId` already exist. Build before `006-dish-cards.md` — get a streamed "hello" working before teaching the screen to render tool calls.

Follow `000-react-native-quality.md` for file layout, styling, and TypeScript conventions.

## Goal

The provider, the composer, the message list, and live streaming against the real `Mastra-agent` server. No render tools yet — a `showDishes` call arriving mid-stream should not crash the screen, but rendering it as a card is `006`'s job, not this one's.

## Polyfills — `index.js`

Order is load-bearing, not stylistic:

```js
import "react-native-get-random-values";
import "@copilotkit/react-native/polyfills";
```

Whichever implementation claims `crypto.getRandomValues` first wins **permanently** for the life of the process. `react-native-get-random-values` must load first or `deviceId` generation (`007`) and anything else expecting a real CSPRNG silently gets a worse one.

## Imports

```ts
import { CopilotKitProvider, useCopilotChat } from "@copilotkit/react-native/headless";
```

**Never** import from the package root (`@copilotkit/react-native`). The root barrel pulls in the attachment picker, which depends on `expo-document-picker` — a package this project doesn't install. That import alone fails the Metro build.

## Runtime URL

The server (`Mastra-agent`) has no fixed address the client can hardcode — branch on platform:

```ts
const RUNTIME_URL =
  Platform.OS === "android" && !Device.isDevice
    ? "http://10.0.2.2:8200/api/copilotkit"
    : "http://localhost:8200/api/copilotkit"; // iOS simulator, web
```

A **physical device** can reach neither `10.0.2.2` nor `localhost` — it needs the dev machine's LAN IP, or a tunnel (`expo start --tunnel`). Physical devices also block plaintext HTTP by default; either add a cleartext exception for the dev host in `app.json` or tunnel through HTTPS. Don't discover this the first time someone tests on a real phone.

## Provider setup

```tsx
<CopilotKitProvider
  runtimeUrl={RUNTIME_URL}
  headers={{ "x-device-id": deviceId }}
>
  <ChatScreen />
</CopilotKitProvider>
```

`deviceId` comes from `007`'s `getDeviceId()`, resolved once at the root layout level (the same resolution that decided onboarding-vs-chat) and threaded down — don't re-read `SecureStore` per render.

Every request needs `x-device-id` — the server's `readDeviceId()` throws without it, and there is no default. If the header is ever missing, that's a wiring bug in this screen, not a server issue.

## Screen

`chat-composer` and message rendering per `DESIGN.md`:
- **`message-agent`** — no bubble, text sits directly on canvas.
- **`message-user`** — `surface-2` bubble, right-aligned, 80% max width.
- Composer: `rounded.input` 22px, grows to 132px then scrolls, `send-button` (36px circle) to its right, disabled state when the input is empty or a response is streaming.

Streaming text renders incrementally as `TEXT_MESSAGE_CONTENT` deltas arrive — don't wait for `TEXT_MESSAGE_END` to paint anything. This is the actual point of the AG-UI stream; buffering the whole message defeats it.

Respect the hard rule from the agent's own prompt (`Mastra-agent/src/prompt.ts`): the agent's text is deliberately generic when it's about to show dishes ("Here's a good pick for that.") — that's not a bug in the copy, the cards (once `006` exists) carry the actual content.

## Loading / empty states

- First message of a session: empty state per `DESIGN.md` (`empty-state` — no card, centered `body-mid` copy).
- A turn in flight: composer disabled, no separate full-screen spinner — the streaming text itself is the loading indicator once it starts.
- A tool call arrives with no render-tool handler registered yet (i.e. before `006` exists): render nothing for it, don't crash, don't show raw JSON.

## File map

```
index.js                      polyfill order (load-bearing)
src/lib/api.ts                RUNTIME_URL helper
src/app/(chat)/index.tsx      chat screen
src/components/ChatComposer.tsx
src/components/MessageList.tsx  agent + user bubbles per DESIGN.md
```

## Out of scope

- Rendering `showDishes` (or any tool call) as UI — `006`.
- `getWorkoutToday` frontend tool — `008`.
- Conversation history persisted/restored across app restarts on the client. The server already keeps `lastMessages: 20` via Mastra memory (`004-runtime-server.md`), but the client isn't expected to rehydrate a thread on relaunch for v1 — every app open is presented as a fresh screen even though the server remembers.
- Multiple threads / conversation switching.
- Voice input, attachments, any composer feature beyond text.

## Done when

- [ ] `index.js` polyfill order is correct and `crypto.randomUUID()` (used by `007`) still works after `@copilotkit/react-native/polyfills` loads
- [ ] A message sent from the app reaches the real server and a reply streams back token-by-token, visibly incremental, not appearing all at once
- [ ] Works from an Android emulator, an iOS simulator, and least one physical device (proving the URL branching and cleartext/tunnel setup actually holds)
- [ ] Every request carries `x-device-id`; a request without it never leaves the app in a broken state that could reach the server missing the header
- [ ] A `showDishes` tool call arriving mid-conversation doesn't crash or freeze the screen, even though nothing renders it yet
- [ ] Composer disables while a response is streaming and re-enables after
- [ ] `npx expo lint` passes on all new files
