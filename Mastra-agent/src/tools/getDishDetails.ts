import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { DishSchema } from "@palate/shared/dish";
import { GetDishDetailsParamsSchema } from "@palate/shared/getDishDetails";
import { getDishesByIds } from "../menuIndex.ts";
import { readProfile } from "../profileContext.ts";

export const getDishDetails = createTool({
  id: "getDishDetails",
  description:
    "Fetch full details (description, image, exact macros) for up to 5 dish IDs already known to be on the menu. Call this before showDishes.",
  inputSchema: GetDishDetailsParamsSchema,
  outputSchema: z.object({ dishes: z.array(DishSchema) }),
  execute: async ({ ids }, { requestContext }) => {
    const profile = await readProfile(requestContext);
    const dishes = getDishesByIds(ids);

    for (const dish of dishes) {
      const hasAllergen = dish.allergens.some((a) => profile.allergens.includes(a));
      if (hasAllergen) {
        throw new Error(`Dish ${dish.id} is unsafe for this profile but reached getDishDetails`);
      }
    }

    return { dishes };
  },
});
