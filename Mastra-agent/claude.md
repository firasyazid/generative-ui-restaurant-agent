# CLAUDE.md — `apps/agent`

Scoped to the agent package. Root `CLAUDE.md` covers the project as a whole; this file governs everything under `apps/agent/`.

## What this package is

A Node server exposing one HTTP endpoint. Inside it: a Mastra agent that recommends dishes from a static menu, and a `CopilotRuntime` that translates that agent into AG-UI events for the Expo client.

The runtime is an adapter, nothing more. All intelligence lives in the Mastra agent, which knows nothing about CopilotKit and must stay testable headlessly from a terminal.

## Layout

```
data/menu.json          ~50 dishes, read-only, hand-seeded
src/menuIndex.ts        builds the per-user filtered index string
src/profile.ts          LibSQL read/write for profiles
src/prompt.ts           assembles the system prompt
src/agent.ts            the Mastra agent
src/server.ts           CopilotRuntime endpoint
src/tools/
  getDishDetails.ts     backend
  updateProfile.ts      backend
  showDishes.ts         render
  askAllergens.ts       render
  askDiet.ts            render
palate.db               LibSQL — profiles + Mastra memory
```

## Data

**Menu is a static JSON file. There is no menu database.** Do not add one, do not add an ORM, do not add pgvector.

```json
{
  "id": "d02",
  "name": "Grilled sea bass",
  "category": "main",
  "price": 32,
  "calories": 340,
  "protein": 38,
  "allergens": ["fish"],
  "tags": ["grilled", "light", "seafood"],
  "description": "Whole sea bass grilled over charcoal, with chermoula.",
  "image": "https://..."
}
```

`description` and `image` are **never** in the prompt. They are fetched by `getDishDetails` and passed to the card.

**LibSQL** (`palate.db`) holds two things: the `profiles` table and Mastra's memory. One file, no server.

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

There is **no `goal` column.** Intent comes from the user's message, not from stored settings. Do not reintroduce it.

## Retrieval — there is none

No vector search, no embeddings, no RAG. The corpus is ~50 dishes; it fits in context, so the model _is_ the retriever. Embedding search would be a worse version of a capability already in the prompt.

`menuIndex.ts` builds a pipe-delimited table, one line per dish:

```
d02|Grilled sea bass|main|32|340cal|38g|fish
d17|Chorba frik|soup|8|210cal|12g|gluten
```

Fields: `id | name | category | price | calories | protein | allergens`. ~15 tokens each, ~800 total.

**The index is built per user, with unsafe dishes removed before the model ever sees them:**

```ts
const safe = dishes.filter(
  (d) =>
    !d.allergens.some((a) => profile.allergens.includes(a)) &&
    dietOk(d, profile.diet),
);
```

This is the primary allergen safeguard. The model cannot recommend what is not in its context. Cache by allergen+diet combination, not per request.

**Where this design breaks:** past ~150–200 dishes. Then drop the index and move to filtered retrieval. Note the limit in the README.

## System prompt

Assembled in `prompt.ts`. `instructions` in Mastra takes a **function**, not a string — build it per request from runtime context.

Order is load-bearing. Static first, dynamic last, so prefix caching survives:

```
1. Role + tone
2. MENU INDEX (filtered)
3. Hard rules
4. Intent guidance
5. USER line (name, allergens, diet)
```

### Hard rules

- Never invent a dish. Only IDs in the index exist.
- **When suggesting dishes, always call `showDishes`. Never list dishes as markdown, bullets, or prose.** This is the rule the model fights hardest. Repeat it and include a one-shot example in the prompt.
- Reply in the user's language — French, Arabic (incl. Tunisian derja), or English. Mirror what they wrote.
- Suggest 1–3 dishes. Never dump the menu.
- Never claim a dish is safe in absolute terms. Phrase as "based on the listed ingredients."

### Intent guidance

Read intent from the **message**, not from stored settings.

- mentions gym / workout / training → prioritise protein ≥25g, moderate calories
- "light" / "léger" / "خفيف" → judge on calories, not price
- "healthy" → lower calories _and_ lower fat, not just one
- in a hurry → prefer dishes tagged `fast`
- **no signal → recommend what is genuinely good. Do not optimise anything.**

That last line matters. Most messages have no health angle. "J'ai faim, qu'est-ce qui est bon ?" should get a great dish, not a macro analysis.

## Tools

Three kinds. The distinction is the architecture — do not blur it.

**Backend** — run on the server, return data into the model's context, **continue the loop.**

- `getDishDetails({ ids: string[] })` → full records. Must assert every returned dish is safe for the profile and throw if not. This should never fire; if it does, layer 1 has a bug.
- `updateProfile({ allergens?, diet?, name? })` → writes LibSQL. Used by onboarding _and_ by mid-conversation corrections ("actually I'm allergic to nuts"). One tool, both paths.

**Render** — no handler at all. They exist only to be transmitted, and **exit the loop.** The model never sees a result.

- `showDishes({ ids: string[], reason: string })`
- `askAllergens({})`
- `askDiet({})`

**Frontend** — run on the device, return data into the model's context. v2.

- `getWorkoutToday()` → HealthKit / Google Fit

### Tool rules

- Zod for every parameter set, imported from `packages/shared`. No `any`.
- **Pass IDs, not objects.** If the model re-types prices or image URLs into tool args, it will eventually invent one.
- Params must match the component's props exactly — nothing extra.
- Keep `getDishDetails` to ≤5 ids per call.

## Onboarding is conversational

There are no onboarding screens. The agent asks in the chat and renders tappable chips via render tools.

Two questions only — allergens, diet. Nothing else. No age, no budget, no goal.

```
if (!profile.completed) → agent opens with the allergen question
else                    → agent greets by name and gets on with it
```

Gate on `profile.completed` so nobody is interviewed twice. After `askDiet` resolves, set `completed = 1`.

## The turn loop

One user message triggers **multiple model calls**. Mastra runs this loop; do not hand-roll it.

```
model call 1  → sees index, emits getDishDetails
  (server runs the tool, appends result)
model call 2  → sees dish records, emits text + showDishes
  (render tool → no result → loop exits)
```

Latency is model calls, not tools. `getDishDetails` is a JSON filter and costs microseconds, but it forces a second model call — roughly 1.5–2s. The index exists to keep this at two calls instead of four.

Cap Mastra memory at `lastMessages: 20`. Without a cap, long chats push the index toward the context limit.

## Testing

The agent must run headless. Keep a `src/dev.ts` that invokes it from the terminal with a fixed `deviceId`, so recommendation quality can be iterated without the phone in the loop.

Do not move on to the runtime or the client until terminal output is actually good. If the model hallucinates a dish name here, no amount of UI fixes it later.

## Non-goals

- A menu database, an ORM, migrations
- Vector search, embeddings, reranking
- Auth beyond `deviceId`
- Multi-restaurant
- MCP — the data source is in-process; MCP would be right if the menu came from a third-party POS
- Streaming custom event types beyond what AG-UI already provides

## Conventions

- TypeScript, strict. No `any` in tool schemas.
- Model keys server-side only, from `.env`. Never referenced in `apps/mobile`.
- Prices in USD, integers.
- Dish IDs are `dNN`, stable, never reused.
- All model calls go through OpenRouter, cheap tier. This task does not need a frontier model — say so in the README.
