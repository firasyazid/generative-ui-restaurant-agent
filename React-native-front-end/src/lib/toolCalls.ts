import { ShowDishesParamsSchema } from "@palate/shared/showDishes";

type ToolCallLike = { function: { name: string; arguments: string } };

export function hasShowDishesCall(toolCalls: readonly ToolCallLike[] | undefined): boolean {
  return (toolCalls ?? []).some((toolCall) => toolCall.function.name === "showDishes");
}

// Arguments arrive as partial JSON, so a showDishes call is visible well before
// it can be parsed. Returning null until it validates is what "the cards aren't
// ready yet" means across the UI.
export function readShowDishesReason(toolCalls: readonly ToolCallLike[] | undefined): string | null {
  for (const toolCall of toolCalls ?? []) {
    if (toolCall.function.name !== "showDishes") continue;
    try {
      const parsed = ShowDishesParamsSchema.safeParse(JSON.parse(toolCall.function.arguments));
      if (parsed.success) return parsed.data.reason;
    } catch {
      // still mid-stream — not valid JSON yet
    }
  }
  return null;
}
