import { z } from "zod";

export const DishCategorySchema = z.enum(["starter", "soup", "salad", "main", "dessert", "drink"]);
export type DishCategory = z.infer<typeof DishCategorySchema>;

export const DishSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: DishCategorySchema,
  price: z.number().int(),
  calories: z.number().int(),
  protein: z.number().int(),
  allergens: z.array(z.string()),
  tags: z.array(z.string()),
  description: z.string(),
  image: z.string().nullable(),
  imageQuery: z.string(),
});
export type Dish = z.infer<typeof DishSchema>;

export const MenuSchema = z.object({
  restaurant: z.string(),
  currency: z.string(),
  dishes: z.array(DishSchema),
});
export type Menu = z.infer<typeof MenuSchema>;
