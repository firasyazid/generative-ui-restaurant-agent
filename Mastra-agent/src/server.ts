import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { Mastra } from "@mastra/core/mastra";
import { CopilotRuntime } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";
import { getLocalAgent } from "@ag-ui/mastra";
import { RequestContext } from "@mastra/core/request-context";
import { UpdateProfileParamsSchema } from "@palate/shared/updateProfile";
import { palateAgent } from "./agent.ts";
import { getProfile, profileExists, updateProfile, deleteProfile, normalizeUpdateFields } from "./profile.ts";

const PORT = Number(process.env.PORT ?? 8200);

const mastra = new Mastra({ agents: { palate: palateAgent } });

function readDeviceId(request: Request): string {
  const deviceId = request.headers.get("x-device-id");
  if (!deviceId) throw new Error("Missing x-device-id header");
  return deviceId;
}

const runtime = new CopilotRuntime({
  agents: ({ request }) => {
    const deviceId = readDeviceId(request);
    return {
      palate: getLocalAgent({
        mastra,
        agentId: "palate",
        resourceId: deviceId,
        requestContext: new RequestContext([["deviceId", deviceId]]),
      }),
    };
  },
});

const copilotListener = createCopilotNodeListener({
  runtime,
  basePath: "/api/copilotkit",
  cors: true,
});

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
  res.end(JSON.stringify(body));
}

class InvalidJsonError extends Error {}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new InvalidJsonError("Request body is not valid JSON");
  }
}

// Onboarding's two REST endpoints — see 003-profile-onboarding.md. Everything
// else in the app talks to the agent over AG-UI; these exist because the
// mobile client needs a plain request/response before it ever calls the
// agent, not a streamed conversation.
async function handleProfileRoute(req: IncomingMessage, res: ServerResponse, deviceId: string): Promise<void> {
  try {
    if (req.method === "GET") {
      if (!(await profileExists(deviceId))) {
        sendJson(res, 404, { error: "Profile not found" });
        return;
      }
      sendJson(res, 200, await getProfile(deviceId));
      return;
    }

    if (req.method === "POST") {
      const parsed = UpdateProfileParamsSchema.safeParse(await readJsonBody(req));
      if (!parsed.success) {
        sendJson(res, 400, { error: "Invalid profile payload", issues: parsed.error.issues });
        return;
      }
      const profile = await updateProfile(deviceId, normalizeUpdateFields(parsed.data), { forceComplete: true });
      sendJson(res, 200, profile);
      return;
    }

    if (req.method === "DELETE") {
      // threadId === deviceId (see useChat.ts on the client), so the thread
      // holding this device's conversation history is deleted the same way.
      await deleteProfile(deviceId);
      const memory = await palateAgent.getMemory();
      if (memory) await memory.deleteThread(deviceId);
      res.writeHead(204, { "Access-Control-Allow-Origin": "*" });
      res.end();
      return;
    }

    sendJson(res, 405, { error: "Method not allowed" });
  } catch (error) {
    if (error instanceof InvalidJsonError) {
      sendJson(res, 400, { error: error.message });
      return;
    }
    console.error(`Profile route error (${req.method} ${req.url}):`, error);
    if (!res.headersSent) sendJson(res, 500, { error: "Internal server error" });
  }
}

createServer((req, res) => {
  // AG-UI stream events never reach this terminal on their own — the runtime
  // handles them internally. Without this, a stuck request (rate limit
  // backoff, a hung model call) is invisible from the server side: nothing
  // to distinguish "never arrived" from "still running" from "finished".
  const startedAt = Date.now();
  console.log(`→ ${req.method} ${req.url}`);
  res.on("finish", () => {
    console.log(`← ${req.method} ${req.url} ${res.statusCode} (${Date.now() - startedAt}ms)`);
  });
  res.on("close", () => {
    if (!res.writableEnded) console.log(`✕ ${req.method} ${req.url} closed early (${Date.now() - startedAt}ms)`);
  });

  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const profileMatch = url.pathname.match(/^\/profile\/([^/]+)$/);

  if (profileMatch) {
    // handleProfileRoute already catches everything it knows about; this is
    // the last-resort net so a truly unexpected throw still gets a response
    // instead of becoming an unhandled rejection.
    handleProfileRoute(req, res, decodeURIComponent(profileMatch[1])).catch((error: unknown) => {
      console.error("Unhandled profile route error:", error);
      if (!res.headersSent) sendJson(res, 500, { error: "Internal server error" });
    });
    return;
  }

  copilotListener(req, res);
}).listen(PORT, () => {
  console.log(`Palate agent listening on http://localhost:${PORT}/api/copilotkit`);
});
