# CLAUDE.md

## Project

**Palate** — a restaurant menu agent for React Native, built on AG-UI. The user chats in natural language ("je viens de la salle, quelque chose de léger"), the agent reasons over the menu plus the user's profile and device signals, and responds with rendered dish cards inline in the chat — not text lists.

Side project, portfolio-facing. Optimised for a 45-second screen recording, not for scale.

## Stack

| Layer | Choice |
|---|---|
| Mobile | Expo (React Native), `@copilotkit/react-native/headless` |
| Server | Node + `@copilotkit/runtime` v2 |
| Agent | Mastra |
| Model | OpenAI direct (`gpt-5-nano`) |
| Data | `data/menu.json` — static, read-only. **No database.** |
| Protocol | AG-UI |

## Repo layout

```
apps/mobile/          Expo app
  app/                screens
  components/         DishCard, DishCarousel, MacroFit, ComboBuilder
  hooks/              useRenderTool registrations
apps/agent/
  data/menu.json      ~50 dishes, seeded by hand
  src/menuIndex.ts    builds + caches the index string
  src/tools/          getDishDetails, showDishes, (later) getWorkoutToday
  src/agent.ts        Mastra agent
  src/server.ts       CopilotRuntime HTTP endpoint
packages/shared/      zod schemas + TS types used by BOTH sides
```

`packages/shared` is load-bearing: the same zod schema types a tool's parameters on the server and the corresponding component's props on the client. Don't duplicate types across the two apps.

## Architecture — how one turn works

1. User types → `CopilotKitProvider` streams the message to the runtime.
2. Runtime invokes the Mastra agent.
3. Agent's system prompt already contains the **full menu index**, so it picks candidate dish IDs with zero tool calls.
4. Agent calls `getDishDetails(ids)` → full records (description, image) come back.
5. Agent calls `showDishes(ids, reason)` — a **render tool with no server handler**.
6. AG-UI streams that tool call to the phone.
7. `useRenderTool` fires → `DishCarousel` mounts inline in the chat.

## The three kinds of tools

Getting this distinction right is the whole architecture.

- **Backend tools** run on the server, return **data into the model's context**. (`getDishDetails`)
- **Render tools** have no handler at all. They exist only to be transmitted, and return **a React component into the UI**. The model never sees a result. (`showDishes`, `showMacroFit`, `showCombo`)
- **Frontend tools** run **on the device**, return data back into the model's context mid-turn. (`getWorkoutToday`)

## Menu index — the retrieval strategy

There is **no vector search and no RAG**. This is deliberate and should stay that way.

The corpus is ~50 dishes. It fits in context, so the model *is* the retriever. Embedding search would be a worse version of a capability already present in the prompt.

`menuIndex.ts` reads `menu.json` once at startup, builds a pipe-delimited table, and caches it in memory:

```
d02|Grilled sea bass|main|32|340cal|38g|fish
d17|Chorba frik|soup|8|210cal|12g|gluten
d33|Zaalouk|starter|6|180cal|4g|-
```

Fields: `id | name | category | price | calories | protein | allergens`. ~15 tokens per dish, ~800 total.

**Never put `description` or `image` in the index.** Those are fetched per-dish by `getDishDetails` and go straight into the card. Descriptions across 50 dishes would triple the prompt for content the model discards 47/50 of.

Rebuild the cache only when `menu.json` changes. Never per-request.

**Where this design breaks:** past ~150–200 dishes, or multi-restaurant. Then drop the index and move to retrieval with filters. Document that limit in the README — knowing where a design breaks matters more than the design.

## System prompt structure

Order is load-bearing for prompt caching: **static content first, per-user content last.** Providers cache on prefix match.

```
1. Role + tone          (static)
2. MENU INDEX           (static, cached)
3. Hard rules           (static)
4. Reasoning guidance   (static)
5. USER profile line    (dynamic — allergens, diet, budget)
```

