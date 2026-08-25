import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { MenuSchema, type Dish } from "@palate/shared/dish";
import type { ProfileFilter } from "@palate/shared/profile";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MENU_PATH = join(__dirname, "..", "data", "menu.json");

const menu = MenuSchema.parse(JSON.parse(readFileSync(MENU_PATH, "utf8")));

// Only tag-marked dishes count as matching a diet — there's no attestation
// for untagged dishes, so absence of the tag means "unknown", not "no".
function dietOk(dish: Dish, diet: ProfileFilter["diet"]): boolean {
  if (diet === "none") return true;
  return dish.tags.includes(diet);
}

function isSafeFor(dish: Dish, profile: ProfileFilter): boolean {
  const hasAllergen = dish.allergens.some((a) => profile.allergens.includes(a));
  return !hasAllergen && dietOk(dish, profile.diet);
}

function formatDish(dish: Dish): string {
  const allergens = dish.allergens.length > 0 ? dish.allergens.join(",") : "-";
  return `${dish.id}|${dish.name}|${dish.category}|${dish.price}|${dish.calories}cal|${dish.protein}g|${allergens}`;
}

function cacheKey(profile: ProfileFilter): string {
  return `${[...profile.allergens].sort().join(",")}|${profile.diet}`;
}

const indexCache = new Map<string, string>();

export function getMenuIndex(profile: ProfileFilter): string {
  const key = cacheKey(profile);
  const cached = indexCache.get(key);
  if (cached !== undefined) return cached;

  const index = menu.dishes
    .filter((dish) => isSafeFor(dish, profile))
    .map(formatDish)
    .join("\n");

  indexCache.set(key, index);
  return index;
}

export function getDishesByIds(ids: string[]): Dish[] {
  const byId = new Map(menu.dishes.map((dish) => [dish.id, dish]));
  return ids.flatMap((id) => {
    const dish = byId.get(id);
    if (!dish) throw new Error(`Dish ${id} not in menu`);
    return [dish];
  });
}
