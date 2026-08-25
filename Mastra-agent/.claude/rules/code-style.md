# Code style

Applies to the whole repo. Formatting is enforced by Prettier and ESLint — do not restate it here or argue with the linter.

## Before finishing any task

Run `npm run check` (tsc --noEmit + eslint + prettier --check). A task is not done until it passes.

## TypeScript

- `strict: true`. No `any`, no `as` casts to silence the compiler, no `@ts-ignore`. If a type is hard, model it properly or use `unknown` and narrow.
- Derive types, don't duplicate them: `type Dish = z.infer<typeof DishSchema>`.
- Every function crossing a module boundary has an explicit return type. Inference is fine inside a module.
- No enums. Union of string literals: `type Diet = "none" | "vegetarian" | "vegan" | "halal"`.
- Validate at the edges with zod — tool params, HTTP bodies, JSON files read from disk. Inside the boundary, trust the types.

## Functions

- One job per function. If the name needs "and", split it.
- Under 40 lines. If it's longer, there's a named concept hiding in there.
- Max 3 positional params; beyond that take an options object.
- Pure by default. Push I/O — file reads, DB writes, model calls — to the edges so the logic in between is testable without mocks.
- Return early. No `else` after a `return`.

## Structure

- One module, one responsibility. `menuIndex.ts` builds an index; it does not read profiles or call the model.
- Depend on the narrow thing, not the wide one. A function that needs allergens takes `allergens: string[]`, not the whole `Profile`.
- No barrel `index.ts` files that re-export everything — they hide dependencies and slow the bundler.
- Dependencies point inward: tools may import domain logic, domain logic never imports tools.

## Naming

- Say what it is, not what it's made of: `safeDishesFor(profile)`, not `filterArray`.
- Booleans read as assertions: `isAvailable`, `hasAllergen`, `shouldRebuild`.
- No abbreviations except the universally known ones (`id`, `url`, `db`). Not `usr`, `cfg`, `msg`.
- File names match their main export.

## Errors

- Throw on programmer error (an unsafe dish reached `getDishDetails`). Return a result on expected failure (dish not found).
- Never swallow: no empty `catch`, no `catch { return null }` without a comment saying why.
- Error messages state what failed and with what input: `Dish d99 not in menu`, not `Not found`.
- Never catch an error just to re-throw the same one.

## Comments

- Comment the **why**, never the what. `// cached per allergen combo, not per request — rebuilding is O(n) and this runs on every message` is useful. `// loop over dishes` is noise.
- No JSDoc restating the signature.
- No commented-out code. Git has it.
- No section-divider comment banners.

## What not to do

- **Don't add abstraction before the second use case.** No factories, no strategy interfaces, no dependency-injection containers, no base classes for one implementation. This is a ~2,000-line project.
- Don't add a library for something the standard library does in five lines.
- Don't reformat, rename, or "tidy" code outside the task's scope. Keep diffs small and reviewable.
- Don't leave TODOs. Either do it or write it in the spec.
- Don't add config options nobody asked for.

## Tests

Test the logic that would be embarrassing to get wrong — allergen filtering, index building, profile merges. Not the framework, not the model.

- Colocated as `foo.test.ts` next to `foo.ts`.
- Named for the behaviour: `omits dishes containing a profile allergen`.
- No mocking the model. Pure functions on fixed inputs.

## Git

- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`.
- One logical change per commit.
- Subject in the imperative, under 60 chars: `feat: filter menu index by profile allergens`.
