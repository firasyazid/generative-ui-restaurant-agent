# 003 — Profile and onboarding

## Goal

Profiles persist in LibSQL. Onboarding happens on **two screens in the mobile app**, not in chat.

## Schema

```sql
CREATE TABLE profiles (
  device_id  TEXT PRIMARY KEY,
  name       TEXT,
  allergens  TEXT,      -- JSON array
  diet       TEXT,      -- none | vegetarian | vegan | halal
  completed  INTEGER DEFAULT 0,
  updated_at INTEGER
);
```

Same `palate.db` as Mastra memory. No `goal` column. Unchanged from before — this move is about who writes the row and when, not its shape.

## Client flow

On launch, the app reads `deviceId` from `expo-secure-store` (generates a UUID and stores it on first run — this is the device's permanent identity, not a per-session value) and calls `GET /profile/:deviceId`.

- 404, or `completed = 0` → onboarding stack
- `completed = 1` → straight to chat

**Screen 1 — name.** Single text input, Continue button. Used for the greeting only, never for recommendations or filtering.

**Screen 2 — allergies and diet.**
- Allergen chips, multi-select: `gluten, dairy, nuts, fish, shellfish, soy, sesame, egg, none`
- Diet, single-select: `no restriction, vegetarian, vegan, halal`
- Done button → `POST /profile/:deviceId` → navigate to chat, **replacing** the stack so back doesn't return to onboarding

## Server

```
GET  /profile/:deviceId   → the row, 404 if absent
POST /profile/:deviceId   → upsert { name, allergens, diet }, sets completed = 1
```

Both validated with the same zod schema the `updateProfile` tool already uses. Both reuse the existing `getProfile`/`updateProfile` helpers in `profile.ts` as-is. **No new DB code, no new schema, no new tools** — this is a second entry point into code that already exists.

## Mid-conversation corrections

`updateProfile({ name?, allergens?, diet? })` — backend tool, unchanged, stays exactly as it was. "Actually I'm allergic to nuts" mid-chat still calls it directly, writing to the same LibSQL row the onboarding screens write to.

**Two write paths, one source of truth.** The mobile screens write via the REST endpoints; live corrections write via the tool. Neither is authoritative over the other — whichever fires last wins, same as any other upsert. The next turn's menu index reflects whichever wrote most recently, since 001 rebuilds it per profile on every call.

## Removed

- `askAllergens` / `askDiet` render tools — onboarding no longer happens in chat, so nothing renders chips there anymore.
- The in-chat `completed` gate that made the agent open a fresh conversation with onboarding questions. The app now decides onboarding-vs-chat before the agent is ever called.

## Out of scope

Age, budget, goal. Auth beyond `deviceId`. Multiple threads. Editing the profile from a settings screen (corrections still go through chat).

## Done when

- [ ] Fresh `deviceId` → `GET /profile/:deviceId` returns 404 → app shows onboarding
- [ ] Completing both onboarding screens → `POST /profile/:deviceId` → `completed = 1` → app navigates to chat, and the back gesture/button does not return to onboarding
- [ ] Second launch with the same `deviceId` → `completed = 1` → app skips onboarding entirely, straight to chat
- [ ] A mid-conversation allergy correction via `updateProfile` still writes to the same row, and a subsequent `GET /profile/:deviceId` reflects it
- [ ] Newly-excluded dishes are gone from the menu index on the very next turn after a correction, whether the correction came from onboarding or from chat
- [ ] `POST /profile/:deviceId` with a body that fails the shared zod schema is rejected, not silently accepted
- [ ] `updateProfile` (and the `POST` endpoint) with a partial payload does not wipe fields it didn't touch
