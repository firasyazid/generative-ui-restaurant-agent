# 004 — Runtime server

## Goal

Expose the agent over HTTP as AG-UI. This is plumbing — keep it thin.

## Files

- `src/server.ts`

## Behaviour

`CopilotRuntime` with the Mastra agent registered as `default`. `createCopilotNodeListener` at `/api/copilotkit`, port from `PORT` (default 8200), CORS on.

Per request, read `deviceId` from agent context, load the profile, pass it into the agent's runtime context so `prompt.ts` can build the instructions.

Mastra memory: `resourceId = deviceId`, `threadId = deviceId` for v1. `lastMessages: 20`.

## Constraints

- Model keys from `.env`, server-side only. Never referenced anywhere under `apps/mobile`.
- No business logic in this file. If something needs a decision, it belongs in the agent.
- Two REST endpoints exist alongside the runtime: `GET`/`POST /profile/:deviceId`, for mobile onboarding (see `003-profile-onboarding.md`). They reuse `profile.ts`'s existing helpers and the `updateProfile` tool's zod schema — no separate logic. Everything else still goes through AG-UI; don't add more REST surface without a reason as concrete as onboarding's.

## Out of scope

Auth, rate limiting, multi-thread, deployment config.

## Done when

- [ ] `npm start` boots and logs the endpoint
- [ ] curl to `/api/copilotkit` returns a stream, not JSON
- [ ] Two different deviceIds get separate profiles and separate history
- [ ] Restarting the server preserves both
- [ ] `lastMessages` cap holds — a 40-message thread doesn't grow the prompt unboundedly
