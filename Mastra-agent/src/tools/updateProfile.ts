import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { UpdateProfileParamsSchema } from "@palate/shared/updateProfile";
import { DietSchema } from "@palate/shared/profile";
import { updateProfile, normalizeUpdateFields } from "../profile.ts";
import { readDeviceId } from "../profileContext.ts";

// Onboarding happens on two screens in the mobile app now (see
// 003-profile-onboarding.md) — this tool is for mid-conversation corrections
// only, and never marks onboarding complete (no forceComplete).
export const updateProfileTool = createTool({
  id: "updateProfile",
  description:
    "Correct the user's name, allergens, or diet mid-conversation (e.g. 'actually I'm allergic to nuts'). Only pass the fields that changed.",
  inputSchema: UpdateProfileParamsSchema,
  outputSchema: z.object({
    name: z.string().nullable(),
    allergens: z.array(z.string()),
    diet: DietSchema,
    completed: z.boolean(),
  }),
  execute: async (fields, { requestContext }) => {
    const deviceId = readDeviceId(requestContext);
    return updateProfile(deviceId, normalizeUpdateFields(fields));
  },
});
