---
paths:
  - "apps/agent/**/*.ts"
  - "apps/agent/**/*.json"
---

# Agent rules

Deep context: `docs/architecture.md`. Read it before structural changes.

## Data

- Menu is `data/menu.json`, static and read-only. **No database, no ORM, no migrations for the menu.**
- `description` and `image` never enter the prompt. `getDishDetails` fetches them; they go straight to the card.
- Profiles and Mastra memory live in LibSQL at `palate.db`.
- No `goal` column. Intent comes from the user's message. Do not add one.

## Retrieval

There is none. ~50 dishes fit in context, so the model is the retriever. **No embeddings, no vector search, no reranking, no RAG.**

`menuIndex.ts` builds one pipe-delimited line per dish: `id|name|category|price|calories|protein|allergens`.

The index is built **per user with unsafe dishes already removed**. This is the primary allergen safeguard — the model cannot recommend what it cannot see. Cache by allergen+diet combination, never per request.

## Prompt

- `instructions` is a **function**, not a string. Built per request in `prompt.ts`.
- Order is load-bearing for prefix caching: role → menu index → rules → intent guidance → user line. Static first, dynamic last.
- The rule the model breaks most: *always call `showDishes`, never list dishes as prose or markdown*. Keep the one-shot example in the prompt.

## Tools

Three kinds. Do not blur them.

- **Backend** (`getDishDetails`, `updateProfile`) — run on the server, return data to the model, continue the loop.
- **Render** (`showDishes`, `askAllergens`, `askDiet`) — **no handler at all.** They exit the loop. Never add a handler to one.
- **Frontend** (`getWorkoutToday`) — runs on device. v2, not yet.

Rules:
- Zod params from `packages/shared`. No `any`.
- Pass IDs, never dish objects. The model must not retype prices or URLs.
- Params match the component's props exactly, nothing extra.
- `getDishDetails` asserts every returned dish is safe for the profile and throws if not. This should never fire.

## Testing

`src/dev.ts` runs the agent headless from the terminal with a fixed deviceId. Recommendation quality is iterated there, not through the phone. Do not touch the runtime or client until terminal output is good.

## Non-goals

Menu database · embeddings · auth beyond deviceId · multi-restaurant · MCP (data source is in-process) · custom AG-UI event types
