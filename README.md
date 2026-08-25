# Palate

A restaurant menu agent for mobile. You talk to it the way you'd talk to a waiter — *"je viens de la salle, quelque chose de léger"* — and it answers with **rendered dish cards inline in the conversation**, not a text list.

<!-- TODO: 45-second screen recording goes here. Most people will never clone the repo. -->

Built on [AG-UI](https://github.com/ag-ui-protocol/ag-ui) with [CopilotKit](https://copilotkit.ai) and [Mastra](https://mastra.ai). React Native (Expo) on the front, Node on the back.

---

## The interesting part

Most "AI chat" demos stream markdown. This one streams **UI**. The model doesn't describe a dish — it calls a tool, and a React Native component mounts inline in the message list with the photo, price, and macros.

That works because of one distinction the whole architecture rests on:

| Kind | Runs | Returns | Loop |
|---|---|---|---|
| **Backend tool** | Server | Data into the model's context | Continues |
| **Render tool** | Nowhere — it has no handler | A React component into the UI | **Ends** |
| **Frontend tool** | On the device | Data into the model's context | Continues |

`getDishDetails` is a backend tool. `showDishes` is a render tool: it has no `execute` at all. Its only purpose is to be transmitted. The model never sees a result, because the result *is* the card on your screen.

Two consequences worth knowing, both of which cost real debugging time:

- A render tool must explicitly **end the agent loop**. Without that, the framework never receives a tool result, re-prompts the model, and you get the same carousel four times for one question. See `stopWhen` in [`Mastra-agent/src/agent.ts`](Mastra-agent/src/agent.ts).
- On the client it must be registered with **`followUp: false`**. React Native's `useRenderTool` registers a genuinely executable tool, so without that flag CopilotKit writes an empty tool result and recursively re-runs the agent. See [`useShowDishesTool.tsx`](React-native-front-end/src/hooks/useShowDishesTool.tsx).

## How one turn works

```
you type  →  CopilotKitProvider streams the message to the runtime
          →  runtime invokes the Mastra agent
          →  system prompt already contains the full menu index,
             so the model picks candidate dish IDs with zero tool calls
          →  getDishDetails(ids)   — backend, returns full records
          →  showDishes(ids, reason) — render tool, no handler
          →  AG-UI streams that tool call to the phone
          →  useRenderToolCall fires → DishCarousel mounts inline
```

Two model calls per turn, not four. That's what the menu index buys.

## Retrieval: there isn't any

No vector search, no embeddings, no RAG. **This is deliberate.**

The corpus is 30 dishes. It fits in context, so the model *is* the retriever. Embedding search would be a worse version of a capability already present in the prompt.

`menuIndex.ts` builds a pipe-delimited table once at startup and caches it:

```
d02|Grilled sea bass|main|32|340cal|38g|fish
d17|Chorba frik|soup|8|210cal|12g|gluten
d33|Zaalouk|starter|6|180cal|4g|-
```

`id | name | category | price | calories | protein | allergens` — about 15 tokens per dish, ~450 total. `description` and `image` are deliberately excluded; they'd triple the prompt for content the model discards for most dishes, and they're fetched per-dish by `getDishDetails` instead.

**Where this design breaks:** past roughly 150–200 dishes, or the moment it becomes multi-restaurant. Then the index stops being cheap and you move to retrieval with filters. Knowing where a design breaks matters more than the design.

## Allergen safety is not the model's job

The prompt rule is the *first* safeguard, not the safeguard.

The menu index is built **per user, with unsafe dishes removed before the model ever sees them** — it cannot recommend what isn't in its context. `getDishDetails` then re-verifies every returned dish against the profile in code and throws on a violation. That second check should never fire; if it does, the first layer has a bug.

Anywhere a constraint is a *hard* constraint rather than a preference, the code enforces it and the model's judgment is a convenience layer on top.

## Layout

```
Mastra-agent/              Node server + the agent
  data/menu.json           30 dishes, static, read-only. No database.
  src/menuIndex.ts         builds + caches the per-profile index
  src/prompt.ts            assembles the system prompt
  src/agent.ts             the Mastra agent
  src/server.ts            CopilotRuntime endpoint + profile REST
  src/tools/               getDishDetails · showDishes · updateProfile
  palate.db                LibSQL — profiles + agent memory (gitignored)

React-native-front-end/    Expo app
  src/app/                 expo-router screens (onboarding, chat)
  src/components/          DishCard, DishCarousel, MessageBubble, …
  src/hooks/               useChat, useShowDishesTool
  src/lib/                 deviceId, api, menu lookup, server host

packages/shared/           zod schemas used by BOTH sides
```

`packages/shared` is load-bearing: the same zod schema types a tool's parameters on the server and the matching component's props on the client. Types are never duplicated across the two apps.

## Running it

Requires Node 20+ and an OpenAI API key.

```bash
npm install
```

**1. Configure the agent**

```bash
cp Mastra-agent/.env.example Mastra-agent/.env
```

Fill in `OPENAI_API_KEY`. Model keys are server-side only and never reach the Expo bundle.

**2. Try the agent headlessly first**

```bash
npm run dev --workspace=Mastra-agent -- "je viens de la salle, quelque chose de riche en protéines"
```

Recommendation quality is worth iterating on here, with no phone in the loop. If the model hallucinates a dish at this stage, no amount of UI fixes it later.

**3. Start the server**

```bash
npm start --workspace=Mastra-agent
```

Listens on `http://localhost:8200/api/copilotkit`.

**4. Start the app**

```bash
npm start --workspace=React-native-front-end
```

> **Physical devices:** a phone is on its own network stack and can reach neither `localhost` nor `10.0.2.2`. Set your machine's LAN IP in [`src/lib/serverHost.ts`](React-native-front-end/src/lib/serverHost.ts) (`DEV_MACHINE_LAN_IP`). Simulators and emulators work unchanged. Android cleartext HTTP is already permitted in `app.json`.

**Checks**

```bash
npm run check --workspace=Mastra-agent   # tsc --noEmit
npm test --workspace=Mastra-agent        # allergen filtering + index building
npm run lint --workspace=React-native-front-end
```

## Notes on the model

`gpt-5-nano`, the cheapest current OpenAI model that still calls tools reliably here. This task does not need a frontier model.

`reasoningEffort` is pinned to `"low"` rather than lower. That isn't arbitrary: `"none"` is rejected outright by this model, and `"minimal"` skipped the `showDishes` call in 5 of 6 trials of the project's own test prompt. `"low"` went 10 for 10.

The model also emits **no assistant text at all** when it calls a tool. The single line above the cards is the tool call's own `reason` argument, surfaced by [`MessageBubble.tsx`](React-native-front-end/src/components/MessageBubble.tsx) — which is also why the prompt's language rule has to cover tool arguments, not just spoken text.

## Non-goals

Deliberately not built. Each adds scope without adding signal.

- Auth beyond a device ID
- Payments — a fake "Order placed" screen would be fine
- Multi-restaurant
- A database for the menu
- Vector search / embeddings
- An admin panel
- A web version

## Possible next steps

- `getWorkoutToday` — a *frontend* tool reading HealthKit / Health Connect on the device, so post-workout recommendations use real data instead of inferring from the message. Spec is written; needs a dev build.
- An eval suite: 40–60 golden scenarios with hard assertions (zero allergen violations, protein floor respected, budget respected) running in CI. A side project with an eval gate is rare.
