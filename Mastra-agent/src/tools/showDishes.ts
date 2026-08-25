import { createTool } from "@mastra/core/tools";
import { ShowDishesParamsSchema } from "@palate/shared/showDishes";

// Render tool: no execute function. The call is transmitted to the client and
// never runs server-side — that omission is what makes this a render tool.
export const showDishes = createTool({
  id: "showDishes",
  description:
    "Show 1-3 recommended dishes as cards in the chat. This is the ONLY way to present dish recommendations — never describe dishes in your text reply.",
  inputSchema: ShowDishesParamsSchema,
});
