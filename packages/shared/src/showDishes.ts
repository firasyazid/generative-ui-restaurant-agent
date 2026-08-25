import { z } from "zod";

export const ShowDishesParamsSchema = z.object({
  ids: z.array(z.string()).min(1).max(3),
  reason: z.string(),
});
export type ShowDishesParams = z.infer<typeof ShowDishesParamsSchema>;
