# 007 — Onboarding screens

**Build order: 1 of 4** (`007` → `005` → `006` → `008`). Build this one first. Everything else assumes a `deviceId` already exists and a profile is already resolved — this spec is what produces both.

Follow `000-react-native-quality.md` for file layout, styling, and TypeScript conventions.

## Goal

Two native screens that replace the old in-chat onboarding. See `Mastra-agent/.claude/rules/003-profile-onboarding.md` for the server side (`GET`/`POST /profile/:deviceId`) this spec is the client half of.

## Device identity

```ts
// src/lib/deviceId.ts
import * as SecureStore from "expo-secure-store";

const KEY = "palate-device-id";

export async function getDeviceId(): Promise<string> {
  const existing = await SecureStore.getItemAsync(KEY);
  if (existing) return existing;

  const id = crypto.randomUUID();
  await SecureStore.setItemAsync(KEY, id);
  return id;
}
```

`crypto.randomUUID()` needs `react-native-get-random-values` loaded first — see `005-chat-screen.md`'s polyfill order, which must land in `index.js` regardless of which screen needs it first. This value is the device's permanent identity. Never regenerated once written; never sent anywhere except as the `x-device-id` header / URL param.

## Routing gate

The root layout (`src/app/_layout.tsx`) resolves onboarding status **before** rendering any screen, not the other way around:

```
on mount:
  deviceId = await getDeviceId()
  res = await fetch(`${API_URL}/profile/${deviceId}`)
  if res.status === 404 or (res.ok and !body.completed):
    → onboarding stack
  else:
    → chat
```

Show the app's loading state (the twelve-spoke spinner from `DESIGN.md`, 28px, full-screen) while this resolves — it's one network round trip, but it's synchronous with respect to which screen mounts, so there's no acceptable flash of the wrong screen.

A network failure here (server unreachable) is not the same as "not onboarded" — don't silently drop into onboarding on a fetch error. Show a retry state instead; see `Out of scope` for how far that goes for now.

## Screen 1 — name

Single text input, `Continue` button (`button-primary` from `DESIGN.md`). Disabled until the input is non-empty (trimmed). No validation beyond that — a name is a greeting string, not an identifier.

Holds the name in local navigation state (e.g. an onboarding context or route params) and passes it forward to Screen 2 — **does not POST yet**. Only one write happens, on Screen 2's Done, carrying all three fields together. This matches the server contract: `POST /profile/:deviceId` upserts `{ name, allergens, diet }` in one call and sets `completed = 1` — there's no partial-onboarding state to persist between screens.

## Screen 2 — allergies and diet

**Allergen chips** (`chip` / `chip-selected` from `DESIGN.md`), multi-select: `gluten, dairy, nuts, fish, shellfish, soy, sesame, egg, none`.

`none` is not just another chip — it's exclusive:
- Selecting `none` clears every other allergen selection.
- Selecting any specific allergen deselects `none`.

The POSTed `allergens` array never contains the literal string `"none"` — selecting it sends an empty array. This matches the server's `UpdateProfileParamsSchema`, which expects real allergen strings only.

**Diet chips**, single-select (radio group behavior, not toggle): `no restriction, vegetarian, vegan, halal`. Maps to the server's `diet` enum (`no restriction` → `"none"`).

**Done button** — disabled until a diet is selected. Allergens may legitimately be empty (`none` chosen), so allergen selection alone doesn't gate the button; diet is the required field because the server's diet enum has no "unset" state distinct from `"none"`.

On press:
```
POST /profile/:deviceId
Body: { name, allergens, diet }
→ on success: router.replace to the chat route (stack replacement — no back button returns to onboarding)
→ on failure: show a retry affordance inline, keep selections intact, do not navigate
```

## Out of scope

- Editing the profile from a settings screen later — corrections still go through chat (`updateProfile` tool), per `003-profile-onboarding.md`.
- Offline queueing of the onboarding POST. If the network is down, the user retries; nothing is cached to send later.
- Skip/guest mode. Onboarding is mandatory before chat — the routing gate has no bypass.
- Age, budget, goal fields — not collected anywhere, per the server spec's own out-of-scope list.

## File map

```
src/lib/deviceId.ts           getDeviceId()
src/lib/api.ts                API_URL, getProfile(), postProfile()
src/constants/allergens.ts    chip labels + server enum mapping
src/app/(onboarding)/name.tsx
src/app/(onboarding)/diet.tsx
src/app/_layout.tsx           routing gate
```

## Done when

- [ ] Fresh install, no stored `deviceId` → one is generated and persisted via `expo-secure-store`, survives app restart
- [ ] `GET /profile/:deviceId` 404 or `completed:false` → onboarding stack renders, not chat
- [ ] Screen 1 `Continue` stays disabled on an empty/whitespace-only name
- [ ] Tapping `none` after selecting specific allergens clears them, and vice versa
- [ ] Screen 2 `Done` stays disabled until a diet is chosen
- [ ] Completing both screens → single `POST /profile/:deviceId` with all three fields → navigates to chat with the stack replaced (back gesture does not return to onboarding)
- [ ] Second app launch with the same device → `completed:true` → chat renders directly, onboarding never mounts
- [ ] A failed POST (server down) keeps the user on Screen 2 with their selections intact, not silently dropped
- [ ] `npx expo lint` passes on all new files
