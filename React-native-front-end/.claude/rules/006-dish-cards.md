# 006 — Dish cards (render tools)

**Build order: 3 of 4** (`007` → `005` → `006` → `008`). Build after `005-chat-screen.md` — streaming chat must work before mounting generative UI inside it. Build before `008-workout-tool.md` — `showMacroFit` depends on workout data that `008` supplies; this spec delivers `showDishes` fully and stubs the hook site for `showMacroFit`.

Follow `000-react-native-quality.md` for file layout, styling, and TypeScript conventions.

## Goal

Register `showDishes` as a render tool and mount `DishCarousel` / `DishCard` inline in the chat when the agent calls it. This is the demo moment — food photos in the conversation, not a text list.

The agent's text stays generic ("Here's a good pick for that."); the cards carry names, prices, macros, and the one-line `reason`.

## Shared types

Already in `packages/shared`:

```ts
// @palate/shared/showDishes
{ ids: string[] (1–3), reason: string }

// @palate/shared/dish
Dish — full record including image, description, macros
```

The render tool's zod params **are** the component props — nothing extra. Don't add `dishes` objects to the schema; the model passes IDs only.

## Local menu

Copy `Mastra-agent/data/menu.json` → `src/data/menu.json`. Read-only, bundled at build time.

```ts
// src/lib/menu.ts
import menu from "@/data/menu.json";
import type { Dish } from "@palate/shared/dish";

const byId = new Map(menu.dishes.map((d) => [d.id, d]));

export function getDishById(id: string): Dish | undefined {
  return byId.get(id);
}
```

Never fetch menu data from the server. Never trust dish fields from tool-call args beyond `ids` and `reason`.

## Tool registration

```ts
// src/hooks/useShowDishesTool.ts
import { useRenderTool } from "@copilotkit/react-native/headless";
import { ShowDishesParamsSchema } from "@palate/shared/showDishes";
import { DishCarousel } from "@/components/DishCarousel";

export function useShowDishesTool() {
  useRenderTool({
    name: "showDishes",
    parameters: ShowDishesParamsSchema,
    render: ({ args, status }) => (
      <DishCarousel ids={args.ids} reason={args.reason} status={status} />
    ),
  });
}
```

Call `useShowDishesTool()` once inside the chat screen (or a `ChatTools` wrapper mounted by it). Per `000-react-native-quality.md`, one hook file per render tool.

## Streaming status

`useRenderTool` exposes a `status` while args stream in. Use it:

| Status | UI |
|---|---|
| Not complete | `skeleton` blocks per `DESIGN.md` — static `surface-2` rectangles, no shimmer |
| Complete | Real `DishCard`s |

Don't render partial cards with half a name — skeleton the whole carousel until `ids` and `reason` are fully present.

## Components

### `DishCard`

Props: `{ dish: Dish; reason: string }` — `reason` is shared across the carousel when the agent gives one reason for the set; if you need per-card reasons later, that's a schema change, not a v1 guess.

Layout per `DESIGN.md` `dish-card`:
1. Photo — 132 px full-bleed top, `rounded.md` clipped, `expo-image`
2. Dot-leader row — name (`body-md-strong`) left, price (`numeric`) right, dotted rule between
3. Macro row — protein in `protein` colour, calories in `body-mid`, both `numeric-sm`
4. Reason — one line, `caption`, `body` colour

`React.memo` this component.

### `DishCarousel`

Props: `{ ids: string[]; reason: string; status: ToolCallStatus }`.

- Resolve each ID through `getDishById`. Skip unknown IDs silently (`__DEV__` log).
- 1 card: full width minus gutter. 2–3 cards: horizontal scroll, each card ~85% of content width so the next card peeks.
- Cards gutter at 12 px (chat messages use 16 px — cards sit slightly wider per `DESIGN.md`).
- Mount animation: fade + 8 px rise, 200 ms, 60 ms stagger between cards. Respect `prefers-reduced-motion` → opacity only.

### Message list integration

Render tool output mounts **inline** where the tool call appears in the message stream — not in a fixed footer. Follow whatever slot CopilotKit's headless chat exposes for generative UI; don't build a parallel overlay.

Agent messages with a `showDishes` call typically have little or no text — that's correct. Don't duplicate the card content in a text bubble.

## `showMacroFit` — stub only in this spec

`008` adds the frontend tool and server registration. Here, only prepare the pattern:

```ts
// src/hooks/useShowMacroFitTool.ts — create the file, leave registration commented or no-op until 008
```

`showMacroFit` render params (to be added to `packages/shared` when `008` starts):

```ts
{ dishId: string; proteinGapG: number; proteinInDishG: number }
```

Component: `MacroFit` — horizontal bar, protein portion in `{colors.protein}`, remainder in `surface-2`. Out of scope to implement until `008` is active.

## `showCombo` — out of scope

Combo builder is a stretch feature. Do not implement in this spec. If the agent ever calls a tool with no registered handler, the chat must not crash — same rule as `005`.

## Out of scope

- Add-to-cart, quantity, or order flow.
- Tapping a card to open a detail sheet (nice later, not v1).
- Fetching or caching images beyond `expo-image`'s default disk cache.
- `showCombo` / `ComboBuilder`.
- Server-side changes — `showDishes` already exists on the agent with no handler.

## Done when

- [ ] `menu.json` is bundled locally; `getDishById("d02")` returns the same record the server has
- [ ] `useShowDishesTool` is registered; asking the agent for a recommendation triggers `showDishes` and mounts cards inline
- [ ] Cards match `DESIGN.md`: dot-leader row, mono price, protein in green, reason caption
- [ ] While args stream, skeleton blocks show; on complete, skeletons are replaced — no flash of empty cards
- [ ] An invalid dish ID in the tool call is skipped without crashing chat
- [ ] Agent text does not repeat dish names when cards are visible (verify against a post-workout or "something light" prompt)
- [ ] Works on Android and iOS with real images loading over the network
- [ ] `npx expo lint` passes on all new files
