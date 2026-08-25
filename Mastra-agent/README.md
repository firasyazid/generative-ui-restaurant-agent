# Palate — agent

A Node server exposing one HTTP endpoint. Inside: a Mastra agent that recommends dishes from a static menu, and a `CopilotRuntime` that translates it into AG-UI events for the Expo client.

The runtime is an adapter, nothing more. All intelligence lives in the Mastra agent, which knows nothing about CopilotKit and stays testable from a terminal. See the [root README](../README.md) for the project as a whole.

## Setup

```bash
cp .env.example .env      # then fill in OPENAI_API_KEY
```

## Run

```bash
npm run dev   --workspace=Mastra-agent -- "something light please"   # headless, one shot
npm run dev   --workspace=Mastra-agent                               # headless, interactive
npm start     --workspace=Mastra-agent                               # HTTP server on :8200
npm test      --workspace=Mastra-agent                               # allergen + index tests
npm run check --workspace=Mastra-agent                               # tsc --noEmit
```

**Iterate headlessly.** Don't touch the runtime or the client until terminal output is genuinely good — if the model hallucinates a dish here, no amount of UI fixes it later.

## Endpoints

```
POST /api/copilotkit/agent/palate/run   AG-UI event stream (the chat)
GET  /api/copilotkit/info               runtime handshake
GET  /profile/:deviceId                 the profile row, 404 if absent
POST /profile/:deviceId                 upsert { name, allergens, diet }, sets completed = 1
DELETE /profile/:deviceId               delete the profile and its conversation thread
```

Every AG-UI request needs an `x-device-id` header — `readDeviceId()` throws without it and there is no default.

The profile endpoints exist because the mobile client needs a plain request/response *before* it ever calls the agent (onboarding decides which screen mounts). They reuse `profile.ts`'s existing helpers and the `updateProfile` tool's zod schema — no separate logic. Everything else goes through AG-UI.

## Data

**The menu is a static JSON file.** No database, no ORM, no migrations. Don't add one.

`palate.db` (LibSQL, gitignored) holds exactly two things: the `profiles` table and Mastra's memory. One file, no server.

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

There is deliberately **no `goal` column**. Intent comes from the user's message, not stored settings.

## The system prompt

Assembled in `prompt.ts`. `instructions` takes a **function**, not a string — it's built per request from runtime context.

Order is load-bearing. Static first, dynamic last, so provider prefix caching survives:

```
1. Role + tone          static
2. MENU INDEX           static per profile, cached
3. Hard rules           static
4. Intent guidance      static
5. USER line            dynamic — name, allergens, diet
```

### Rules the model fights hardest

- **Always call `showDishes`; never list dishes as prose or markdown.** Repeat it, and include a one-shot example.
- **`showDishes` ends the turn.** One short line of text, before the call, never after.
- **Mirror the language of the user's most recent message** — and that applies to the `reason` argument too, since `reason` is displayed to the user as the line above the cards. An English question must never produce a French `reason`.

## The turn loop

One user message triggers multiple model calls. Mastra runs this loop; don't hand-roll it.

```
model call 1  → sees index, emits getDishDetails
   server runs the tool, appends the result
model call 2  → emits showDishes
   render tool → stopWhen ends the turn
```

Latency is model calls, not tools. `getDishDetails` is a JSON filter costing microseconds, but it forces a second model call. The index exists to keep this at two calls instead of four.

`stopWhen` is not optional. `showDishes` has no `execute`, so the loop never receives a tool result for it — without an explicit stop the framework re-prompts the model, which calls `showDishes` again, and the client renders the same carousel several times for one question.

Memory is capped at `lastMessages: 20`. Without a cap, long chats push the index toward the context limit.

## Non-goals

- A menu database, an ORM, migrations
- Vector search, embeddings, reranking
- Auth beyond `deviceId`
- Multi-restaurant
- MCP — the data source is in-process. MCP would be right if the menu came from a third-party POS.
