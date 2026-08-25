import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";
import { createOpenAI } from "@ai-sdk/openai";
import { buildInstructions } from "./prompt.ts";
import { readProfile } from "./profileContext.ts";
import { DB_PATH } from "./profile.ts";
import { getDishDetails } from "./tools/getDishDetails.ts";
import { showDishes } from "./tools/showDishes.ts";
import { updateProfileTool } from "./tools/updateProfile.ts";

const modelId = process.env.OPENAI_MODEL;
if (!modelId) throw new Error("OPENAI_MODEL not set");

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) throw new Error("OPENAI_API_KEY not set");

const openai = createOpenAI({ apiKey });

export const palateAgent = new Agent({
  id: "palate",
  name: "Palate",
  instructions: async ({ requestContext }) => buildInstructions(await readProfile(requestContext)),
  model: openai(modelId),
  tools: { getDishDetails, showDishes, updateProfile: updateProfileTool },
  // Same palate.db as the profiles table. resourceId/threadId = deviceId is
  // set per-call by the server (getLocalAgent), not here.
  memory: new Memory({
    storage: new LibSQLStore({ id: "palate-memory", url: `file:${DB_PATH}` }),
    options: { lastMessages: 20 },
  }),
  // gpt-5-nano reasons by default like every GPT-5-family model, and unlike
  // Groq's models it rejects reasoningEffort "none" outright (400:
  // unsupported_value). "minimal" (the lowest tier it accepts) was tested
  // live and is unreliable — it skipped calling showDishes on 5 of 6 trials
  // of the exact prompt from this package's own spec. "low" fixed it: 10/10
  // across varied prompts actually called the tool.
  defaultOptions: {
    modelSettings: { maxOutputTokens: 2000 },
    providerOptions: { openai: { reasoningEffort: "low" } },
    // showDishes is a render tool: no execute, so the loop never gets a tool
    // result for it and Mastra keeps re-prompting. The model then calls it
    // again and again — one "something spicy" turn rendered the same carousel
    // four times, each with a slightly reworded reason. Ending the turn on
    // the first showDishes is what makes it a render tool in practice.
    stopWhen: ({ steps }: { steps: { toolCalls?: { toolName: string }[] }[] }) =>
      steps.some((step) => step.toolCalls?.some((toolCall) => toolCall.toolName === "showDishes") ?? false),
  },
});
