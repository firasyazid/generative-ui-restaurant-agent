import type { Diet } from "@palate/shared/profile";

export const ALLERGEN_OPTIONS = [
  "gluten",
  "dairy",
  "nuts",
  "fish",
  "shellfish",
  "soy",
  "sesame",
  "egg",
] as const;

export type AllergenOption = (typeof ALLERGEN_OPTIONS)[number];

export const DIET_OPTIONS: { label: string; value: Diet }[] = [
  { label: "No restriction", value: "none" },
  { label: "Vegetarian", value: "vegetarian" },
  { label: "Vegan", value: "vegan" },
  { label: "Halal", value: "halal" },
];

export function toggleAllergen(
  selected: string[],
  allergen: AllergenOption | "none",
): string[] {
  if (allergen === "none") return [];
  const withoutNone = selected.filter((a) => a !== "none");
  if (withoutNone.includes(allergen)) {
    return withoutNone.filter((a) => a !== allergen);
  }
  return [...withoutNone, allergen];
}

export function hasNoneSelected(selected: string[]): boolean {
  return selected.length === 0;
}
