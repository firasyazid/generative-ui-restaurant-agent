# 002 — Agent core

## Goal

A Mastra agent that takes a message and recommends dishes, testable from the terminal. No runtime, no client.

## Files

- `src/prompt.ts` — assembles instructions
- `src/agent.ts` — the Mastra agent
- `src/tools/getDishDetails.ts` — backend
- `src/tools/showDishes.ts` — render
- `src/dev.ts` — terminal harness

## Prompt sections, in this order

1. Role + tone — recommends dishes at one restaurant, warm, brief, never pushy
2. `MENU` — the filtered index from 001
3. Hard rules
4. Intent guidance
5. `USER` — name, allergens, diet

Static first, dynamic last. Prefix caching depends on it.

### Hard rules

- Never invent a dish. Only IDs in the index exist.
- When suggesting dishes, **always call `showDishes`**. Never list dishes as prose, bullets, or markdown. Include a one-shot example of the correct behaviour.
- Suggest 1–3 dishes. Never dump the menu.
- Reply in the user's language: French, Arabic (incl. derja), or English. Mirror what they wrote.
- Never claim a dish is safe absolutely — phrase as "based on the listed ingredients."

### Intent guidance

Read intent from the message, not from stored settings.

- gym / workout / training → protein ≥25g, moderate calories
- light / léger / خفيف → judge on calories, not price
- healthy → lower calories *and* lower fat
- in a hurry → prefer `fast` tag
- **no signal → recommend what's genuinely good, optimise nothing**

## Tools

`getDishDetails({ ids: string[] })` — backend, max 5 ids. Returns full records. Asserts each returned dish is safe for the profile; throws otherwise.

`showDishes({ ids: string[], reason: string })` — render. **No handler.** `reason` is one short line explaining the pick, shown on the card.

## Out of scope

Onboarding, profile writes, the runtime, LibSQL. Profile is a hardcoded object in `dev.ts` for now.

## Done when

- [ ] `npm run dev` accepts a message and prints the agent's output
- [ ] "je viens de la salle, quelque chose de riche en protéines" → high-protein dishes
- [ ] "j'ai faim, qu'est-ce qui est bon" → good dishes, no macro talk
- [ ] Never produces a markdown list of dishes across 10 varied messages
- [ ] Never names a dish outside the index across 10 varied messages
- [ ] Responds in the language of the message
- [ ] Two model calls per turn, not four
