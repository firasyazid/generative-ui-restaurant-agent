# 008 — Workout tool (frontend, v2)

**Build order: 4 of 4** (`007` → `005` → `006` → `008`). Build after `006-dish-cards.md`. This is v2 — the 45-second demo works without it. Ship when the core chat + dish cards loop is solid.

Follow `000-react-native-quality.md` for file layout, styling, and TypeScript conventions.

## Goal

`getWorkoutToday` runs on the device, reads today's workout from HealthKit (iOS) or Health Connect / Google Fit (Android), and returns structured data into the model mid-turn. The agent uses it for post-workout recommendations instead of guessing from chat text alone.

Pairs with the `showMacroFit` render tool (stubbed in `006`) — once workout protein gap is known, the agent can call `showMacroFit` to visualise how a dish closes it.

## Prerequisites

- `005` and `006` complete and stable.
- **Dev build required** — HealthKit and Health Connect are not available in Expo Go. Use `expo prebuild` + a development build, or EAS Build.
- User grants health permissions on first use. Handle denial gracefully — the tool returns an error object the model can read, not a thrown exception that kills the turn.

## Shared schema

Add to `packages/shared` before implementing either side:

```ts
// packages/shared/src/getWorkoutToday.ts
export const WorkoutSummarySchema = z.object({
  found: z.boolean(),
  type: z.string().nullable(),       // e.g. "strength", "running"
  durationMin: z.number().int().nullable(),
  activeCalories: z.number().int().nullable(),
  proteinGapG: z.number().int().nullable(), // target minus consumed, if known
});
export type WorkoutSummary = z.infer<typeof WorkoutSummarySchema>;
```

`proteinGapG` is computed on-device from workout intensity + duration (simple heuristic is fine — e.g. strength 30 min → gap 30 g). Document the formula in a code comment; the agent only sees the number.

```ts
// packages/shared/src/showMacroFit.ts
export const ShowMacroFitParamsSchema = z.object({
  dishId: z.string(),
  proteinGapG: z.number().int(),
  proteinInDishG: z.number().int(),
});
```

Server work (out of this spec's implementation, but required for end-to-end): register `getWorkoutToday` on the Mastra agent as a **frontend** tool declaration so the model knows to call it, and add `showMacroFit` as a render tool mirroring `showDishes`.

## Frontend tool registration

```ts
// src/hooks/useGetWorkoutTodayTool.ts
import { useFrontendTool } from "@copilotkit/react-native/headless";
import { WorkoutSummarySchema } from "@palate/shared/getWorkoutToday";
import { fetchTodayWorkout } from "@/lib/health";

export function useGetWorkoutTodayTool() {
  useFrontendTool({
    name: "getWorkoutToday",
    description: "Read today's workout from the device health store.",
    parameters: z.object({}), // no inputs — today is implicit
    handler: async () => {
      const summary = await fetchTodayWorkout();
      return WorkoutSummarySchema.parse(summary);
    },
  });
}
```

Call alongside `useShowDishesTool()` from the chat screen. Per `000`, handler logic lives in `lib/health.ts`, not inline in the hook.

## Health access — `lib/health.ts`

```
fetchTodayWorkout(): Promise<WorkoutSummary>
```

**iOS — HealthKit** via `react-native-health` or an Expo config plugin that exposes it. Read `HKWorkout` samples for the current calendar day. Map `workoutActivityType` to the `type` string.

**Android — Health Connect** (Google Fit is deprecated for new apps). Same shape — workouts completed today.

If permission is denied or no workout exists:

```ts
{ found: false, type: null, durationMin: null, activeCalories: null, proteinGapG: null }
```

Never throw from the handler — the model should say "I don't see a workout today" and fall back to message intent.

## Permissions UX

First call to `fetchTodayWorkout` when permission hasn't been asked:
1. Show a one-line in-app explanation (not a custom modal chain — a `Alert` or inline banner is enough for v2).
2. Request OS permission.
3. Proceed or return `found: false`.

Don't ask for health permission during onboarding (`007`) — it's unrelated to allergens and will spook users before they see value.

## `showMacroFit` render tool

Uncomment / implement the stub from `006`:

```ts
// src/hooks/useShowMacroFitTool.ts
useRenderTool({
  name: "showMacroFit",
  parameters: ShowMacroFitParamsSchema,
  render: ({ args, status }) => (
    <MacroFit
      dishId={args.dishId}
      proteinGapG={args.proteinGapG}
      proteinInDishG={args.proteinInDishG}
      status={status}
    />
  ),
});
```

### `MacroFit` component

- Look up dish name via `getDishById(args.dishId)` for a label only.
- Bar: total width = `proteinGapG`, filled portion = `min(proteinInDishG, proteinGapG)`.
- Filled segment: `{colors.protein}`. Remainder: `surface-2`.
- Caption: `"{proteinInDishG}g of your {proteinGapG}g gap"` in `numeric-sm`.
- Skeleton while streaming, same rules as `DishCard`.

## Agent behaviour (reference)

The server prompt already maps workout intent → protein ≥ 25 g. With this tool, the agent should:

1. User mentions post-workout / gym → call `getWorkoutToday` first.
2. If `found` → use `proteinGapG` to pick dishes, optionally call `showMacroFit` alongside `showDishes`.
3. If `!found` → fall back to intent guidance from the message, same as today.

No mobile changes needed for that logic beyond registering the tool — it's server prompt work.

## Platform config

**iOS `app.json` / `app.config.ts`:**

```json
"ios": {
  "infoPlist": {
    "NSHealthShareUsageDescription": "Palate reads today's workouts to suggest dishes that match your training."
  }
}
```

**Android:** Health Connect permissions in the manifest via the chosen library's config plugin.

## Out of scope

- Writing workouts to HealthKit — read only.
- Historical trends, weekly averages, or charts.
- Apple Watch companion app.
- Nutrition logging (MyFitnessPal integration, etc.).
- Automatic invocation on app open — the model calls the tool when context warrants it.
- Web platform — `fetchTodayWorkout` returns `found: false` on web; no polyfill.

## Done when

- [ ] `packages/shared` schemas exist and are imported on both server and client
- [ ] Server declares `getWorkoutToday` (frontend) and `showMacroFit` (render) so the model can call them
- [ ] `useGetWorkoutTodayTool` registered; a "just finished at the gym" message triggers the tool mid-turn
- [ ] With a recorded workout today, the agent recommends high-protein dishes and may show `MacroFit`
- [ ] With permission denied or no workout, the turn completes without crash and the agent recovers gracefully
- [ ] Tested on a **dev build** on at least one physical iOS device and one Android device
- [ ] `npx expo lint` passes on all new files
