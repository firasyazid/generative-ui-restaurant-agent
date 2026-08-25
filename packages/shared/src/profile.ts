import { z } from "zod";

export const DietSchema = z.enum(["none", "vegetarian", "vegan", "halal"]);
export type Diet = z.infer<typeof DietSchema>;

// Narrow slice of a profile — everything the menu index needs to filter, nothing else.
export const ProfileFilterSchema = z.object({
  allergens: z.array(z.string()),
  diet: DietSchema,
});
export type ProfileFilter = z.infer<typeof ProfileFilterSchema>;
