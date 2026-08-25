import { run } from "node:test";
import { tap } from "node:test/reporters";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "node:stream/promises";

const __dirname = dirname(fileURLToPath(import.meta.url));

function findTestFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return findTestFiles(full);
    return entry.name.endsWith(".test.ts") ? [full] : [];
  });
}

const files = findTestFiles(join(__dirname, "..", "src"));
const stream = run({ files });

let failed = 0;
stream.on("test:fail", () => failed++);

await pipeline(stream.compose(tap), process.stdout);

process.exitCode = failed > 0 ? 1 : 0;
