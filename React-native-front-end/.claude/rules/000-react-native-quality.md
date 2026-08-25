# 000 — React Native code quality

Read this before any other mobile spec. `005`–`008` assume these conventions; they don't repeat them.

## Goal

Keep the Expo app small, predictable, and easy to extend. This is a portfolio demo, not a production app — optimise for clarity over abstraction, but never for shortcuts that make the next spec harder.

## File layout

```
React-native-front-end/
  index.js                  polyfills — first file Metro loads
  src/
    app/                    expo-router screens only — routing + composition, no business logic
    components/             presentational UI (DishCard, MessageBubble, …)
    components/ui/          primitives (Button, Chip, Spinner, …)
    hooks/                  useRenderTool / useFrontendTool registrations
    lib/                    pure functions (deviceId, api, menu lookup, formatters)
    constants/              theme tokens from DESIGN.md, API URLs, allergen lists
    data/                   menu.json copy (read-only, same file as Mastra-agent)
```

- **Screens compose, they don't compute.** A screen wires hooks and passes props; logic lives in `lib/` or a hook.
- **One registration per render tool** in `hooks/` — e.g. `useShowDishesTool.ts` exports a hook called once from the chat screen or layout.
- **Never duplicate types** that already exist in `@palate/shared`. Import schemas and infer props with `z.infer`.

## TypeScript

- `strict: true` — no exceptions.
- No `any`. Use `unknown` + narrowing at boundaries (fetch responses, AG-UI event payloads).
- Prefer `type` over `interface` for props — matches `packages/shared`.
- Zod-validate anything that crosses a network boundary before use, even when the server already validated it.

## Imports

```ts
// ✓ headless only
import { CopilotKitProvider, useCopilotChat } from "@copilotkit/react-native/headless";

// ✗ never — pulls expo-document-picker, breaks Metro
import { … } from "@copilotkit/react-native";
```

Shared package (add as a local file dependency when wiring the monorepo):

```ts
import { ShowDishesParamsSchema } from "@palate/shared/showDishes";
import type { Dish } from "@palate/shared/dish";
```

Path alias `@/` → `src/` — already in the Expo template; keep using it.

## Styling

- All colours, spacing, radii, and type sizes come from `constants/theme.ts`, which mirrors `DESIGN.md` tokens. No hardcoded hex in components.
- `StyleSheet.create` for every component. No inline style objects except truly one-off layout (e.g. a single `marginTop` override).
- No shadow, blur, or gradient — elevation is surface colour only, per the design system.
- Dark mode only for v1. Do not add a light theme or `useColorScheme` branching.

## Images

Use `expo-image`, not React Native's `Image`:

```tsx
import { Image } from "expo-image";

<Image source={{ uri: dish.image ?? undefined }} style={styles.photo} contentFit="cover" />
```

Provide a `surface-2` placeholder block when `image` is null — don't leave a broken icon.

## Lists and scrolling

- Chat message list: `FlatList` (or the list primitive CopilotKit's headless chat exposes) with `keyExtractor` on stable message IDs — never array index.
- Dish carousel (1–3 cards): horizontal `ScrollView` or `FlatList` — not a third-party carousel library for three items.
- Set `keyboardShouldPersistTaps="handled"` on any scroll view behind the composer.

## Performance

- `React.memo` on `DishCard` and other leaf components that re-render when unrelated messages stream in.
- Don't memo everything — screens and one-off wrappers stay plain functions.
- Look up dishes by ID in a `Map` built once at module load from `menu.json`, not `.find()` per render.
- Avoid anonymous functions in `FlatList` `renderItem` when the list is long; chat lists are short enough that this is a nice-to-have, not a blocker.

## Platform splits

Use file suffixes, not runtime `Platform.OS` branches for UI that diverges:

```
components/ui/spinner.tsx        → ActivityIndicator (iOS native spinner)
components/ui/spinner.android.tsx → twelve-spoke SVG (DESIGN.md requirement)
```

Keep `Platform.OS` checks for **network URLs and permissions only** (`lib/api.ts`, `app.json` cleartext).

## State and data flow

| Concern | Where |
|---|---|
| `deviceId` | Resolved once in root layout, passed via context or props |
| Profile | Server is source of truth — read via REST at launch, corrections via agent |
| Menu dishes | Static `menu.json` on device — never fetched at runtime |
| Chat messages | Owned by CopilotKit — don't mirror into a parallel Redux/Zustand store |
| Onboarding form | Local state across two screens until the single POST |

No global state library for v1.

## Error handling

- Network errors: user-facing copy + retry button. Never silent `catch {}`.
- Unknown dish ID in a render tool: skip that card, log in `__DEV__`, don't crash the chat.
- Missing `x-device-id`: assert in dev, fix the wiring — don't paper over it with a fallback ID.

## Accessibility

- Every tappable chip and button gets `accessibilityRole` and a label (`accessibilityLabel` or visible text).
- Composer `TextInput`: `accessibilityLabel="Message"`.
- Images: `accessibilityLabel={dish.name}` on dish photos.
- Touch targets ≥ 44 pt effective — chips are 40 pt with surrounding gap per `DESIGN.md`.

## Dependencies

Add packages only when a spec requires them. Prefer Expo SDK modules (`expo-secure-store`, `expo-image`, `expo-device`) over community alternatives.

Before adding a dependency, check it doesn't drag in native modules incompatible with Expo Go if that's your dev workflow — document in the spec if a dev build is required (HealthKit in `008` will).

## Linting

Run `npx expo lint` before considering a spec done. Fix warnings in files you touched; don't drive-by fix the template leftovers unless they're in your diff.

## Testing

No Jest suite for v1. "Done when" checklists in each spec are manual verification on emulator + one physical device. If you add a test, test `lib/` pure functions only — not CopilotKit integration.

## Git and commits

Conventional commits. One spec per PR when possible so review maps to a single `Done when` block.

## Out of scope

- Redux, Zustand, TanStack Query, React Context for anything beyond `deviceId`/theme.
- Storybook, Chromatic, visual regression.
- i18n framework — the agent mirrors language; UI chrome stays English.
- Custom native modules beyond what Expo config plugins provide.
