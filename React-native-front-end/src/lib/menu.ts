import { MenuSchema, type Dish } from "@palate/shared/dish";
import menuData from "@/data/menu.json";

// Bundled at build time, same file as Mastra-agent/data/menu.json — never
// fetched at runtime. The model only ever sees IDs; this is where the
// client resolves an ID into the full record (photo, price, macros) it
// needs to actually render a card.
const menu = MenuSchema.parse(menuData);
const byId = new Map(menu.dishes.map((dish) => [dish.id, dish]));

export function getDishById(id: string): Dish | undefined {
  return byId.get(id);
}
