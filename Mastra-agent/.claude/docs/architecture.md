# Architecture

Read on demand. Not loaded every session.

## Shape

```
Expo app  →  Node server  →  OpenRouter
  │             │
  │             ├── @copilotkit/runtime   (adapter: HTTP ↔ AG-UI events)
  │             ├── Mastra agent          (all the intelligence)
  │             ├── data/menu.json        (static)
  │             └── palate.db             (LibSQL: profiles + memory)
  │
  └── @copilotkit/react-native/headless
```

The runtime is an adapter and nothing more. Mastra knows nothing about CopilotKit — it speaks AG-UI because that's an open protocol. Swapping Mastra for LangGraph would not change a line of client code.

## One turn = multiple model calls

The model cannot pause to look something up. Requesting a tool *ends its response*. Mastra runs the loop: call the model, execute any requested tool, append the result, call again — until the model responds without requesting a tool.

```
model call 1   sees the index → emits getDishDetails(["d02","d17"])
   server runs the tool, appends the result to the message list
model call 2   sees the dish records → emits text + showDishes
   render tool returns nothing → loop exits
```

**Backend tools continue the loop. Render tools exit it.** That is the whole architectural distinction.

Latency is model calls, not tools. `getDishDetails` is a JSON filter costing microseconds, but it forces a second model call — roughly 1.5–2s. The menu index exists to keep this at two calls instead of four.

Possible optimisation, worth measuring: put descriptions in the index and let the model emit `showDishes` in one call. Trades ~1,500 prompt tokens for ~2s of latency.

## Why no vector search

The corpus is ~50 dishes. It fits in context, so the model *is* the retriever — and a language model reading 50 dish names picks the right one for "something warm and comforting" better than cosine similarity does.

Semantic search earns its place when the model can't see the candidates. That isn't this problem.

**Where the design breaks:** ~150–200 dishes, or multi-restaurant. Then drop the index and move to filtered retrieval. Say so in the README — knowing where a design breaks is worth more than the design.

## Constraints vs preferences

**Filter on things that could hurt someone. Guide on things that are just preference.**

| | Handling |
|---|---|
| Allergens | Removed from the index before the model sees it, + code assert in `getDishDetails` |
| Diet | Removed from the index |
| Budget | Prompt guidance only — never hide an expensive dish |
| Intent | Read from the message, not from stored settings |

Budget is deliberately not a filter. Hiding a $45 dish from someone who set a $20 budget is presumptuous, and if they ask "what's your best fish?" they should see it.

Allergies are medical. The agent works from a hand-typed data file, so it never states a dish is safe in absolute terms — it says "based on the listed ingredients," and the UI carries a line telling users to confirm with the restaurant.

## Onboarding is conversational

No onboarding screens. The agent asks in the chat and renders tappable chips through render tools — same mechanism as `DishCard`, different shape.

Two questions: allergens, diet. Gate on `profile.completed`.

This means mid-conversation corrections ("actually I'm allergic to nuts") hit the exact same `updateProfile` tool as onboarding. One code path, not two.

## State lifetimes

| | Where | Survives |
|---|---|---|
| Profile | `profiles` table | Until changed |
| Conversation | Mastra memory | Per thread |
| Cart / session context | AG-UI shared state | Current session |

`threadId = deviceId` for v1. One thread per user. A thread list is a screen that buys nothing in the demo.
