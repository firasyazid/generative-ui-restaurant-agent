import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const KEY = "palate-device-id";

async function readStoredId(): Promise<string | null> {
  if (Platform.OS === "web") {
    return globalThis.localStorage?.getItem(KEY) ?? null;
  }
  return SecureStore.getItemAsync(KEY);
}

async function writeStoredId(id: string): Promise<void> {
  if (Platform.OS === "web") {
    globalThis.localStorage?.setItem(KEY, id);
    return;
  }
  await SecureStore.setItemAsync(KEY, id);
}

export async function getDeviceId(): Promise<string> {
  const existing = await readStoredId();
  if (existing) return existing;

  // react-native-get-random-values only polyfills crypto.getRandomValues, not
  // crypto.randomUUID — React Native never has that method globally, on any
  // platform, with or without the polyfill. expo-crypto is the real fix.
  const id = Crypto.randomUUID();
  await writeStoredId(id);
  return id;
}
