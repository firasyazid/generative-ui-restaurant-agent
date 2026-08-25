import { createInterface } from "node:readline/promises";
import { readFileSync } from "node:fs";
import type { MessageListItem } from "@mastra/core/agent/message-list";
import { palateAgent } from "./agent.ts";
import { createDeviceRequestContext } from "./profileContext.ts";

const args = process.argv.slice(2);
const deviceArgIndex = args.findIndex((a) => a.startsWith("--device="));
const deviceId = deviceArgIndex >= 0 ? args[deviceArgIndex].slice("--device=".length) : "dev-device-1";
if (deviceArgIndex >= 0) args.splice(deviceArgIndex, 1);

const requestContext = createDeviceRequestContext(deviceId);

function printTurn(result: Awaited<ReturnType<typeof palateAgent.generate>>): void {
  console.log("\n--- text ---");
  console.log(result.text || "(no text)");

  console.log("\n--- tool calls ---");
  if (!result.toolCalls || result.toolCalls.length === 0) {
    console.log("(none)");
  } else {
    for (const call of result.toolCalls) {
      console.log(JSON.stringify(call, null, 2));
    }
  }
}

const oneShotMessage = args.join(" ");

if (oneShotMessage) {
  console.log(`--- device: ${deviceId} ---`);
  const result = await palateAgent.generate(oneShotMessage, { requestContext });
  printTurn(result);
  process.exit(0);
}

console.log(`--- device: ${deviceId} (interactive — type a message, blank line to quit) ---`);
const history: MessageListItem[] = [];

async function runTurn(line: string): Promise<void> {
  console.log(`\n> ${line}`);
  history.push({ role: "user", content: line });
  try {
    const result = await palateAgent.generate(history, { requestContext });
    history.push(...(result.response?.messages ?? []));
    printTurn(result);
  } catch (error) {
    history.pop(); // don't leave a dangling user turn the model never answered
    console.error("\n--- turn failed ---");
    console.error(error instanceof Error ? error.message : error);
  }
}

if (process.stdin.isTTY) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  for (;;) {
    let line: string;
    try {
      line = await rl.question("\n> ");
    } catch {
      break; // stdin closed
    }
    if (!line.trim()) break;
    await runTurn(line);
  }
  rl.close();
} else {
  // Piped stdin: readline's question() drops lines that arrive while a turn's
  // network call is in flight, so read every line upfront and replay in order.
  const lines = readFileSync(0, "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) await runTurn(line);
}
