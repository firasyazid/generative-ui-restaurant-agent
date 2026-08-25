# 001 — Menu data and index

## Goal

`data/menu.json` seeded, and `menuIndex.ts` producing a per-user filtered index string.

## Shape

```json
{
  "id": "d02",
  "name": "Grilled sea bass",
  "category": "main",
  "price": 32,
  "calories": 340,
  "protein": 38,
  "allergens": ["fish"],
  "tags": ["grilled", "light", "seafood"],
  "description": "Whole sea bass grilled over charcoal, with chermoula.",
  "image": "https://..."
}
```

Categories: `starter | soup | salad | main | dessert | drink`. Prices in USD, integers. IDs `dNN`, stable, never reused.

## Index format

One line per dish, pipe-delimited, no header:

```
d02|Grilled sea bass|main|32|340cal|38g|fish
d33|Zaalouk|starter|6|180cal|4g|-
```

Empty allergens render as `-`.

## Behaviour

- `getMenuIndex(profile)` filters out dishes whose allergens intersect the profile's, and dishes failing the diet.
- Result cached keyed by `allergens.sort().join()+diet`. Never rebuilt per request.
- `description` and `image` are excluded from the index. Non-negotiable.

## Out of scope

Embeddings. Search. A database. Anything that reads `description`.

## Done when

- [ ] ~50 dishes seeded with real photos and plausible macros
- [ ] Salads do not out-protein grilled meat — numbers are relatively sane
- [ ] `getMenuIndex({allergens:["fish"]})` omits every fish dish
- [ ] Index for an empty profile is under 1,000 tokens
- [ ] Second call with the same profile hits the cache
