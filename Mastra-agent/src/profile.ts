import { createClient } from "@libsql/client";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { DietSchema, type Diet } from "@palate/shared/profile";
import type { UpdateProfileParams } from "@palate/shared/updateProfile";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const DB_PATH = join(__dirname, "..", "palate.db");

const client = createClient({ url: `file:${DB_PATH}` });

await client.execute(`
  CREATE TABLE IF NOT EXISTS profiles (
    device_id  TEXT PRIMARY KEY,
    name       TEXT,
    allergens  TEXT NOT NULL DEFAULT '[]',
    diet       TEXT NOT NULL DEFAULT 'none',
    completed  INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  )
`);

export type StoredProfile = {
  deviceId: string;
  name: string | null;
  allergens: string[];
  diet: Diet;
  completed: boolean;
};

const DEFAULT_PROFILE = (deviceId: string): StoredProfile => ({
  deviceId,
  name: null,
  allergens: [],
  diet: "none",
  completed: false,
});

export async function profileExists(deviceId: string): Promise<boolean> {
  const result = await client.execute({
    sql: "SELECT 1 FROM profiles WHERE device_id = :deviceId",
    args: { deviceId },
  });
  return result.rows.length > 0;
}

export async function getProfile(deviceId: string): Promise<StoredProfile> {
  const result = await client.execute({
    sql: "SELECT device_id, name, allergens, diet, completed FROM profiles WHERE device_id = :deviceId",
    args: { deviceId },
  });

  const row = result.rows[0];
  if (!row) return DEFAULT_PROFILE(deviceId);

  return {
    deviceId,
    name: (row.name as string | null) ?? null,
    allergens: JSON.parse(row.allergens as string) as string[],
    diet: DietSchema.parse(row.diet),
    completed: Boolean(row.completed),
  };
}

export type UpdateProfileFields = {
  name?: string | null;
  allergens?: string[] | null;
  diet?: Diet | null;
};

// Onboarding now happens on two screens in the mobile app, not in chat — the
// app is the only thing that ever completes onboarding, via `POST
// /profile/:deviceId` with forceComplete. Mid-conversation corrections
// through the updateProfile tool call this without forceComplete, so chat
// can correct a profile but can never mark onboarding done on its own.
export async function updateProfile(
  deviceId: string,
  fields: UpdateProfileFields,
  options: { forceComplete?: boolean } = {},
): Promise<StoredProfile> {
  const name = fields.name ?? null;
  const allergens = fields.allergens ? JSON.stringify(fields.allergens) : null;
  const diet = fields.diet ?? null;
  const completed = options.forceComplete === true ? 1 : 0;

  await client.execute({
    sql: `
      INSERT INTO profiles (device_id, name, allergens, diet, completed, updated_at)
      VALUES (:deviceId, :name, COALESCE(:allergens, '[]'), COALESCE(:diet, 'none'), :completed, :updatedAt)
      ON CONFLICT(device_id) DO UPDATE SET
        name = COALESCE(:name, name),
        allergens = COALESCE(:allergens, allergens),
        diet = COALESCE(:diet, diet),
        completed = CASE WHEN :completed = 1 THEN 1 ELSE completed END,
        updated_at = :updatedAt
    `,
    args: { deviceId, name, allergens, diet, completed, updatedAt: Date.now() },
  });

  return getProfile(deviceId);
}

export async function deleteProfile(deviceId: string): Promise<void> {
  await client.execute({
    sql: "DELETE FROM profiles WHERE device_id = :deviceId",
    args: { deviceId },
  });
}

// Shared by the updateProfile tool (fields come from an LLM that pads
// unanswered fields with the placeholder string "None", regardless of the
// field's real type) and the REST onboarding endpoint (fields come from our
// own mobile client, so this is mostly a no-op there, but it's the same
// zod schema and the same coercion either way).
export function normalizeUpdateFields(raw: UpdateProfileParams): UpdateProfileFields {
  const name = typeof raw.name === "string" && raw.name !== "None" ? raw.name : null;
  const allergens = Array.isArray(raw.allergens) ? raw.allergens : null;
  const diet = DietSchema.safeParse(raw.diet);
  return { name, allergens, diet: diet.success ? diet.data : null };
}
