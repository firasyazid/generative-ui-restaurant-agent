import * as Device from "expo-device";
import { Platform } from "react-native";

export const SERVER_PORT = 8200;

// The dev machine's LAN IP — a physical device is on its own network stack,
// so it can't reach `localhost`/`10.0.2.2` the way a simulator/emulator can.
// Update this if the dev machine's IP changes (different network, DHCP lease
// renewal, etc.).
const DEV_MACHINE_LAN_IP = "192.168.100.223";

// Shared by src/lib/api.ts (onboarding REST calls) and the CopilotKit
// runtimeUrl (chat) so both agree on the same server address instead of
// each guessing independently.
export function getServerBaseUrl(): string {
  if (!Device.isDevice) {
    return Platform.OS === "android" ? `http://10.0.2.2:${SERVER_PORT}` : `http://localhost:${SERVER_PORT}`;
  }

  return `http://${DEV_MACHINE_LAN_IP}:${SERVER_PORT}`;
}