`instructions` in Mastra takes a function, not a string. Build the prompt there, pulling the profile from runtime context.

### Hard rules the prompt must enforce

- Never suggest a dish whose allergens intersect the user's.
- Never invent a dish. Only IDs in the index exist.
- **When suggesting dishes, always call `showDishes`. Never list dishes as markdown or prose.** This is the rule the model will fight hardest — repeat it, and include a one-shot example.
- Reply in the user's language (fr / ar / en). Mirror what they wrote.

### Reasoning guidance

- post-workout → prioritise protein ≥ 25g, moderate calories
- "light" → judge on calories, not price
- budget unstated → don't assume; ask or ignore
- time-constrained → prefer dishes tagged `fast`

## Safety: allergens never depend on the model

The prompt rule is not the safeguard — it's the *first* safeguard. `getDishDetails` must verify returned dishes against the user's allergen list in code and flag violations. The model's judgment is a convenience layer; the code check is the guarantee.

Same principle applies anywhere a constraint is a hard constraint rather than a preference.

## Generative UI components

Register each as a render tool. Zod params should be **exactly** the component's props — nothing more.

| Tool | Component | Purpose |
|---|---|---|
| `showDishes` | `DishCarousel` | 1–3 dishes with photo, price, macro chips, one-line "why this" |
| `showMacroFit` | `MacroFit` | bar showing how a dish covers the protein gap from today's workout |
| `showCombo` | `ComboBuilder` | main + side + drink, swappable |

**Pass IDs, not objects.** The component looks the dish up locally. If the model re-types prices and image URLs into tool args, it will eventually invent one.

**Design the component first, then write the tool schema to match.**

Use `status` from `useRenderTool` to show skeletons while args stream in; render the real card on `ToolCallStatus.Complete`.

## React Native gotchas

- `index.js` line 1 must be `import "react-native-get-random-values"`, then `import "@copilotkit/react-native/polyfills"`. Whichever implementation claims `crypto.getRandomValues` first wins permanently — get the secure one there first.
- Import from `@copilotkit/react-native/headless`, **not** the root barrel. The root drags in the attachment picker and Metro will fail the build on `expo-document-picker`, a package we never install.
- Runtime URL branches on platform: Android emulator `10.0.2.2`, iOS sim `localhost`.
- Physical devices block plaintext HTTP — cleartext exception in `app.json`, or tunnel.

## Build order

Each step must leave something runnable. Do not build the whole server before the app exists.

1. `menu.json` seeded — ~50 dishes, **real photos, plausible macros**
2. Mastra agent headless — test from a terminal until recommendations are actually good
3. Wrap in `CopilotRuntime`, verify with curl
4. Expo app + provider + basic chat screen — get a streamed "hello" on a real phone early
5. `useRenderTool` + `DishCard` — this is where it starts looking like a product
6. Profile onboarding (allergens, goal)
7. Cart as AG-UI shared state
8. `getWorkoutToday` frontend tool — HealthKit / Google Fit

Steps 1–4 are plumbing nobody sees. Steps 5–8 are the demo.

## Non-goals

Do not build these. They add scope without adding signal.

- Auth beyond a device ID
- Payments — a fake "Order placed" screen is fine
- Multi-restaurant
- A database
- Vector search / embeddings
- An admin panel for the menu
- Web version

## Conventions

- TypeScript everywhere. No `any` in tool schemas.
- Zod for every tool's parameters, shared from `packages/shared`.
- Model keys server-side only. Never in the Expo bundle.
- Prices in USD, integers.
- Dish IDs are `dNN`, stable, never reused.
- Commit messages: conventional commits.

## Deliverable

A 45-second screen recording at the top of the README. Most people will never clone the repo.

Stretch, high value for the effort: an eval suite — 40–60 golden scenarios with assertions (zero allergen violations = hard fail, protein floor respected, budget respected), running in CI. A side project with an eval gate is rare.
