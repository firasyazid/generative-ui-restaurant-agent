/**
 * One-off: fills the `image` field of every dish using the Unsplash Search API.
 *
 * UNSPLASH_ACCESS_KEY must be set in .env (Mastra-agent/.env).
 * Run: npx tsx --env-file=.env data/fetch-images.ts
 *
 * Rewrites data/menu.json in place. Picks the best of the top 3 results by
 * relevance to the dish name, not just the first hit.
 */
import { readFileSync, writeFileSync } from "node:fs";

const KEY = process.env.UNSPLASH_ACCESS_KEY;
if (!KEY) throw new Error("UNSPLASH_ACCESS_KEY not set");

const PATH = "data/menu.json";

type Dish = {
  id: string;
  name: string;
  image: string | null;
  imageQuery: string;
};

type UnsplashResult = {
  urls: { raw: string };
  description: string | null;
  alt_description: string | null;
};

function scoreResult(dish: Dish, result: UnsplashResult): number {
  const text = `${result.description ?? ""} ${result.alt_description ?? ""}`.toLowerCase();
  const nameWords = dish.name
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);
  const queryWords = dish.imageQuery
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);

  let score = 0;
  for (const w of nameWords) if (text.includes(w)) score += 2;
  for (const w of queryWords) if (text.includes(w)) score += 1;
  return score;
}

async function findPhoto(dish: Dish): Promise<string | null> {
  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", dish.imageQuery);
  url.searchParams.set("per_page", "3");
  url.searchParams.set("orientation", "landscape");

  const res = await fetch(url, {
    headers: { Authorization: `Client-ID ${KEY}` },
  });

  if (!res.ok) {
    throw new Error(`Unsplash returned ${res.status} for "${dish.imageQuery}"`);
  }

  const body = (await res.json()) as { results: UnsplashResult[] };
  if (body.results.length === 0) return null;

  const best = body.results.reduce((a, b) => (scoreResult(dish, b) > scoreResult(dish, a) ? b : a));

  return `${best.urls.raw}&w=800&h=600&fit=crop&q=80`;
}

async function main(): Promise<void> {
  const menu = JSON.parse(readFileSync(PATH, "utf8")) as { dishes: Dish[] };
  const misses: { id: string; name: string }[] = [];
  const rows: { id: string; name: string; found: boolean }[] = [];

  for (const dish of menu.dishes) {
    if (dish.image) {
      rows.push({ id: dish.id, name: dish.name, found: true });
      continue;
    }

    const image = await findPhoto(dish);
    dish.image = image;

    if (image) {
      rows.push({ id: dish.id, name: dish.name, found: true });
    } else {
      rows.push({ id: dish.id, name: dish.name, found: false });
      misses.push({ id: dish.id, name: dish.name });
    }
    console.log(image ? `ok    ${dish.id} ${dish.name}` : `MISS  ${dish.id} ${dish.name}`);

    await new Promise((r) => setTimeout(r, 300));
  }

  writeFileSync(PATH, `${JSON.stringify(menu, null, 2)}\n`);

  console.log("\n| id  | name | image found |");
  console.log("|-----|------|-------------|");
  for (const r of rows) {
    console.log(`| ${r.id} | ${r.name} | ${r.found ? "yes" : "NO"} |`);
  }

  if (misses.length > 0) {
    console.log("\nNeeds manual image:");
    for (const m of misses) console.log(`- ${m.id} ${m.name}`);
  }
}

main();
