import { z } from "zod";
import { DietSchema } from "@palate/shared/profile";
import type { Diet } from "@palate/shared/profile";
import { getServerBaseUrl } from "@/lib/serverHost";

export const ProfileResponseSchema = z.object({
  deviceId: z.string(),
  name: z.string().nullable(),
  allergens: z.array(z.string()),
  diet: DietSchema,
  completed: z.boolean(),
});

export type ProfileResponse = z.infer<typeof ProfileResponseSchema>;

export type PostProfileBody = {
  name: string;
  allergens: string[];
  diet: Diet;
};

export const API_BASE_URL = getServerBaseUrl();

export async function getProfile(deviceId: string): Promise<
  | { status: "not_found" }
  | { status: "ok"; profile: ProfileResponse }
  | { status: "error"; message: string }
> {
  try {
    const res = await fetch(`${API_BASE_URL}/profile/${encodeURIComponent(deviceId)}`);
    if (res.status === 404) return { status: "not_found" };
    if (!res.ok) return { status: "error", message: `Server returned ${res.status}` };

    const parsed = ProfileResponseSchema.safeParse(await res.json());
    if (!parsed.success) return { status: "error", message: "Invalid profile response" };
    return { status: "ok", profile: parsed.data };
  } catch {
    return { status: "error", message: "Could not reach the server" };
  }
}

export async function deleteProfile(
  deviceId: string,
): Promise<{ status: "ok" } | { status: "error"; message: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/profile/${encodeURIComponent(deviceId)}`, { method: "DELETE" });
    if (!res.ok) return { status: "error", message: `Server returned ${res.status}` };
    return { status: "ok" };
  } catch {
    return { status: "error", message: "Could not reach the server" };
  }
}

export async function postProfile(
  deviceId: string,
  body: PostProfileBody,
): Promise<{ status: "ok"; profile: ProfileResponse } | { status: "error"; message: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/profile/${encodeURIComponent(deviceId)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return { status: "error", message: `Server returned ${res.status}` };

    const parsed = ProfileResponseSchema.safeParse(await res.json());
    if (!parsed.success) return { status: "error", message: "Invalid profile response" };
    return { status: "ok", profile: parsed.data };
  } catch {
    return { status: "error", message: "Could not reach the server" };
  }
}
