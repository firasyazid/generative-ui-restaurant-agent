import { z } from "zod";

// Deliberately loose: the model insists on sending every field on every
// call, using the placeholder string "None" for whichever ones it isn't
// actually answering — regardless of that field's real type (seen sending
// "None" for allergens too, not just diet/name). A strict per-field type
// here gets rejected by Groq's own JSON Schema validator before our code
// ever runs, so accept anything plausible and let the tool's execute
// function decide what actually counts as "provided".
export const UpdateProfileParamsSchema = z.object({
  name: z.union([z.string(), z.null()]).optional(),
  allergens: z.union([z.array(z.string()), z.string(), z.null()]).optional(),
  diet: z.union([z.string(), z.null()]).optional(),
});
export type UpdateProfileParams = z.infer<typeof UpdateProfileParamsSchema>;
