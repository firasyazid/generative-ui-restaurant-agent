import { z } from "zod";

export const GetDishDetailsParamsSchema = z.object({
  ids: z.array(z.string()).min(1).max(5),
});
export type GetDishDetailsParams = z.infer<typeof GetDishDetailsParamsSchema>;
