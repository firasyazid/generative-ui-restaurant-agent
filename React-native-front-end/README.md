# Palate — mobile app

Expo / React Native client. Onboarding, chat, and the generative dish cards.
See the [root README](../README.md) for the project as a whole.

## Run

```bash
npm start --workspace=React-native-front-end
```

The agent server must be running first (`npm start --workspace=Mastra-agent`).

**Physical devices** can reach neither `localhost` nor `10.0.2.2` — they're on their own network stack. Set your dev machine's LAN IP in [`src/lib/serverHost.ts`](src/lib/serverHost.ts):

```ts
const DEV_MACHINE_LAN_IP = "192.168.1.199";
```

Simulators and emulators work without changes. Android cleartext HTTP is already allowed in `app.json`.

## Layout

```
index.js              polyfills — first file Metro loads
src/app/              expo-router screens only: routing + composition
src/components/       presentational UI
src/components/ui/    primitives (Button, Chip, Spinner, TextInput)
src/hooks/            useChat, useShowDishesTool
src/lib/              pure functions (deviceId, api, menu, serverHost, toolCalls)
src/constants/        design tokens, allergen list
src/data/menu.json    bundled copy of the menu, read-only
```

Screens compose, they don't compute — logic lives in `lib/` or a hook.

## Things that will bite you

**Polyfill order in `index.js` is load-bearing.**

```js
import "react-native-get-random-values";
import "@copilotkit/react-native/polyfills";
```

Whichever implementation claims `crypto.getRandomValues` first wins permanently. Reverse these and device-ID generation silently gets a weaker RNG. Separately, `crypto.randomUUID` does **not** exist in React Native regardless of polyfills — use `expo-crypto`.

**Import from `@copilotkit/react-native/headless`, never the package root.** The root barrel pulls in the attachment picker, which depends on `expo-document-picker`, which this project doesn't install. That import alone fails the Metro build.

**`useRenderTool` registers a real, executable tool.** React Native's version wraps `useFrontendTool`, so a handler-less "render" tool still lands in the executable registry. Without `followUp: false` CopilotKit writes an empty tool result and recursively re-runs the agent — one question, four answers. See [`useShowDishesTool.tsx`](src/hooks/useShowDishesTool.tsx).

**The deps array on tool registration is required.** It behaves like `useEffect`'s. Omit it and the render closure re-registers on every re-render; streaming causes many per second, which tears the renderer down mid-stream.

**`@segment/analytics-node` is stubbed in Metro.** CopilotKit's optional telemetry drags in `jose`'s Node build (`require("node:buffer")`), which isn't bundleable for React Native. See `metro.config.js` — it uses `resolver.resolveRequest`, since `resolver.alias` doesn't exist in Metro.

**The chat list is a plain `ScrollView`, not a `FlatList`.** Dish cards mount as a fixed-height skeleton and then grow into full cards. `FlatList` caches each cell's position from its first layout pass, so a cell that grows afterwards leaves every later message at a stale offset — rendered, but invisible. The list is short enough that virtualization buys nothing.

## Checks

```bash
npx tsc --noEmit
npm run lint --workspace=React-native-front-end
```

There is no Jest suite. Verification is manual, on a simulator plus one physical device.
