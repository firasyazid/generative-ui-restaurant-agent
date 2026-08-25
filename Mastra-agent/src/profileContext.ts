import { RequestContext } from "@mastra/core/request-context";
import { getProfile, type StoredProfile } from "./profile.ts";

export type AgentRequestContextValues = { deviceId: string };

export function createDeviceRequestContext(deviceId: string): RequestContext<AgentRequestContextValues> {
  return new RequestContext<AgentRequestContextValues>([["deviceId", deviceId]]);
}

// Untyped on the way in — a tool's requestContext isn't guaranteed to carry
// AgentRequestContextValues unless it declares a matching requestContextSchema,
// so this is a runtime-only read.
export function readDeviceId(requestContext: RequestContext | undefined): string {
  const deviceId = requestContext?.getRaw("deviceId");
  if (typeof deviceId !== "string" || deviceId.length === 0) {
    throw new Error("Request context is missing a deviceId");
  }
  return deviceId;
}

// Re-fetched from LibSQL on every call rather than cached on the request
// context — a mid-conversation updateProfile must be reflected in the very
// next model call's menu index and USER line.
export async function readProfile(requestContext: RequestContext | undefined): Promise<StoredProfile> {
  return getProfile(readDeviceId(requestContext));
}
